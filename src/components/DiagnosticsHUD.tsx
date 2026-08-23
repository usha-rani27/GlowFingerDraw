import React from 'react';
import { GestureState } from '../types';
import { Activity, Cpu, Layers, Crosshair } from 'lucide-react';

interface DiagnosticsHUDProps {
  fps: number;
  gestureState: GestureState;
  strokeCount: number;
  canvasWidth: number;
  canvasHeight: number;
  isOpen: boolean;
  onClose: () => void;
}

export const DiagnosticsHUD: React.FC<DiagnosticsHUDProps> = ({
  fps,
  gestureState,
  strokeCount,
  canvasWidth,
  canvasHeight,
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  const fpsColor =
    fps >= 50
      ? 'text-emerald-400 border-emerald-500/40 bg-emerald-950/40'
      : fps >= 25
      ? 'text-amber-400 border-amber-500/40 bg-amber-950/40'
      : 'text-rose-400 border-rose-500/40 bg-rose-950/40';

  return (
    <div className="fixed top-20 right-4 z-40 w-64 rounded-2xl glass-panel p-3.5 border border-white/10 shadow-2xl backdrop-blur-xl pointer-events-auto font-mono text-xs text-slate-300 flex flex-col gap-2.5 animate-fade-in">
      <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
        <div className="flex items-center gap-1.5 text-cyan-400 font-bold uppercase tracking-wider text-[10px]">
          <Activity className="w-3.5 h-3.5" />
          <span>Telemetry HUD</span>
        </div>
        <button
          onClick={onClose}
          className="text-slate-500 hover:text-white text-[11px] cursor-pointer"
        >
          ✕
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {/* FPS */}
        <div className={`flex flex-col p-2 rounded-xl border ${fpsColor}`}>
          <span className="text-[10px] text-slate-400 uppercase">Frame Rate</span>
          <span className="text-base font-bold tracking-tight">{fps} FPS</span>
        </div>

        {/* Gesture */}
        <div className="flex flex-col p-2 rounded-xl bg-white/5 border border-white/10">
          <span className="text-[10px] text-slate-400 uppercase">Gesture</span>
          <span className="text-xs font-semibold text-cyan-300 capitalize truncate">
            {gestureState.type}
          </span>
        </div>
      </div>

      {/* Details */}
      <div className="flex flex-col gap-1 text-[11px] bg-black/40 p-2.5 rounded-xl border border-white/5">
        <div className="flex justify-between">
          <span className="text-slate-500">Hand Detected:</span>
          <span className={gestureState.handDetected ? 'text-emerald-400' : 'text-slate-500'}>
            {gestureState.handDetected ? 'TRACKING' : 'SEARCHING'}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Is Drawing:</span>
          <span className={gestureState.isDrawing ? 'text-cyan-400 font-bold' : 'text-slate-500'}>
            {gestureState.isDrawing ? 'YES' : 'NO'}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Strokes In Stack:</span>
          <span className="text-slate-200">{strokeCount}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Canvas Res:</span>
          <span className="text-slate-200">{canvasWidth} × {canvasHeight}</span>
        </div>
        {gestureState.indexTip && (
          <div className="flex justify-between border-t border-white/5 pt-1 mt-1 text-[10px]">
            <span className="text-slate-500">Tip Pos:</span>
            <span className="text-cyan-300">
              {Math.round(gestureState.indexTip.x)}, {Math.round(gestureState.indexTip.y)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
