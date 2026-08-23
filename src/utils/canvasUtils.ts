import { Point, Stroke } from '../types';
import confetti from 'canvas-confetti';

/**
 * Exponential Moving Average (EMA) Point Stabilizer
 */
export class PointStabilizer {
  private smoothedPoint: Point | null = null;
  private alpha: number; // 0.1 (high smoothing) to 0.9 (responsive)

  constructor(alpha: number = 0.55) {
    this.alpha = alpha;
  }

  public setAlpha(alpha: number) {
    this.alpha = Math.max(0.1, Math.min(0.95, alpha));
  }

  public update(rawPoint: Point): Point {
    if (!this.smoothedPoint) {
      this.smoothedPoint = { ...rawPoint };
      return this.smoothedPoint;
    }

    // Check for extreme jump (e.g. hand re-entered frame elsewhere)
    const dx = rawPoint.x - this.smoothedPoint.x;
    const dy = rawPoint.y - this.smoothedPoint.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist > 180) {
      // Hard reset to avoid long jump lines
      this.smoothedPoint = { ...rawPoint };
      return this.smoothedPoint;
    }

    // Apply EMA smoothing: S_t = S_{t-1} + alpha * (X_t - S_{t-1})
    this.smoothedPoint = {
      x: this.smoothedPoint.x + this.alpha * (rawPoint.x - this.smoothedPoint.x),
      y: this.smoothedPoint.y + this.alpha * (rawPoint.y - this.smoothedPoint.y),
      time: rawPoint.time || Date.now(),
    };

    return this.smoothedPoint;
  }

  public reset() {
    this.smoothedPoint = null;
  }
}

/**
 * Creates a lighter/brighter tint of a hex color for the inner core
 */
export function getCoreColor(hex: string): string {
  // If pure white or very light
  if (hex.toLowerCase() === '#ffffff') return '#ffffff';
  // Return semi-opaque pure white or pastel core
  return '#ffffff';
}

/**
 * Draws a multi-layered neon glow stroke onto a Canvas 2D Context
 */
export function drawNeonStroke(
  ctx: CanvasRenderingContext2D,
  points: Point[],
  color: string,
  baseSize: number,
  glowIntensity: number,
  mode: 'draw' | 'eraser' = 'draw'
): void {
  if (!points || points.length < 2) {
    if (points && points.length === 1 && mode === 'draw') {
      // Draw a single bright neon dot
      const p = points[0];
      ctx.save();
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = glowIntensity * 1.5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, baseSize / 2, 0, Math.PI * 2);
      ctx.fill();

      // Inner white core
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(1.5, baseSize / 4), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    return;
  }

  ctx.save();

  if (mode === 'eraser') {
    // Eraser mode: Cut through canvas
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = baseSize * 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);

    for (let i = 1; i < points.length - 1; i++) {
      const midX = (points[i].x + points[i + 1].x) / 2;
      const midY = (points[i].y + points[i + 1].y) / 2;
      ctx.quadraticCurveTo(points[i].x, points[i].y, midX, midY);
    }
    const last = points[points.length - 1];
    ctx.lineTo(last.x, last.y);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Draw Mode: Multi-layer luminescence
  const createSmoothPath = () => {
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length - 1; i++) {
      const midX = (points[i].x + points[i + 1].x) / 2;
      const midY = (points[i].y + points[i + 1].y) / 2;
      ctx.quadraticCurveTo(points[i].x, points[i].y, midX, midY);
    }
    const last = points[points.length - 1];
    ctx.lineTo(last.x, last.y);
  };

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // 1. Layer 1: Outer Atmosphere Glow (Large radius, soft alpha)
  ctx.save();
  ctx.strokeStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = glowIntensity * 1.8;
  ctx.lineWidth = baseSize * 1.4;
  ctx.globalAlpha = 0.45;
  createSmoothPath();
  ctx.stroke();
  ctx.restore();

  // 2. Layer 2: Medium Neon Body (Focused glow, high opacity)
  ctx.save();
  ctx.strokeStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = glowIntensity * 0.9;
  ctx.lineWidth = baseSize;
  ctx.globalAlpha = 0.9;
  createSmoothPath();
  ctx.stroke();
  ctx.restore();

  // 3. Layer 3: Inner High-Intensity Core (Sharp, brilliant core)
  ctx.save();
  ctx.strokeStyle = '#ffffff';
  ctx.shadowColor = color;
  ctx.shadowBlur = glowIntensity * 0.35;
  ctx.lineWidth = Math.max(2, baseSize * 0.35);
  ctx.globalAlpha = 0.95;
  createSmoothPath();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

/**
 * Redraws all completed strokes onto the main persistent canvas
 */
export function renderAllStrokes(
  ctx: CanvasRenderingContext2D,
  strokes: Stroke[],
  width: number,
  height: number
): void {
  ctx.clearRect(0, 0, width, height);

  for (const stroke of strokes) {
    drawNeonStroke(
      ctx,
      stroke.points,
      stroke.color,
      stroke.size,
      stroke.glowIntensity,
      stroke.mode
    );
  }
}

/**
 * Exports drawing canvas as high-res PNG
 */
export function exportCanvasAsPNG(
  sourceCanvas: HTMLCanvasElement,
  transparent: boolean = false,
  filename: string = 'glow-finger-drawing.png'
): void {
  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = sourceCanvas.width;
  exportCanvas.height = sourceCanvas.height;
  const exportCtx = exportCanvas.getContext('2d');

  if (!exportCtx) return;

  if (!transparent) {
    // Fill dark futuristic canvas background
    const bgGradient = exportCtx.createRadialGradient(
      exportCanvas.width / 2,
      exportCanvas.height / 2,
      50,
      exportCanvas.width / 2,
      exportCanvas.height / 2,
      exportCanvas.width * 0.75
    );
    bgGradient.addColorStop(0, '#0f111a');
    bgGradient.addColorStop(1, '#050608');
    exportCtx.fillStyle = bgGradient;
    exportCtx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
  }

  // Draw drawing layer
  exportCtx.drawImage(sourceCanvas, 0, 0);

  // Trigger download
  const link = document.createElement('a');
  link.download = filename;
  link.href = exportCanvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Trigger celebration sparkles
  try {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.8 },
      colors: ['#00f3ff', '#ff2a85', '#9d00ff', '#00ff66', '#ffaa00'],
    });
  } catch (e) {
    // Ignore if confetti not supported
  }
}
