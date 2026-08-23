export interface Landmark {
  x: number;
  y: number;
  z: number;
}

export interface NormalizedLandmarkList extends Array<Landmark> {}

export interface HandResults {
  multiHandLandmarks?: NormalizedLandmarkList[];
  multiHandedness?: Array<{
    index: number;
    score: number;
    label: 'Left' | 'Right';
  }>;
}

export interface Point {
  x: number;
  y: number;
  time?: number;
}

export type DrawingMode = 'draw' | 'eraser' | 'pointer' | 'trail';

export interface Stroke {
  id: string;
  points: Point[];
  color: string;
  size: number;
  glowIntensity: number;
  mode: 'draw' | 'eraser';
  timestamp: number;
}

export type GestureType = 'none' | 'draw' | 'pause' | 'eraser' | 'clear' | 'pointing';

export interface GestureState {
  type: GestureType;
  confidence: number;
  isDrawing: boolean;
  clearProgress: number; // 0 to 1 (for 2-second clear gesture hold)
  handDetected: boolean;
  activeHandSide?: 'Left' | 'Right';
  indexTip?: Point;
  indexPip?: Point;
}

export interface DrawingSettings {
  color: string;
  brushSize: number;
  glowIntensity: number;
  smoothing: number; // 0.1 to 0.9
  showLandmarks: boolean;
  showVideo: boolean;
  fadeTrail: boolean;
  fadeDuration: number; // in seconds (1 to 5)
  magneticCursor: boolean;
  particleSparks: boolean;
  devMode: boolean;
}

export interface ColorPreset {
  name: string;
  value: string;
  glowColor: string;
  label: string;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
}

export interface DiagnosticsData {
  fps: number;
  trackingLatency: number;
  handDetected: boolean;
  gesture: GestureType;
  strokesCount: number;
  pointsCount: number;
}
