import React, { useState } from 'react';
import { DrawingMode, DrawingSettings } from '../types';
import { ColorPicker } from './ColorPicker';
import { ModeSelector } from './ModeSelector';
import {
  Camera,
  CameraOff,
  Sliders,
  Eye,
  EyeOff,
  Sparkles,
  Share2,
  Crosshair,
  ChevronDown,
  ChevronUp,
  Settings2,
  RefreshCw,
} from 'lucide-react';

interface ControlsPanelProps {
  settings: DrawingSettings;
  mode: DrawingMode;
  isCameraActive: boolean;
  isLoadingCamera: boolean;
  onStartCamera: () => void;
  onStopCamera: () => void;
  onUpdateSettings: (newSettings: Partial<DrawingSettings>) => void;
  onSelectMode: (mode: DrawingMode) => void;
}

export const ControlsPanel: React.FC<ControlsPanelProps> = ({
  settings,
  mode,
  isCameraActive,
  isLoadingCamera,
  onStartCamera,
  onStopCamera,
  onUpdateSettings,
  onSelectMode,
}) => {
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'tools' | 'settings'>('tools');

  return (
    <div
      className={`fixed bottom-4 left-4 z-30 transition-all duration-300 pointer-events-auto ${
        isCollapsed
          ? 'w-auto'
          : 'w-[calc(100vw-2rem)] sm:w-96 max-h-[82vh] overflow-y-auto'
      }`}
    >
      <div className="rounded-2xl glass-panel p-4 flex flex-col gap-4 border border-white/10 shadow-2xl backdrop-blur-2xl">
        {/* Panel Header Bar */}
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Settings2 className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Studio Dock
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Tabs */}
            {!isCollapsed && (
              <div className="flex items-center p-0.5 rounded-lg bg-black/40 border border-white/10 mr-1">
                <button
                  onClick={() => setActiveTab('tools')}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-all cursor-pointer ${
                    activeTab === 'tools'
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Tools
                </button>
                <button
                  onClick={() => setActiveTab('settings')}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-all cursor-pointer ${
                    activeTab === 'settings'
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Effects
                </button>
              </div>
            )}

            {/* Collapse / Expand Toggle */}
            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="p-1.5 rounded-lg glass-button text-slate-400 hover:text-white cursor-pointer"
              title={isCollapsed ? 'Expand Dock' : 'Collapse Dock'}
            >
              {isCollapsed ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Expanded Content */}
        {!isCollapsed && (
          <div className="flex flex-col gap-4">
            {/* Camera Control Action */}
            <div className="flex items-center gap-2">
              <button
                onClick={isCameraActive ? onStopCamera : onStartCamera}
                disabled={isLoadingCamera}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                  isCameraActive
                    ? 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 shadow-[0_0_15px_rgba(244,63,94,0.25)]'
                    : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-[0_0_20px_rgba(0,243,255,0.4)]'
                }`}
              >
                {isLoadingCamera ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Connecting Camera...</span>
                  </>
                ) : isCameraActive ? (
                  <>
                    <CameraOff className="w-4 h-4" />
                    <span>Stop Camera</span>
                  </>
                ) : (
                  <>
                    <Camera className="w-4 h-4" />
                    <span>Start Finger Camera</span>
                  </>
                )}
              </button>

              {/* Toggle Video Feed Visibility */}
              <button
                onClick={() => onUpdateSettings({ showVideo: !settings.showVideo })}
                title={settings.showVideo ? 'Hide Camera Preview' : 'Show Camera Preview'}
                className={`p-2.5 rounded-xl border text-xs transition-all cursor-pointer ${
                  settings.showVideo
                    ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300 shadow-[0_0_10px_rgba(0,243,255,0.2)]'
                    : 'glass-button text-slate-500 hover:text-slate-300'
                }`}
              >
                {settings.showVideo ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
            </div>

            {/* TAB 1: TOOLS & COLORS */}
            {activeTab === 'tools' && (
              <div className="flex flex-col gap-4">
                {/* Mode Selector */}
                <ModeSelector
                  currentMode={mode}
                  onSelectMode={onSelectMode}
                  fadeTrail={settings.fadeTrail}
                  onToggleFadeTrail={(val) => onUpdateSettings({ fadeTrail: val })}
                />

                {/* Color Picker */}
                <ColorPicker
                  selectedColor={settings.color}
                  onChangeColor={(color) => onUpdateSettings({ color })}
                />

                {/* Brush Size Slider */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-300 font-medium flex items-center gap-1.5">
                      <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                      Stroke Width
                    </span>
                    <span className="font-mono text-cyan-300 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-500/20 text-[11px]">
                      {settings.brushSize} px
                    </span>
                  </div>
                  <input
                    type="range"
                    min="3"
                    max="45"
                    step="1"
                    value={settings.brushSize}
                    onChange={(e) => onUpdateSettings({ brushSize: Number(e.target.value) })}
                    className="w-full cursor-pointer accent-cyan-400"
                  />
                </div>
              </div>
            )}

            {/* TAB 2: EFFECTS & SETTINGS */}
            {activeTab === 'settings' && (
              <div className="flex flex-col gap-3.5">
                {/* Glow Intensity Slider */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-300 font-medium">Glow Intensity</span>
                    <span className="font-mono text-cyan-300 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-500/20 text-[11px]">
                      {settings.glowIntensity}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="65"
                    step="1"
                    value={settings.glowIntensity}
                    onChange={(e) => onUpdateSettings({ glowIntensity: Number(e.target.value) })}
                    className="w-full cursor-pointer accent-cyan-400"
                  />
                </div>

                {/* Stroke Stabilization Slider */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-300 font-medium">Stabilization / Smoothness</span>
                    <span className="font-mono text-cyan-300 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-500/20 text-[11px]">
                      {Math.round((1 - settings.smoothing) * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.15"
                    max="0.85"
                    step="0.05"
                    value={settings.smoothing}
                    onChange={(e) => onUpdateSettings({ smoothing: Number(e.target.value) })}
                    className="w-full cursor-pointer accent-cyan-400"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500 font-medium">
                    <span>Silky Smooth</span>
                    <span>Instant Raw</span>
                  </div>
                </div>

                {/* Fade Trail Duration (if enabled) */}
                {settings.fadeTrail && (
                  <div className="flex flex-col gap-1.5 p-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-amber-300 font-medium">Trail Duration</span>
                      <span className="font-mono text-amber-300 text-[11px]">
                        {settings.fadeDuration}s
                      </span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="6"
                      step="0.5"
                      value={settings.fadeDuration}
                      onChange={(e) => onUpdateSettings({ fadeDuration: Number(e.target.value) })}
                      className="w-full cursor-pointer accent-amber-400"
                    />
                  </div>
                )}

                {/* Feature Toggles */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  {/* Particle Sparks */}
                  <button
                    onClick={() => onUpdateSettings({ particleSparks: !settings.particleSparks })}
                    className={`flex items-center gap-2 p-2 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                      settings.particleSparks
                        ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300 shadow-[0_0_10px_rgba(0,243,255,0.2)]'
                        : 'glass-button text-slate-400'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Spark Sparks</span>
                  </button>

                  {/* Magnetic Reticle */}
                  <button
                    onClick={() => onUpdateSettings({ magneticCursor: !settings.magneticCursor })}
                    className={`flex items-center gap-2 p-2 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                      settings.magneticCursor
                        ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300 shadow-[0_0_10px_rgba(0,243,255,0.2)]'
                        : 'glass-button text-slate-400'
                    }`}
                  >
                    <Crosshair className="w-3.5 h-3.5" />
                    <span>Laser Cursor</span>
                  </button>

                  {/* Hand Landmarks */}
                  <button
                    onClick={() => onUpdateSettings({ showLandmarks: !settings.showLandmarks })}
                    className={`col-span-2 flex items-center justify-center gap-2 p-2 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                      settings.showLandmarks
                        ? 'bg-purple-500/20 border-purple-500/40 text-purple-300 shadow-[0_0_10px_rgba(176,38,255,0.2)]'
                        : 'glass-button text-slate-400'
                    }`}
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Show 21 Hand Landmarks Skeleton</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
