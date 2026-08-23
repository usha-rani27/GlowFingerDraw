import { Landmark, GestureState, GestureType, Point } from '../types';

interface GestureTrackerState {
  clearGestureStartTime: number | null;
  lastGesture: GestureType;
}

const trackerState: GestureTrackerState = {
  clearGestureStartTime: null,
  lastGesture: 'none',
};

/**
 * Resets the gesture tracker state (e.g. when hand is lost)
 */
export function resetGestureTracker(): void {
  trackerState.clearGestureStartTime = null;
  trackerState.lastGesture = 'none';
}

/**
 * Calculates Euclidean distance between two 2D points
 */
export function distance(p1: { x: number; y: number }, p2: { x: number; y: number }): number {
  const dx = p1.x - p2.x;
  const dy = p1.y - p2.y;
  return Math.sqrt(dx * dy);
}

/**
 * Analyzes MediaPipe 21 hand landmarks and detects the active user gesture
 */
export function detectGesture(
  landmarks: Landmark[] | undefined,
  canvasWidth: number,
  canvasHeight: number,
  forcedMode?: 'draw' | 'eraser' | 'pointer' | 'trail'
): GestureState {
  if (!landmarks || landmarks.length < 21) {
    resetGestureTracker();
    return {
      type: 'none',
      confidence: 0,
      isDrawing: false,
      clearProgress: 0,
      handDetected: false,
    };
  }

  // Key landmarks
  const thumbTip = landmarks[4];
  const thumbIp = landmarks[3];
  const indexTip = landmarks[8];
  const indexPip = landmarks[6];
  const indexMcp = landmarks[5];
  const middleTip = landmarks[12];
  const middlePip = landmarks[10];
  const ringTip = landmarks[16];
  const ringPip = landmarks[14];
  const pinkyTip = landmarks[20];
  const pinkyPip = landmarks[18];
  const wrist = landmarks[0];

  // Finger extension tests (y is smaller when higher on screen)
  // We use a small threshold buffer to avoid flicker
  const buffer = 0.02;
  const indexUp = indexTip.y < indexPip.y - buffer;
  const middleUp = middleTip.y < middlePip.y - buffer;
  const ringUp = ringTip.y < ringPip.y - buffer;
  const pinkyUp = pinkyTip.y < pinkyPip.y - buffer;
  
  // Thumb extension (check distance from palm base)
  const thumbDistFromWrist = distance(thumbTip, wrist);
  const thumbIpDistFromWrist = distance(thumbIp, wrist);
  const thumbUp = thumbDistFromWrist > thumbIpDistFromWrist;

  // Convert mirrored coordinates to canvas pixel space
  // Video is mirrored horizontally: x' = 1 - x
  const screenIndexTip: Point = {
    x: (1 - indexTip.x) * canvasWidth,
    y: indexTip.y * canvasHeight,
  };

  const screenIndexPip: Point = {
    x: (1 - indexPip.x) * canvasWidth,
    y: indexPip.y * canvasHeight,
  };

  const now = Date.now();
  let gestureType: GestureType = 'none';
  let isDrawing = false;
  let clearProgress = 0;

  // 1. Check for Open Palm (Pause / Clear candidate)
  // All 4 fingers up: Index, Middle, Ring, Pinky
  const isOpenPalm = indexUp && middleUp && ringUp && pinkyUp;

  if (isOpenPalm) {
    // Check if open palm is held to trigger canvas clear
    if (!trackerState.clearGestureStartTime) {
      trackerState.clearGestureStartTime = now;
    }
    
    const holdDuration = now - trackerState.clearGestureStartTime;
    const requiredHoldTime = 1800; // 1.8 seconds to trigger clear
    clearProgress = Math.min(1, holdDuration / requiredHoldTime);

    if (clearProgress >= 1) {
      gestureType = 'clear';
    } else {
      gestureType = 'pause';
    }
  } else {
    // Reset clear timer if not an open palm
    trackerState.clearGestureStartTime = null;

    // 2. Check for Peace Sign / V-Gesture (Quick Eraser Gesture)
    const isPeaceSign = indexUp && middleUp && !ringUp && !pinkyUp;

    // 3. Check for Draw Gesture (Index Up, Middle Down)
    const isIndexPoint = indexUp && !middleUp && !ringUp && !pinkyUp;

    if (forcedMode === 'eraser' || isPeaceSign) {
      gestureType = 'eraser';
      isDrawing = indexUp; // Draw eraser stroke when fingertip is raised
    } else if (forcedMode === 'pointer') {
      gestureType = 'pointing';
      isDrawing = false;
    } else if (isIndexPoint || (indexUp && !middleUp)) {
      gestureType = 'draw';
      isDrawing = true;
    } else if (indexUp && middleUp) {
      // Multiple fingers up but not full palm -> pause
      gestureType = 'pause';
      isDrawing = false;
    } else {
      gestureType = 'none';
      isDrawing = false;
    }
  }

  trackerState.lastGesture = gestureType;

  return {
    type: gestureType,
    confidence: 0.95,
    isDrawing,
    clearProgress,
    handDetected: true,
    indexTip: screenIndexTip,
    indexPip: screenIndexPip,
  };
}
