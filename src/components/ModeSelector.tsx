import React from 'react';
import { DrawingMode } from '../types';
import { Sparkles, Eraser, MousePointer2, Flame } from 'lucide-react';

interface ModeSelectorProps {
  currentMode: DrawingMode;
  onSelectMode: (mode: DrawingMode) => void;
  fadeTrail: boolean;
  onToggleFadeTrail: (val: boolean) => void;
}

export const ModeSelector: React.FC<ModeSelectorProps> = ({
  currentMode,
  onSelectMode,
  fadeTrail,
  onToggleFadeTrail,
}) => {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
        Drawing Mode
      </label>

      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-950/60 border border-white/10">
        {/* Draw Mode */}
        <button
          onClick={() => {
            onSelectMode('draw');
          }}
          className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-xs font-medium transition-all duration-200 cursor-pointer ${
            currentMode === 'draw'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-[0_0_12px_rgba(0,243,255,0.25)]'
              : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Draw</span>
        </button>

        {/* Eraser Mode */}
        <button
          onClick={() => {
            onSelectMode('eraser');
          }}
          className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-xs font-medium transition-all duration-200 cursor-pointer ${
            currentMode === 'eraser'
              ? 'bg-pink-500/20 text-pink-300 border border-pink-500/40 shadow-[0_0_12px_rgba(255,42,133,0.25)]'
              : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
          }`}
        >
          <Eraser className="w-3.5 h-3.5" />
          <span>Eraser</span>
        </button>

        {/* Pointer Mode */}
        <button
          onClick={() => {
            onSelectMode('pointer');
          }}
          className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-xs font-medium transition-all duration-200 cursor-pointer ${
            currentMode === 'pointer'
              ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-[0_0_12px_rgba(176,38,255,0.25)]'
              : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
          }`}
        >
          <MousePointer2 className="w-3.5 h-3.5" />
          <span>Pointer</span>
        </button>
      </div>

      {/* Ephemeral Fade Trail Toggle Button */}
      <button
        onClick={() => onToggleFadeTrail(!fadeTrail)}
        className={`flex items-center justify-between py-2 px-3 rounded-lg border text-xs font-medium transition-all duration-200 cursor-pointer ${
          fadeTrail
            ? 'bg-amber-500/20 border-amber-500/40 text-amber-300 shadow-[0_0_12px_rgba(255,170,0,0.2)]'
            : 'glass-button text-slate-400 hover:text-slate-200'
        }`}
      >
        <div className="flex items-center gap-2">
          <Flame className={`w-3.5 h-3.5 ${fadeTrail ? 'text-amber-400 animate-pulse' : 'text-slate-400'}`} />
          <span>Ephemeral Trail (Auto-Fade)</span>
        </div>
        <span className={`text-[10px] uppercase font-mono px-1.5 py-0.5 rounded ${fadeTrail ? 'bg-amber-500/30 text-amber-200' : 'bg-white/5 text-slate-500'}`}>
          {fadeTrail ? 'ON' : 'OFF'}
        </span>
      </button>
    </div>
  );
};
