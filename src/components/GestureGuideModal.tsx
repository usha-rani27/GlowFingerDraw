import React from 'react';
import { X, Sparkles, Hand, Eraser, Trash2, Keyboard, ShieldAlert, MousePointer } from 'lucide-react';

interface GestureGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GestureGuideModal: React.FC<GestureGuideModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl glass-panel p-6 sm:p-8 border border-cyan-500/30 shadow-[0_0_50px_rgba(0,243,255,0.15)] flex flex-col gap-6">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full glass-button text-slate-400 hover:text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex flex-col gap-1 text-center items-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-500/40 shadow-[0_0_20px_rgba(0,243,255,0.4)] mb-2">
            <Sparkles className="w-6 h-6 text-cyan-300" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-cyan-300 via-white to-pink-400 bg-clip-text text-transparent">
            Air Gesture Control Guide
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-md">
            Master the futuristic hand gestures to paint glowing light letters and art in the air with your webcam.
          </p>
        </div>

        {/* Gestures 2x2 Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* 1. Draw Gesture */}
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-cyan-500/30 flex flex-col gap-2 relative overflow-hidden group hover:border-cyan-400/60 transition-all">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/40">
                ☝️
              </div>
              <div>
                <h3 className="text-sm font-bold text-cyan-300">1. Draw Light</h3>
                <span className="text-[11px] text-slate-400 font-mono">Index UP • Middle DOWN</span>
              </div>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Raise your index finger pointing up while keeping other fingers folded. Move through the air to draw glowing neon trails.
            </p>
          </div>

          {/* 2. Pause Gesture */}
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-amber-500/30 flex flex-col gap-2 relative overflow-hidden group hover:border-amber-400/60 transition-all">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-amber-500/20 text-amber-300 font-bold border border-amber-500/40">
                ✋
              </div>
              <div>
                <h3 className="text-sm font-bold text-amber-300">2. Pause Movement</h3>
                <span className="text-[11px] text-slate-400 font-mono">Open Full Palm</span>
              </div>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Extend all 5 fingers open. The drawing stream pauses instantly so you can reposition your hand without making unwanted marks.
            </p>
          </div>

          {/* 3. Eraser Gesture */}
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-pink-500/30 flex flex-col gap-2 relative overflow-hidden group hover:border-pink-400/60 transition-all">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-pink-500/20 text-pink-300 font-bold border border-pink-500/40">
                ✌️
              </div>
              <div>
                <h3 className="text-sm font-bold text-pink-300">3. Eraser (Peace Sign)</h3>
                <span className="text-[11px] text-slate-400 font-mono">Index & Middle UP</span>
              </div>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Raise two fingers (index + middle) like a peace sign to erase any strokes by touching them in the air.
            </p>
          </div>

          {/* 4. Clear Gesture */}
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-red-500/30 flex flex-col gap-2 relative overflow-hidden group hover:border-red-400/60 transition-all">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-red-500/20 text-red-300 font-bold border border-red-500/40">
                ⏳
              </div>
              <div>
                <h3 className="text-sm font-bold text-red-300">4. Clear Canvas</h3>
                <span className="text-[11px] text-slate-400 font-mono">Hold Open Palm for 2s</span>
              </div>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Hold your open palm steady for 2 seconds. A circular charge ring will fill up and reset your canvas cleanly.
            </p>
          </div>
        </div>

        {/* Keyboard Shortcuts Strip */}
        <div className="flex flex-col gap-2 p-3.5 rounded-2xl bg-black/40 border border-white/10">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-300 uppercase tracking-wider">
            <Keyboard className="w-4 h-4 text-cyan-400" />
            <span>Keyboard Shortcuts</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="flex items-center justify-between p-1.5 rounded-lg bg-white/5 font-mono">
              <span className="text-slate-400">Clear</span>
              <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-cyan-300 border border-white/10">C</kbd>
            </div>
            <div className="flex items-center justify-between p-1.5 rounded-lg bg-white/5 font-mono">
              <span className="text-slate-400">Save PNG</span>
              <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-cyan-300 border border-white/10">S</kbd>
            </div>
            <div className="flex items-center justify-between p-1.5 rounded-lg bg-white/5 font-mono">
              <span className="text-slate-400">Draw Mode</span>
              <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-cyan-300 border border-white/10">D</kbd>
            </div>
            <div className="flex items-center justify-between p-1.5 rounded-lg bg-white/5 font-mono">
              <span className="text-slate-400">Eraser</span>
              <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-cyan-300 border border-white/10">E</kbd>
            </div>
            <div className="flex items-center justify-between p-1.5 rounded-lg bg-white/5 font-mono">
              <span className="text-slate-400">Pointer</span>
              <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-cyan-300 border border-white/10">P</kbd>
            </div>
            <div className="flex items-center justify-between p-1.5 rounded-lg bg-white/5 font-mono">
              <span className="text-slate-400">Undo</span>
              <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-cyan-300 border border-white/10">U / ⌘Z</kbd>
            </div>
            <div className="flex items-center justify-between p-1.5 rounded-lg bg-white/5 font-mono">
              <span className="text-slate-400">Record</span>
              <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-cyan-300 border border-white/10">R</kbd>
            </div>
            <div className="flex items-center justify-between p-1.5 rounded-lg bg-white/5 font-mono">
              <span className="text-slate-400">Fade Trail</span>
              <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-cyan-300 border border-white/10">F</kbd>
            </div>
          </div>
        </div>

        {/* Fallback tip */}
        <div className="flex items-center gap-2.5 p-3 rounded-xl bg-cyan-950/40 border border-cyan-500/20 text-xs text-cyan-200">
          <MousePointer className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>
            <strong>Mouse & Touch Fallback:</strong> You can also draw with your mouse cursor or touchscreen directly on the screen at any time!
          </span>
        </div>

        {/* Close / Action Button */}
        <button
          onClick={onClose}
          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-fuchsia-600 hover:from-cyan-400 hover:to-fuchsia-500 text-white font-bold shadow-[0_0_25px_rgba(0,243,255,0.4)] transition-all cursor-pointer text-sm"
        >
          Got It, Let's Glow! ✨
        </button>
      </div>
    </div>
  );
};
