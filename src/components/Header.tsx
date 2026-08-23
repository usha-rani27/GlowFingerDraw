import React from 'react';
import { GestureState } from '../types';
import {
  Sparkles,
  Undo2,
  Redo2,
  Trash2,
  Download,
  Video,
  VideoOff,
  HelpCircle,
  Activity,
  Hand,
  Eraser,
  PauseCircle,
} from 'lucide-react';

interface HeaderProps {
  gestureState: GestureState;
  canUndo: boolean;
  canRedo: boolean;
  isRecording: boolean;
  recordDuration: string;
  onUndo: () => void;
  onRedo: () => void;
  onClear: () => void;
  onSave: () => void;
  onToggleRecord: () => void;
  onOpenGuide: () => void;
  devMode: boolean;
  onToggleDevMode: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  gestureState,
  canUndo,
  canRedo,
  isRecording,
  recordDuration,
  onUndo,
  onRedo,
  onClear,
  onSave,
  onToggleRecord,
  onOpenGuide,
  devMode,
  onToggleDevMode,
}) => {
  // Determine gesture status badge styling
  const renderGestureBadge = () => {
    if (!gestureState.handDetected) {
      return (
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700 text-xs text-slate-400">
          <Hand className="w-3.5 h-3.5 text-slate-500 animate-pulse" />
          <span>Show Hand in View</span>
        </div>
      );
    }

    if (gestureState.type === 'clear') {
      return (
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/20 border border-red-500/50 text-xs text-red-300 shadow-[0_0_15px_rgba(239,68,68,0.4)] animate-pulse">
          <Trash2 className="w-3.5 h-3.5 text-red-400" />
          <span>Clearing Canvas ({Math.round(gestureState.clearProgress * 100)}%)</span>
        </div>
      );
    }

    if (gestureState.type === 'eraser') {
      return (
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-500/20 border border-pink-500/50 text-xs text-pink-300 shadow-[0_0_15px_rgba(255,42,133,0.4)]">
          <Eraser className="w-3.5 h-3.5 text-pink-400" />
          <span>Eraser Mode</span>
        </div>
      );
    }

    if (gestureState.type === 'draw' && gestureState.isDrawing) {
      return (
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-500/50 text-xs text-cyan-300 shadow-[0_0_15px_rgba(0,243,255,0.4)]">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
          <span>Drawing Air Trail</span>
        </div>
      );
    }

    if (gestureState.type === 'pause') {
      return (
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/50 text-xs text-amber-300">
          <PauseCircle className="w-3.5 h-3.5 text-amber-400" />
          <span>Paused (Open Palm)</span>
        </div>
      );
    }

    return (
      <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/40 text-xs text-indigo-300">
        <Hand className="w-3.5 h-3.5 text-indigo-400" />
        <span>Hand Ready</span>
      </div>
    );
  };

  return (
    <header className="fixed top-3 left-3 right-3 z-30 flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl glass-panel pointer-events-auto">
      {/* Brand & Title */}
      <div className="flex items-center gap-3">
        <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 to-fuchsia-600 shadow-[0_0_20px_rgba(0,243,255,0.4)]">
          <Sparkles className="w-5 h-5 text-white animate-spin-slow" />
        </div>
        <div className="hidden sm:flex flex-col">
          <h1 className="text-base font-bold tracking-wide bg-gradient-to-r from-cyan-300 via-white to-pink-400 bg-clip-text text-transparent leading-none">
            Glow Finger Draw
          </h1>
          <span className="text-[10px] text-slate-400 font-medium">
            Futuristic Air Light Canvas
          </span>
        </div>
      </div>

      {/* Center Gesture Telemetry Badge */}
      <div className="flex items-center justify-center">
        {renderGestureBadge()}
      </div>

      {/* Right Action Bar */}
      <div className="flex items-center gap-1.5">
        {/* Undo / Redo */}
        <button
          onClick={onUndo}
          disabled={!canUndo}
          title="Undo (U / Ctrl+Z)"
          className={`p-2 rounded-xl transition-all ${
            canUndo
              ? 'glass-button text-slate-200 hover:text-cyan-300 cursor-pointer'
              : 'opacity-30 text-slate-600 cursor-not-allowed'
          }`}
        >
          <Undo2 className="w-4 h-4" />
        </button>
        <button
          onClick={onRedo}
          disabled={!canRedo}
          title="Redo (Ctrl+Y)"
          className={`p-2 rounded-xl transition-all ${
            canRedo
              ? 'glass-button text-slate-200 hover:text-cyan-300 cursor-pointer'
              : 'opacity-30 text-slate-600 cursor-not-allowed'
          }`}
        >
          <Redo2 className="w-4 h-4" />
        </button>

        {/* Clear Canvas */}
        <button
          onClick={onClear}
          title="Clear Canvas (C)"
          className="p-2 rounded-xl glass-button text-slate-300 hover:text-red-400 hover:border-red-500/40 cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
        </button>

        {/* Video Recorder */}
        <button
          onClick={onToggleRecord}
          title={isRecording ? 'Stop Recording' : 'Record Video Session (R)'}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            isRecording
              ? 'bg-red-500/25 border border-red-500 text-red-300 shadow-[0_0_15px_rgba(239,68,68,0.5)] animate-pulse'
              : 'glass-button text-slate-200 hover:text-red-400'
          }`}
        >
          {isRecording ? (
            <>
              <VideoOff className="w-4 h-4 text-red-400" />
              <span className="font-mono">{recordDuration}</span>
            </>
          ) : (
            <>
              <Video className="w-4 h-4 text-slate-300" />
              <span className="hidden md:inline">Rec</span>
            </>
          )}
        </button>

        {/* Export Save PNG */}
        <button
          onClick={onSave}
          title="Save Artwork (S)"
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-cyan-500/80 to-blue-600/80 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-semibold shadow-[0_0_15px_rgba(0,243,255,0.3)] transition-all cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span className="hidden md:inline">Save</span>
        </button>

        {/* Help / Guide */}
        <button
          onClick={onOpenGuide}
          title="Gesture Guide"
          className="p-2 rounded-xl glass-button text-slate-300 hover:text-cyan-300 cursor-pointer"
        >
          <HelpCircle className="w-4 h-4" />
        </button>

        {/* Developer Diagnostics Toggle */}
        <button
          onClick={onToggleDevMode}
          title="Toggle Diagnostics HUD"
          className={`p-2 rounded-xl transition-all cursor-pointer ${
            devMode
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50'
              : 'glass-button text-slate-400 hover:text-slate-200'
          }`}
        >
          <Activity className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
