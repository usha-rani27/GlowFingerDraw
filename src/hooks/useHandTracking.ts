import { useEffect, useRef, useState, useCallback } from 'react';
import { GestureState, HandResults, Landmark } from '../types';
import { detectGesture, resetGestureTracker } from '../utils/gestureDetection';

declare global {
  interface Window {
    Hands: any;
    Camera: any;
  }
}

interface UseHandTrackingProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  canvasWidth: number;
  canvasHeight: number;
  forcedMode: 'draw' | 'eraser' | 'pointer' | 'trail';
  onGestureChange?: (state: GestureState) => void;
  onClearTriggered?: () => void;
}

export function useHandTracking({
  videoRef,
  canvasWidth,
  canvasHeight,
  forcedMode,
  onGestureChange,
  onClearTriggered,
}: UseHandTrackingProps) {
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [handDetected, setHandDetected] = useState<boolean>(false);
  const [activeGesture, setActiveGesture] = useState<GestureState>({
    type: 'none',
    confidence: 0,
    isDrawing: false,
    clearProgress: 0,
    handDetected: false,
  });
  const [fps, setFps] = useState<number>(0);

  // References to keep loop fast without React re-renders
  const handsRef = useRef<any>(null);
  const cameraRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animFrameIdRef = useRef<number | null>(null);
  const fpsFramesRef = useRef<number>(0);
  const lastFpsUpdateRef = useRef<number>(performance.now());
  const landmarksRef = useRef<Landmark[] | null>(null);
  const isTrackingRunningRef = useRef<boolean>(false);

  // Stop camera stream & tracking
  const stopCamera = useCallback(() => {
    isTrackingRunningRef.current = false;

    if (animFrameIdRef.current) {
      cancelAnimationFrame(animFrameIdRef.current);
      animFrameIdRef.current = null;
    }

    if (cameraRef.current) {
      try {
        cameraRef.current.stop();
      } catch (e) {
        // ignore
      }
      cameraRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    resetGestureTracker();
    setIsCameraActive(false);
    setHandDetected(false);
    setActiveGesture({
      type: 'none',
      confidence: 0,
      isDrawing: false,
      clearProgress: 0,
      handDetected: false,
    });
  }, [videoRef]);

  // Handle results from MediaPipe Hands
  const onResults = useCallback(
    (results: HandResults) => {
      // Calculate FPS
      fpsFramesRef.current++;
      const now = performance.now();
      if (now - lastFpsUpdateRef.current >= 1000) {
        setFps(Math.round((fpsFramesRef.current * 1000) / (now - lastFpsUpdateRef.current)));
        fpsFramesRef.current = 0;
        lastFpsUpdateRef.current = now;
      }

      if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const firstHandLandmarks = results.multiHandLandmarks[0];
        landmarksRef.current = firstHandLandmarks;

        const gesture = detectGesture(
          firstHandLandmarks,
          canvasWidth,
          canvasHeight,
          forcedMode
        );

        setHandDetected(true);
        setActiveGesture(gesture);

        if (onGestureChange) {
          onGestureChange(gesture);
        }

        if (gesture.type === 'clear' && gesture.clearProgress >= 1) {
          if (onClearTriggered) {
            onClearTriggered();
          }
        }
      } else {
        landmarksRef.current = null;
        setHandDetected(false);
        const emptyGesture: GestureState = {
          type: 'none',
          confidence: 0,
          isDrawing: false,
          clearProgress: 0,
          handDetected: false,
        };
        setActiveGesture(emptyGesture);
        if (onGestureChange) {
          onGestureChange(emptyGesture);
        }
      }
    },
    [canvasWidth, canvasHeight, forcedMode, onGestureChange, onClearTriggered]
  );

  // Initialize MediaPipe Hands
  const initHands = useCallback(async () => {
    if (handsRef.current) return handsRef.current;

    let HandsConstructor = window.Hands;

    // If window.Hands is not yet ready, try dynamic import or wait for script load
    if (!HandsConstructor) {
      try {
        const mpHands = await import('@mediapipe/hands');
        HandsConstructor = mpHands.Hands || window.Hands;
      } catch (e) {
        console.warn('Dynamic import of @mediapipe/hands fell back to global window:', e);
      }
    }

    if (!HandsConstructor) {
      throw new Error('MediaPipe Hands library could not be loaded. Check your internet connection.');
    }

    const hands = new HandsConstructor({
      locateFile: (file: string) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
      },
    });

    hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 1,
      minDetectionConfidence: 0.6,
      minTrackingConfidence: 0.6,
    });

    hands.onResults(onResults);
    handsRef.current = hands;
    return hands;
  }, [onResults]);

  // Start Camera
  const startCamera = useCallback(async () => {
    try {
      setIsLoading(true);
      setCameraError(null);

      // Verify browser support
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera access (getUserMedia) is not supported in this browser.');
      }

      const hands = await initHands();

      // Request camera stream with 720p 16:9 or 4:3 preferred
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user',
        },
        audio: false,
      });

      streamRef.current = stream;

      if (!videoRef.current) {
        throw new Error('Video element reference is not ready.');
      }

      const video = videoRef.current;
      video.srcObject = stream;
      video.playsInline = true;
      video.muted = true;

      await video.play();

      setIsCameraActive(true);
      isTrackingRunningRef.current = true;

      // Frame tracking loop
      const trackFrame = async () => {
        if (!isTrackingRunningRef.current || !videoRef.current || videoRef.current.paused || videoRef.current.ended) {
          return;
        }

        try {
          if (videoRef.current.readyState >= 2) {
            await hands.send({ image: videoRef.current });
          }
        } catch (err) {
          // Frame error (e.g. tab hidden)
        }

        if (isTrackingRunningRef.current) {
          animFrameIdRef.current = requestAnimationFrame(trackFrame);
        }
      };

      animFrameIdRef.current = requestAnimationFrame(trackFrame);
    } catch (err: any) {
      console.error('Failed to start camera:', err);
      let message = 'Could not access the webcam.';
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        message = 'Camera permission was denied. Please allow camera access in browser settings to draw with your finger.';
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        message = 'No webcam was detected on your device. You can still test with mouse/touch drawing!';
      } else if (err.message) {
        message = err.message;
      }
      setCameraError(message);
      stopCamera();
    } finally {
      setIsLoading(false);
    }
  }, [initHands, onResults, stopCamera, videoRef]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  return {
    isCameraActive,
    isLoading,
    cameraError,
    handDetected,
    activeGesture,
    fps,
    startCamera,
    stopCamera,
    landmarksRef,
  };
}
