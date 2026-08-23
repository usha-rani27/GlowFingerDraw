import React, { useState, useRef, useEffect, useCallback } from 'react';
import { DrawingMode, DrawingSettings, GestureState, Landmark } from './types';
import { useHandTracking } from './hooks/useHandTracking';
import { useDrawingEngine } from './hooks/useDrawingEngine';
import { useScreenRecorder } from './hooks/useScreenRecorder';
import { Header } from './components/Header';
import { ControlsPanel } from './components/ControlsPanel';
import { CameraView } from './components/CameraView';
import { GestureGuideModal } from './components/GestureGuideModal';
import { DiagnosticsHUD } from './components/DiagnosticsHUD';

export function App() {
  // 1. Drawing and Effect Settings
  const [settings, setSettings] = useState<DrawingSettings>({
    color: '#00f3ff', // Default Neon Cyan
    brushSize: 12,
    glowIntensity: 30,
    smoothing: 0.55,
    showLandmarks: true,
    showVideo: true,
    fadeTrail: false,
    fadeDuration: 2.5,
    magneticCursor: true,
    particleSparks: true,
    devMode: false,
  });

  // 2. Active Mode & Modals
  const [mode, setMode] = useState<DrawingMode>('draw');
  const [isGuideOpen, setIsGuideOpen] = useState<boolean>(false);

  // 3. Canvas & Video Element References
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const drawingCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const particleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // 4. Drawing Engine Hook
  const {
    handleTrackingUpdate,
    clearCanvas,
    undo,
    redo,
    saveImage,
    canUndo,
    canRedo,
    strokeCount,
  } = useDrawingEngine({
    drawingCanvasRef,
    particleCanvasRef,
    overlayCanvasRef,
    settings,
    mode,
    canvasWidth: window.innerWidth,
    canvasHeight: window.innerHeight,
  });

  // 5. Hand Tracking Hook
  const {
    isCameraActive,
    isLoading: isLoadingCamera,
    cameraError,
    activeGesture,
    fps,
    startCamera,
    stopCamera,
    landmarksRef,
  } = useHandTracking({
    videoRef,
    canvasWidth: window.innerWidth,
    canvasHeight: window.innerHeight,
    forcedMode: mode,
    onGestureChange: (gesture) => {
      handleTrackingUpdate(gesture, landmarksRef.current);
    },
    onClearTriggered: () => {
      clearCanvas();
    },
  });

  // 6. Screen Video Recorder Hook
  const {
    isRecording,
    recordDuration,
    toggleRecording,
  } = useScreenRecorder({
    canvasRef: drawingCanvasRef,
  });

  // Update Settings Partial
  const handleUpdateSettings = useCallback((newSettings: Partial<DrawingSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  }, []);

  // Keyboard Shortcuts Handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing in an input field
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      const key = e.key.toLowerCase();

      if ((e.ctrlKey || e.metaKey) && key === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
        return;
      }

      if ((e.ctrlKey || e.metaKey) && key === 'y') {
        e.preventDefault();
        redo();
        return;
      }

      switch (key) {
        case 'c':
          clearCanvas();
          break;
        case 's':
          saveImage(false);
          break;
        case 'd':
          setMode('draw');
          break;
        case 'e':
          setMode('eraser');
          break;
        case 'p':
          setMode('pointer');
          break;
        case 'u':
          undo();
          break;
        case 'r':
          toggleRecording();
          break;
        case 'f':
          setSettings((prev) => ({ ...prev, fadeTrail: !prev.fadeTrail }));
          break;
        case 'v':
          setSettings((prev) => ({ ...prev, showVideo: !prev.showVideo }));
          break;
        case 'h':
          setSettings((prev) => ({ ...prev, showLandmarks: !prev.showLandmarks }));
          break;
        case '?':
          setIsGuideOpen((prev) => !prev);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [clearCanvas, redo, saveImage, toggleRecording, undo]);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#07080d] select-none">
      {/* Top Futuristic Header Navigation Bar */}
      <Header
        gestureState={activeGesture}
        canUndo={canUndo}
        canRedo={canRedo}
        isRecording={isRecording}
        recordDuration={recordDuration}
        onUndo={undo}
        onRedo={redo}
        onClear={clearCanvas}
        onSave={() => saveImage(false)}
        onToggleRecord={toggleRecording}
        onOpenGuide={() => setIsGuideOpen(true)}
        devMode={settings.devMode}
        onToggleDevMode={() =>
          setSettings((prev) => ({ ...prev, devMode: !prev.devMode }))
        }
      />

      {/* Main Layered Camera & Canvas Viewport */}
      <CameraView
        videoRef={videoRef}
        drawingCanvasRef={drawingCanvasRef}
        particleCanvasRef={particleCanvasRef}
        overlayCanvasRef={overlayCanvasRef}
        settings={settings}
        mode={mode}
        isCameraActive={isCameraActive}
        cameraError={cameraError}
        onStartCamera={startCamera}
        onTrackingPoint={(gesture, landmarks) => {
          handleTrackingUpdate(gesture, landmarks);
        }}
        onOpenGuide={() => setIsGuideOpen(true)}
      />

      {/* Floating Glassmorphic Studio Controls Dock */}
      <ControlsPanel
        settings={settings}
        mode={mode}
        isCameraActive={isCameraActive}
        isLoadingCamera={isLoadingCamera}
        onStartCamera={startCamera}
        onStopCamera={stopCamera}
        onUpdateSettings={handleUpdateSettings}
        onSelectMode={setMode}
      />

      {/* Developer Diagnostics HUD */}
      <DiagnosticsHUD
        fps={fps}
        gestureState={activeGesture}
        strokeCount={strokeCount}
        canvasWidth={window.innerWidth}
        canvasHeight={window.innerHeight}
        isOpen={settings.devMode}
        onClose={() => setSettings((prev) => ({ ...prev, devMode: false }))}
      />

      {/* Interactive Gesture & Shortcut Guide Modal */}
      <GestureGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />
    </div>
  );
}

export default App;
