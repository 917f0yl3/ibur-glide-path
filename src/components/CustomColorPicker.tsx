
import React, { useState, useEffect } from 'react';

interface ColorPickerProps {
  color: string;
  onChange: (color: string) => void;
  presetColors?: string[];
}

const CustomColorPicker: React.FC<ColorPickerProps> = ({ 
  color, 
  onChange,
  presetColors = [
    "#0EA5E9", "#8B5CF6", "#F43F5E", "#10B981", 
    "#F59E0B", "#4F46E5", "#06B6D4", "#EF4444",
    "#EC4899", "#14B8A6", "#FFFFFF", "#000000"
  ]
}) => {
  const [hue, setHue] = useState(0);
  const [saturation, setSaturation] = useState(100);
  const [lightness, setLightness] = useState(50);
  const [alpha, setAlpha] = useState(100);
  const [inputValue, setInputValue] = useState(color);
  
  useEffect(() => {
    if (color.startsWith('#')) {
      setInputValue(color);
      // Convert hex to HSL
      const rgb = hexToRgb(color);
      if (rgb) {
        const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
        setHue(hsl.h);
        setSaturation(hsl.s);
        setLightness(hsl.l);
      }
    }
  }, [color]);

  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  };

  const rgbToHsl = (r: number, g: number, b: number) => {
    r /= 255;
    g /= 255;
    b /= 255;
    
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0, s = 0, l = (max + min) / 2;

    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      
      h /= 6;
    }

    return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
  };

  const handleHueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    setHue(value);
    updateColor(value, saturation, lightness, alpha);
  };

  const handleSaturationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    setSaturation(value);
    updateColor(hue, value, lightness, alpha);
  };

  const handleLightnessChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    setLightness(value);
    updateColor(hue, saturation, value, alpha);
  };

  const handleAlphaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    setAlpha(value);
    updateColor(hue, saturation, lightness, value);
  };

  const updateColor = (h: number, s: number, l: number, a: number) => {
    const newColor = a < 100 
      ? `hsla(${h}, ${s}%, ${l}%, ${a/100})` 
      : `hsl(${h}, ${s}%, ${l}%)`;
      
    setInputValue(newColor);
    onChange(newColor);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputValue(value);
    
    // Simple validation for hex color
    if (/^#[0-9A-F]{6}$/i.test(value)) {
      onChange(value);
    }
  };

  const handlePresetClick = (presetColor: string) => {
    onChange(presetColor);
  };

  return (
    <div className="custom-color-picker p-3 bg-white rounded-lg shadow-md border border-gray-200">
      <div 
        className="color-preview mb-3 h-12 rounded-md border border-gray-300"
        style={{ 
          background: `hsla(${hue}, ${saturation}%, ${lightness}%, ${alpha/100})`,
          backgroundImage: 'linear-gradient(45deg, #ccc 25%, transparent 25%), linear-gradient(-45deg, #ccc 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ccc 75%), linear-gradient(-45deg, transparent 75%, #ccc 75%)',
          backgroundSize: '10px 10px',
          backgroundPosition: '0 0, 0 5px, 5px -5px, -5px 0px'
        }}
      />
      
      <div className="sliders space-y-2">
        <div>
          <div className="flex justify-between mb-1">
            <label className="text-xs text-gray-600">Hue</label>
            <span className="text-xs text-gray-600">{hue}°</span>
          </div>
          <div className="relative">
            <div 
              className="absolute inset-0 rounded-full pointer-events-none"
              style={{
                background: `linear-gradient(to right, 
                  hsl(0, ${saturation}%, ${lightness}%),
                  hsl(60, ${saturation}%, ${lightness}%),
                  hsl(120, ${saturation}%, ${lightness}%),
                  hsl(180, ${saturation}%, ${lightness}%),
                  hsl(240, ${saturation}%, ${lightness}%),
                  hsl(300, ${saturation}%, ${lightness}%),
                  hsl(360, ${saturation}%, ${lightness}%)
                )`
              }}
            />
            <input 
              type="range" 
              min="0" 
              max="360" 
              value={hue} 
              onChange={handleHueChange} 
              className="w-full h-4 rounded-full appearance-none bg-transparent cursor-pointer"
            />
          </div>
        </div>
        
        <div>
          <div className="flex justify-between mb-1">
            <label className="text-xs text-gray-600">Saturation</label>
            <span className="text-xs text-gray-600">{saturation}%</span>
          </div>
          <div className="relative">
            <div 
              className="absolute inset-0 rounded-full pointer-events-none"
              style={{
                background: `linear-gradient(to right, 
                  hsl(${hue}, 0%, ${lightness}%), 
                  hsl(${hue}, 100%, ${lightness}%)
                )`
              }}
            />
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={saturation} 
              onChange={handleSaturationChange} 
              className="w-full h-4 rounded-full appearance-none bg-transparent cursor-pointer"
            />
          </div>
        </div>
        
        <div>
          <div className="flex justify-between mb-1">
            <label className="text-xs text-gray-600">Lightness</label>
            <span className="text-xs text-gray-600">{lightness}%</span>
          </div>
          <div className="relative">
            <div 
              className="absolute inset-0 rounded-full pointer-events-none"
              style={{
                background: `linear-gradient(to right, 
                  hsl(${hue}, ${saturation}%, 0%), 
                  hsl(${hue}, ${saturation}%, 50%), 
                  hsl(${hue}, ${saturation}%, 100%)
                )`
              }}
            />
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={lightness} 
              onChange={handleLightnessChange} 
              className="w-full h-4 rounded-full appearance-none bg-transparent cursor-pointer"
            />
          </div>
        </div>
        
        <div>
          <div className="flex justify-between mb-1">
            <label className="text-xs text-gray-600">Alpha</label>
            <span className="text-xs text-gray-600">{alpha}%</span>
          </div>
          <div className="relative">
            <div 
              className="absolute inset-0 rounded-full pointer-events-none"
              style={{
                background: `linear-gradient(to right, 
                  hsla(${hue}, ${saturation}%, ${lightness}%, 0), 
                  hsla(${hue}, ${saturation}%, ${lightness}%, 1)
                )`,
                backgroundImage: 'linear-gradient(45deg, #ccc 25%, transparent 25%), linear-gradient(-45deg, #ccc 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ccc 75%), linear-gradient(-45deg, transparent 75%, #ccc 75%)',
                backgroundSize: '10px 10px',
                backgroundPosition: '0 0, 0 5px, 5px -5px, -5px 0px'
              }}
            />
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={alpha} 
              onChange={handleAlphaChange} 
              className="w-full h-4 rounded-full appearance-none bg-transparent cursor-pointer"
            />
          </div>
        </div>
      </div>
      
      <div className="mt-3">
        <label className="text-xs text-gray-600 block mb-1">Color Value</label>
        <input 
          type="text" 
          value={inputValue} 
          onChange={handleInputChange} 
          className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-bus-primary"
        />
      </div>
      
      <div className="mt-3">
        <label className="text-xs text-gray-600 block mb-1">Preset Colors</label>
        <div className="preset-colors flex flex-wrap gap-1">
          {presetColors.map((presetColor, index) => (
            <button
              key={index}
              onClick={() => handlePresetClick(presetColor)}
              className={`w-6 h-6 rounded-md cursor-pointer border ${
                presetColor === color ? 'ring-2 ring-bus-primary ring-offset-1' : 'border-gray-300'
              }`}
              style={{ backgroundColor: presetColor }}
              title={presetColor}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default CustomColorPicker;
