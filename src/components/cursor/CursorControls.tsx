'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { CursorConfig, CursorSettings } from '@/types';
import { cn } from '@/lib/utils';
import { Upload, Palette, Settings, Zap, Circle, Star, Box, Activity, FileText } from 'lucide-react';

interface CursorControlsProps {
  config: CursorConfig;
  onUpdateSettings: (updates: Partial<CursorSettings>) => void;
  onUpdateConfig: (updates: Partial<CursorConfig>) => void;
  onFileUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  fileInputRef: React.RefObject<HTMLInputElement>;
}

const CursorControls: React.FC<CursorControlsProps> = ({
  config,
  onUpdateSettings,
  onUpdateConfig,
  onFileUpload,
  fileInputRef
}) => {
  const cursorTypes = [
    { id: 'circle', label: 'Circle', icon: Circle, description: 'Simple circular cursor' },
    { id: 'glow', label: 'Glow', icon: Star, description: 'Glowing effect cursor' },
    { id: '3d', label: '3D', icon: Box, description: 'Three-dimensional cursor' },
    { id: 'trail', label: 'Trail', icon: Activity, description: 'Cursor with trail effect' },
    { id: 'custom', label: 'Custom', icon: FileText, description: 'Custom SVG or 3D model' }
  ];

  const handleTypeChange = (type: string) => {
    onUpdateConfig({ type: type as any });
  };

  const handleSizeChange = (size: number) => {
    onUpdateSettings({ size });
  };

  const handleSpeedChange = (speed: number) => {
    onUpdateSettings({ speed });
  };

  const handleColorChange = (colorType: 'light' | 'dark', color: string) => {
    onUpdateSettings({
      color: {
        ...config.settings.color,
        [colorType]: color
      }
    });
  };

  const handleTrailLengthChange = (length: number) => {
    onUpdateSettings({
      trail: {
        ...config.settings.trail,
        length
      }
    });
  };

  const handleTrailFadeChange = (fade: number) => {
    onUpdateSettings({
      trail: {
        ...config.settings.trail,
        fade
      }
    });
  };

  const handleGlowIntensityChange = (intensity: number) => {
    onUpdateSettings({
      glow: {
        ...config.settings.glow,
        intensity
      }
    });
  };

  const handleGlowBlurChange = (blur: number) => {
    onUpdateSettings({
      glow: {
        ...config.settings.glow,
        blur
      }
    });
  };

  const handleCustomScaleChange = (scale: number) => {
    onUpdateSettings({
      custom: {
        ...config.settings.custom,
        model: {
          ...config.settings.custom?.model,
          scale
        }
      }
    });
  };

  const handleFileUpload = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-6">
      {/* Cursor Type Selection */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
          <Settings className="mr-2" size={20} />
          Cursor Type
        </h3>
        <div className="grid grid-cols-1 gap-3">
          {cursorTypes.map((type) => (
            <motion.button
              key={type.id}
              onClick={() => handleTypeChange(type.id)}
              className={cn(
                "p-3 rounded-lg border-2 transition-all duration-200 text-left",
                config.type === type.id
                  ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                  : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
              )}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="flex items-center space-x-3">
                <type.icon 
                  size={20} 
                  className={config.type === type.id ? "text-blue-600 dark:text-blue-400" : "text-gray-600 dark:text-gray-400"}
                />
                <div>
                  <div className={cn(
                    "font-medium",
                    config.type === type.id 
                      ? "text-blue-900 dark:text-blue-100" 
                      : "text-gray-900 dark:text-white"
                  )}>
                    {type.label}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    {type.description}
                  </div>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Basic Settings */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
          <Zap className="mr-2" size={20} />
          Basic Settings
        </h3>
        
        <div className="space-y-4">
          {/* Size */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Size: {config.settings.size}px
            </label>
            <input
              type="range"
              min="5"
              max="100"
              value={config.settings.size}
              onChange={(e) => handleSizeChange(Number(e.target.value))}
              className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
              aria-label="Cursor size"
            />
          </div>

          {/* Speed */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Animation Speed: {config.settings.speed}x
            </label>
            <input
              type="range"
              min="0.1"
              max="5"
              step="0.1"
              value={config.settings.speed}
              onChange={(e) => handleSpeedChange(Number(e.target.value))}
              className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
              aria-label="Animation speed"
            />
          </div>
        </div>
      </div>

      {/* Colors */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
          <Palette className="mr-2" size={20} />
          Colors
        </h3>
        
        <div className="space-y-4">
          {/* Light Theme Color */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Light Theme Color
            </label>
            <div className="flex items-center space-x-3">
              <input
                type="color"
                value={config.settings.color.light}
                onChange={(e) => handleColorChange('light', e.target.value)}
                className="w-12 h-10 rounded-lg border border-gray-300 dark:border-gray-600 cursor-pointer"
                aria-label="Light theme color"
              />
              <input
                type="text"
                value={config.settings.color.light}
                onChange={(e) => handleColorChange('light', e.target.value)}
                className="flex-1 px-3 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg text-sm font-mono"
                placeholder="#000000"
                aria-label="Light theme color hex value"
              />
            </div>
          </div>

          {/* Dark Theme Color */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Dark Theme Color
            </label>
            <div className="flex items-center space-x-3">
              <input
                type="color"
                value={config.settings.color.dark}
                onChange={(e) => handleColorChange('dark', e.target.value)}
                className="w-12 h-10 rounded-lg border border-gray-300 dark:border-gray-600 cursor-pointer"
                aria-label="Dark theme color"
              />
              <input
                type="text"
                value={config.settings.color.dark}
                onChange={(e) => handleColorChange('dark', e.target.value)}
                className="flex-1 px-3 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg text-sm font-mono"
                placeholder="#ffffff"
                aria-label="Dark theme color hex value"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Trail Settings */}
      {config.type === 'trail' && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Trail Settings
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Trail Length: {config.settings.trail?.length || 10}
              </label>
              <input
                type="range"
                min="0"
                max="50"
                value={config.settings.trail?.length || 10}
                onChange={(e) => handleTrailLengthChange(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                aria-label="Trail length"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Fade Speed: {config.settings.trail?.fade || 0.1}
              </label>
              <input
                type="range"
                min="0.01"
                max="1"
                step="0.01"
                value={config.settings.trail?.fade || 0.1}
                onChange={(e) => handleTrailFadeChange(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                aria-label="Trail fade speed"
              />
            </div>
          </div>
        </div>
      )}

      {/* Glow Settings */}
      {config.type === 'glow' && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Glow Settings
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Intensity: {config.settings.glow?.intensity || 0.5}
              </label>
              <input
                type="range"
                min="0"
                max="2"
                step="0.1"
                value={config.settings.glow?.intensity || 0.5}
                onChange={(e) => handleGlowIntensityChange(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                aria-label="Glow intensity"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Blur: {config.settings.glow?.blur || 10}px
              </label>
              <input
                type="range"
                min="0"
                max="50"
                value={config.settings.glow?.blur || 10}
                onChange={(e) => handleGlowBlurChange(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                aria-label="Glow blur"
              />
            </div>
          </div>
        </div>
      )}

      {/* Custom Settings */}
      {config.type === 'custom' && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Custom Settings
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Upload Custom Asset
              </label>
              <button
                onClick={handleFileUpload}
                className="w-full p-4 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg hover:border-blue-500 dark:hover:border-blue-400 transition-colors flex items-center justify-center space-x-2"
              >
                <Upload size={20} className="text-gray-600 dark:text-gray-400" />
                <span className="text-gray-600 dark:text-gray-400">
                  Upload SVG or 3D Model
                </span>
              </button>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Supported formats: SVG, GLTF, GLB
              </p>
            </div>

            {config.settings.custom?.model && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Model Scale: {config.settings.custom.model.scale}x
                </label>
                <input
                  type="range"
                  min="0.1"
                  max="5"
                  step="0.1"
                  value={config.settings.custom.model.scale}
                  onChange={(e) => handleCustomScaleChange(Number(e.target.value))}
                  className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                  aria-label="Model scale"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Default Setting */}
      <div>
        <label className="flex items-center space-x-3">
          <input
            type="checkbox"
            checked={config.isDefault}
            onChange={(e) => onUpdateConfig({ isDefault: e.target.checked })}
            className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
          />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Set as default cursor
          </span>
        </label>
      </div>
    </div>
  );
};

export default CursorControls;
