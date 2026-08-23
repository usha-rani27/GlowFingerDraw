import { useEffect, useRef, useState, useCallback } from 'react';
import { DrawingMode, DrawingSettings, GestureState, Landmark, Point, Stroke } from '../types';
import { drawNeonStroke, exportCanvasAsPNG, PointStabilizer, renderAllStrokes } from '../utils/canvasUtils';
import { ParticleSystem } from '../utils/particleSystem';

interface UseDrawingEngineProps {
  drawingCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  particleCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  overlayCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  settings: DrawingSettings;
  mode: DrawingMode;
  canvasWidth: number;
  canvasHeight: number;
}

export function useDrawingEngine({
  drawingCanvasRef,
  particleCanvasRef,
  overlayCanvasRef,
  settings,
  mode,
  canvasWidth,
  canvasHeight,
}: UseDrawingEngineProps) {
  // Stroke history for undo/redo
  const strokesRef = useRef<Stroke[]>([]);
  const redoStackRef = useRef<Stroke[]>([]);
  const currentStrokePointsRef = useRef<Point[]>([]);
  const stabilizerRef = useRef<PointStabilizer>(new PointStabilizer(settings.smoothing));
  const particleSystemRef = useRef<ParticleSystem>(new ParticleSystem());
  const isDrawingRef = useRef<boolean>(false);
  
  // React state for undo/redo button disabled states
  const [canUndo, setCanUndo] = useState<boolean>(false);
  const [canRedo, setCanRedo] = useState<boolean>(false);
  const [strokeCount, setStrokeCount] = useState<number>(0);

  // Update stabilizer alpha when smoothing changes
  useEffect(() => {
    stabilizerRef.current.setAlpha(settings.smoothing);
  }, [settings.smoothing]);

  // Redraw persistent canvas whenever size changes
  const redraw = useCallback(() => {
    const canvas = drawingCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    renderAllStrokes(ctx, strokesRef.current, canvas.width, canvas.height);
    setCanUndo(strokesRef.current.length > 0);
    setCanRedo(redoStackRef.current.length > 0);
    setStrokeCount(strokesRef.current.length);
  }, [drawingCanvasRef]);

  // Clear drawing canvas
  const clearCanvas = useCallback(() => {
    strokesRef.current = [];
    redoStackRef.current = [];
    currentStrokePointsRef.current = [];
    stabilizerRef.current.reset();
    particleSystemRef.current.clear();

    const canvas = drawingCanvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    setCanUndo(false);
    setCanRedo(false);
    setStrokeCount(0);
  }, [drawingCanvasRef]);

  // Undo last stroke
  const undo = useCallback(() => {
    if (strokesRef.current.length === 0) return;
    const popped = strokesRef.current.pop();
    if (popped) {
      redoStackRef.current.push(popped);
      redraw();
    }
  }, [redraw]);

  // Redo stroke
  const redo = useCallback(() => {
    if (redoStackRef.current.length === 0) return;
    const stroke = redoStackRef.current.pop();
    if (stroke) {
      strokesRef.current.push(stroke);
      redraw();
    }
  }, [redraw]);

  // Export as PNG
  const saveImage = useCallback(
    (transparent: boolean = false) => {
      if (!drawingCanvasRef.current) return;
      exportCanvasAsPNG(drawingCanvasRef.current, transparent, 'glow-finger-drawing.png');
    },
    [drawingCanvasRef]
  );

  // Complete current active stroke
  const finalizeCurrentStroke = useCallback(() => {
    if (currentStrokePointsRef.current.length > 0) {
      const newStroke: Stroke = {
        id: `stroke_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        points: [...currentStrokePointsRef.current],
        color: settings.color,
        size: settings.brushSize,
        glowIntensity: settings.glowIntensity,
        mode: mode === 'eraser' ? 'eraser' : 'draw',
        timestamp: Date.now(),
      };

      strokesRef.current.push(newStroke);
      redoStackRef.current = []; // clear redo on new action
      currentStrokePointsRef.current = [];
      stabilizerRef.current.reset();
      
      setCanUndo(true);
      setCanRedo(false);
      setStrokeCount(strokesRef.current.length);
    }
  }, [mode, settings.brushSize, settings.color, settings.glowIntensity]);

  // Main animation frame loop for live rendering, particles, overlays, and fading
  useEffect(() => {
    let animId: number;

    const renderLoop = () => {
      const dCanvas = drawingCanvasRef.current;
      const pCanvas = particleCanvasRef.current;

      // 1. If in Ephemeral Fade Trail mode, slowly fade the persistent drawing canvas
      if (settings.fadeTrail && dCanvas) {
        const dCtx = dCanvas.getContext('2d');
        if (dCtx) {
          dCtx.save();
          dCtx.globalCompositeOperation = 'destination-out';
          // Fade speed based on fadeDuration setting
          const fadeAlpha = 1.0 / (settings.fadeDuration * 60);
          dCtx.fillStyle = `rgba(0, 0, 0, ${fadeAlpha})`;
          dCtx.fillRect(0, 0, dCanvas.width, dCanvas.height);
          dCtx.restore();
        }
      }

      // 2. Render particle sparks
      if (pCanvas && settings.particleSparks) {
        const pCtx = pCanvas.getContext('2d');
        if (pCtx) {
          particleSystemRef.current.updateAndDraw(pCtx, pCanvas.width, pCanvas.height);
        }
      } else if (pCanvas && !settings.particleSparks) {
        const pCtx = pCanvas.getContext('2d');
        if (pCtx) {
          pCtx.clearRect(0, 0, pCanvas.width, pCanvas.height);
        }
      }

      animId = requestAnimationFrame(renderLoop);
    };

    animId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(animId);
  }, [drawingCanvasRef, particleCanvasRef, settings.fadeDuration, settings.fadeTrail, settings.particleSparks]);

  // Process live finger point input from tracking
  const handleTrackingUpdate = useCallback(
    (gesture: GestureState, landmarks: Landmark[] | null) => {
      const dCanvas = drawingCanvasRef.current;
      const oCanvas = overlayCanvasRef.current;
      if (!dCanvas) return;

      const dCtx = dCanvas.getContext('2d');
      const oCtx = oCanvas?.getContext('2d');

      // Clear HUD overlay canvas each frame
      if (oCtx && oCanvas) {
        oCtx.clearRect(0, 0, oCanvas.width, oCanvas.height);
      }

      // 1. Draw Hand Skeleton & Landmarks if enabled in settings
      if (oCtx && oCanvas && settings.showLandmarks && landmarks && landmarks.length >= 21) {
        oCtx.save();
        // Hand skeleton connection lines
        const connections = [
          [0, 1], [1, 2], [2, 3], [3, 4],       // Thumb
          [0, 5], [5, 6], [6, 7], [7, 8],       // Index
          [0, 9], [9, 10], [10, 11], [11, 12],  // Middle
          [0, 13], [13, 14], [14, 15], [15, 16],// Ring
          [0, 17], [17, 18], [18, 19], [19, 20],// Pinky
          [5, 9], [9, 13], [13, 17], [0, 17],   // Palm
        ];

        oCtx.strokeStyle = 'rgba(0, 243, 255, 0.35)';
        oCtx.lineWidth = 2;
        oCtx.beginPath();
        for (const [startIdx, endIdx] of connections) {
          const start = landmarks[startIdx];
          const end = landmarks[endIdx];
          oCtx.moveTo((1 - start.x) * oCanvas.width, start.y * oCanvas.height);
          oCtx.lineTo((1 - end.x) * oCanvas.width, end.y * oCanvas.height);
        }
        oCtx.stroke();

        // Draw glowing landmark joints
        for (let i = 0; i < landmarks.length; i++) {
          const lm = landmarks[i];
          const lx = (1 - lm.x) * oCanvas.width;
          const ly = lm.y * oCanvas.height;

          oCtx.beginPath();
          oCtx.arc(lx, ly, i === 8 ? 6 : 3, 0, Math.PI * 2);
          oCtx.fillStyle = i === 8 ? '#00f3ff' : 'rgba(255, 255, 255, 0.7)';
          oCtx.shadowColor = '#00f3ff';
          oCtx.shadowBlur = i === 8 ? 15 : 4;
          oCtx.fill();
        }
        oCtx.restore();
      }

      // 2. Clear Gesture Progress Ring (if user is holding 5 fingers open to clear)
      if (oCtx && oCanvas && gesture.clearProgress > 0 && gesture.clearProgress < 1 && gesture.indexTip) {
        oCtx.save();
        const center = gesture.indexTip;
        const radius = 35;
        // Background track
        oCtx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        oCtx.lineWidth = 5;
        oCtx.beginPath();
        oCtx.arc(center.x, center.y, radius, 0, Math.PI * 2);
        oCtx.stroke();

        // Progress arc
        oCtx.strokeStyle = '#ff2a85';
        oCtx.shadowColor = '#ff2a85';
        oCtx.shadowBlur = 15;
        oCtx.lineWidth = 6;
        oCtx.lineCap = 'round';
        oCtx.beginPath();
        oCtx.arc(
          center.x,
          center.y,
          radius,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * gesture.clearProgress
        );
        oCtx.stroke();

        // Label
        oCtx.fillStyle = '#ffffff';
        oCtx.font = '600 12px Outfit, sans-serif';
        oCtx.textAlign = 'center';
        oCtx.fillText('CLEARING...', center.x, center.y + 50);
        oCtx.restore();
      }

      // 3. Magnetic Glowing Fingertip Reticle / Pointer
      if (oCtx && oCanvas && gesture.indexTip && settings.magneticCursor) {
        const tip = gesture.indexTip;
        oCtx.save();
        const cursorColor =
          mode === 'eraser' || gesture.type === 'eraser'
            ? '#ff2a85'
            : gesture.isDrawing
            ? settings.color
            : '#00f3ff';

        // Outer pulse ring
        oCtx.strokeStyle = cursorColor;
        oCtx.shadowColor = cursorColor;
        oCtx.shadowBlur = gesture.isDrawing ? 25 : 12;
        oCtx.lineWidth = gesture.isDrawing ? 3 : 2;
        oCtx.beginPath();
        oCtx.arc(tip.x, tip.y, gesture.isDrawing ? settings.brushSize * 0.8 + 6 : 14, 0, Math.PI * 2);
        oCtx.stroke();

        // Inner glowing dot
        oCtx.fillStyle = '#ffffff';
        oCtx.beginPath();
        oCtx.arc(tip.x, tip.y, 3, 0, Math.PI * 2);
        oCtx.fill();

        oCtx.restore();
      }

      // 4. Drawing / Erasing Action
      if (!gesture.handDetected || !gesture.indexTip) {
        if (isDrawingRef.current) {
          finalizeCurrentStroke();
          isDrawingRef.current = false;
        }
        return;
      }

      const activeStrokeMode = mode === 'eraser' || gesture.type === 'eraser' ? 'eraser' : 'draw';
      const shouldDraw = gesture.isDrawing && mode !== 'pointer';

      if (shouldDraw) {
        // Stabilize point coordinates
        const smoothed = stabilizerRef.current.update(gesture.indexTip);

        // Emit spark particles
        if (settings.particleSparks && activeStrokeMode === 'draw') {
          particleSystemRef.current.emit(smoothed, settings.color, 3);
        }

        // Append to current stroke buffer
        currentStrokePointsRef.current.push(smoothed);
        isDrawingRef.current = true;

        // Draw live continuous line segment to drawing canvas
        if (dCtx) {
          const pts = currentStrokePointsRef.current;
          if (pts.length >= 2) {
            // Draw latest segment smoothly
            const p1 = pts[pts.length - 2];
            const p2 = pts[pts.length - 1];
            drawNeonStroke(
              dCtx,
              [p1, p2],
              settings.color,
              settings.brushSize,
              settings.glowIntensity,
              activeStrokeMode
            );
          }
        }
      } else {
        // Finger paused or lifted
        if (isDrawingRef.current) {
          finalizeCurrentStroke();
          isDrawingRef.current = false;
        }
      }
    },
    [
      drawingCanvasRef,
      overlayCanvasRef,
      settings,
      mode,
      finalizeCurrentStroke,
    ]
  );

  return {
    handleTrackingUpdate,
    clearCanvas,
    undo,
    redo,
    saveImage,
    redraw,
    canUndo,
    canRedo,
    strokeCount,
  };
}
