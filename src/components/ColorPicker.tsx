import React from 'react';
import { ColorPreset } from '../types';
import { Palette, Check } from 'lucide-react';

export const NEON_PRESETS: ColorPreset[] = [
  { name: 'Cyan', value: '#00f3ff', glowColor: 'rgba(0, 243, 255, 0.8)', label: 'Cyber Cyan' },
  { name: 'Purple', value: '#b026ff', glowColor: 'rgba(176, 38, 255, 0.8)', label: 'Electric Purple' },
  { name: 'Pink', value: '#ff2a85', glowColor: 'rgba(255, 42, 133, 0.8)', label: 'Neon Pink' },
  { name: 'Green', value: '#00ff88', glowColor: 'rgba(0, 255, 136, 0.8)', label: 'Acid Green' },
  { name: 'Orange', value: '#ff8800', glowColor: 'rgba(255, 136, 0, 0.8)', label: 'Solar Orange' },
  { name: 'Yellow', value: '#ffee00', glowColor: 'rgba(255, 238, 0, 0.8)', label: 'Laser Yellow' },
  { name: 'White', value: '#ffffff', glowColor: 'rgba(255, 255, 255, 0.9)', label: 'Starlight White' },
];

interface ColorPickerProps {
  selectedColor: string;
  onChangeColor: (color: string) => void;
}

export const ColorPicker: React.FC<ColorPickerProps> = ({
  selectedColor,
  onChangeColor,
}) => {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
          <Palette className="w-3.5 h-3.5 text-cyan-400" />
          Neon Palette
        </label>
        <span
          className="text-xs font-mono px-2 py-0.5 rounded-full border border-white/10"
          style={{ color: selectedColor, textShadow: `0 0 10px ${selectedColor}` }}
        >
          {selectedColor.toUpperCase()}
        </span>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {NEON_PRESETS.map((preset) => {
          const isSelected = selectedColor.toLowerCase() === preset.value.toLowerCase();
          return (
            <button
              key={preset.value}
              onClick={() => onChangeColor(preset.value)}
              title={preset.label}
              className={`relative h-8 rounded-lg flex items-center justify-center transition-all duration-200 cursor-pointer ${
                isSelected
                  ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-slate-900 shadow-lg'
                  : 'hover:scale-105 opacity-85 hover:opacity-100'
              }`}
              style={{
                backgroundColor: preset.value,
                boxShadow: isSelected
                  ? `0 0 15px ${preset.glowColor}, 0 0 30px ${preset.glowColor}`
                  : `0 0 8px ${preset.glowColor}`,
              }}
            >
              {isSelected && (
                <Check
                  className={`w-4 h-4 ${
                    preset.value === '#ffffff' || preset.value === '#ffee00'
                      ? 'text-slate-900'
                      : 'text-white'
                  }`}
                  strokeWidth={3}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Custom Hex Color Picker Input */}
      <div className="flex items-center gap-2 mt-1">
        <div className="relative flex-1">
          <input
            type="color"
            id="custom-color-input"
            value={selectedColor}
            onChange={(e) => onChangeColor(e.target.value)}
            className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
          />
          <div className="flex items-center justify-center gap-2 py-1.5 px-3 rounded-lg glass-button text-xs font-medium text-slate-300 hover:text-white cursor-pointer">
            <span
              className="w-3.5 h-3.5 rounded-full border border-white/30"
              style={{ backgroundColor: selectedColor, boxShadow: `0 0 8px ${selectedColor}` }}
            />
            <span>Custom Color Spectrum</span>
          </div>
        </div>
      </div>
    </div>
  );
};
