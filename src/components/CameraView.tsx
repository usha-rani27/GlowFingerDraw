import React, { useRef, useEffect, useState, useCallback } from 'react';
import { DrawingMode, DrawingSettings, GestureState, Landmark, Point } from '../types';
import { Camera, AlertCircle, RefreshCw, Sparkles, Hand } from 'lucide-react';

interface CameraViewProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  drawingCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  particleCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  overlayCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  settings: DrawingSettings;
  mode: DrawingMode;
  isCameraActive: boolean;
  cameraError: string | null;
  onStartCamera: () => void;
  onTrackingPoint: (gesture: GestureState, landmarks: Landmark[] | null) => void;
  onOpenGuide: () => void;
}

export const CameraView: React.FC<CameraViewProps> = ({
  videoRef,
  drawingCanvasRef,
  particleCanvasRef,
  overlayCanvasRef,
  settings,
  mode,
  isCameraActive,
  cameraError,
  onStartCamera,
  onTrackingPoint,
  onOpenGuide,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [dimensions, setDimensions] = useState<{ width: number; height: number }>({
    width: window.innerWidth,
    height: window.innerHeight,
  });
  const isMouseDownRef = useRef<boolean>(false);

  // Sync canvas sizes with window / container dimensions
  useEffect(() => {
    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      setDimensions({ width: w, height: h });

      [drawingCanvasRef, particleCanvasRef, overlayCanvasRef].forEach((ref) => {
        if (ref.current) {
          ref.current.width = w;
          ref.current.height = h;
        }
      });
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [drawingCanvasRef, particleCanvasRef, overlayCanvasRef]);

  // Mouse & Touch Fallback Drawing Handlers
  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      isMouseDownRef.current = true;
      const rect = e.currentTarget.getBoundingClientRect();
      const point: Point = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        time: Date.now(),
      };

      onTrackingPoint(
        {
          type: mode === 'eraser' ? 'eraser' : 'draw',
          confidence: 1,
          isDrawing: mode !== 'pointer',
          clearProgress: 0,
          handDetected: true,
          indexTip: point,
        },
        null
      );
    },
    [mode, onTrackingPoint]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const point: Point = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        time: Date.now(),
      };

      if (isMouseDownRef.current) {
        onTrackingPoint(
          {
            type: mode === 'eraser' ? 'eraser' : 'draw',
            confidence: 1,
            isDrawing: mode !== 'pointer',
            clearProgress: 0,
            handDetected: true,
            indexTip: point,
          },
          null
        );
      } else if (settings.magneticCursor) {
        // Just pointer hover cursor
        onTrackingPoint(
          {
            type: 'pointing',
            confidence: 1,
            isDrawing: false,
            clearProgress: 0,
            handDetected: true,
            indexTip: point,
          },
          null
        );
      }
    },
    [mode, onTrackingPoint, settings.magneticCursor]
  );

  const handlePointerUp = useCallback(() => {
    isMouseDownRef.current = false;
    onTrackingPoint(
      {
        type: 'none',
        confidence: 0,
        isDrawing: false,
        clearProgress: 0,
        handDetected: false,
      },
      null
    );
  }, [onTrackingPoint]);

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      className="relative w-screen h-screen overflow-hidden bg-[#07080d] select-none cursor-crosshair"
    >
      {/* 1. Camera Video Feed (Mirrored horizontally for natural reflection) */}
      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 pointer-events-none ${
          isCameraActive && settings.showVideo ? 'opacity-85 scale-x-[-1]' : 'opacity-0'
        }`}
      />

      {/* 2. Deep Space Cyber Atmosphere Overlay (when camera off or semi-transparent) */}
      <div
        className={`absolute inset-0 pointer-events-none transition-opacity duration-700 bg-radial-[ellipse_at_center,_var(--tw-gradient-stops)] from-[#0d1226]/40 via-[#070913]/80 to-[#030408] ${
          isCameraActive && settings.showVideo ? 'opacity-30' : 'opacity-100'
        }`}
      />

      {/* Subtle futuristic cyber grid lines */}
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(to_right,#00f3ff08_1px,transparent_1px),linear-gradient(to_bottom,#00f3ff08_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]" />

      {/* 3. Layer 1: Persistent Neon Drawing Canvas */}
      <canvas
        ref={drawingCanvasRef}
        width={dimensions.width}
        height={dimensions.height}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* 4. Layer 2: Particle Sparks Canvas */}
      <canvas
        ref={particleCanvasRef}
        width={dimensions.width}
        height={dimensions.height}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* 5. Layer 3: Hand Landmarks & Reticle HUD Canvas */}
      <canvas
        ref={overlayCanvasRef}
        width={dimensions.width}
        height={dimensions.height}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* Inactive Camera Welcome Banner */}
      {!isCameraActive && !cameraError && (
        <div className="absolute inset-0 flex items-center justify-center p-6 pointer-events-none">
          <div className="flex flex-col items-center text-center max-w-md p-8 rounded-3xl glass-panel-glow pointer-events-auto border border-cyan-500/40 shadow-[0_0_50px_rgba(0,243,255,0.2)] animate-float">
            <div className="relative flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-400 to-fuchsia-500 shadow-[0_0_30px_rgba(0,243,255,0.5)] mb-4">
              <Sparkles className="w-8 h-8 text-white animate-spin-slow" />
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-cyan-300 via-white to-pink-400 bg-clip-text text-transparent mb-2">
              Glow Finger Draw
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mb-6 leading-relaxed">
              Step into the future. Connect your webcam to draw glowing neon letters, shapes, and art in the air with real-time finger gestures.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-3 w-full">
              <button
                onClick={onStartCamera}
                className="w-full sm:flex-1 py-3.5 px-5 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-fuchsia-600 hover:from-cyan-400 hover:to-fuchsia-500 text-white font-bold text-sm shadow-[0_0_25px_rgba(0,243,255,0.4)] transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Camera className="w-4 h-4" />
                <span>Enable Finger Camera</span>
              </button>
              <button
                onClick={onOpenGuide}
                className="w-full sm:w-auto py-3.5 px-4 rounded-2xl glass-button text-xs font-semibold text-slate-300 hover:text-white cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Hand className="w-4 h-4 text-cyan-400" />
                <span>Gestures</span>
              </button>
            </div>

            <span className="text-[11px] text-slate-500 mt-4">
              ✨ Or simply click and drag anywhere with your mouse to test!
            </span>
          </div>
        </div>
      )}

      {/* Camera Permission / Access Error Banner */}
      {cameraError && (
        <div className="absolute inset-0 flex items-center justify-center p-6 pointer-events-none">
          <div className="flex flex-col items-center text-center max-w-md p-6 rounded-3xl glass-panel pointer-events-auto border border-rose-500/40 shadow-[0_0_40px_rgba(244,63,94,0.2)]">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400 mb-3">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-1">Webcam Permission Needed</h3>
            <p className="text-xs text-slate-300 mb-4">{cameraError}</p>
            <div className="flex gap-2 w-full">
              <button
                onClick={onStartCamera}
                className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs font-bold shadow-md cursor-pointer flex items-center justify-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Try Again</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
