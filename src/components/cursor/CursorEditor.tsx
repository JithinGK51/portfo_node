'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import { CursorConfig, CursorSettings, CursorAccessibility } from '@/types';
import { cn, hexToRgb, getContrastColor } from '@/lib/utils';
import { apiClient } from '@/lib/api';
import CursorPreview from './CursorPreview';
import CursorControls from './CursorControls';
import CursorAccessibilityPanel from './CursorAccessibilityPanel';
import { Save, Download, Upload, Eye, Settings, Palette } from 'lucide-react';

interface CursorEditorProps {
  initialConfig?: CursorConfig;
  onSave?: (config: CursorConfig) => void;
  onClose?: () => void;
  isAdmin?: boolean;
}

const CursorEditor: React.FC<CursorEditorProps> = ({
  initialConfig,
  onSave,
  onClose,
  isAdmin = false
}) => {
  const [config, setConfig] = useState<CursorConfig>(initialConfig || getDefaultConfig());
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'settings' | 'accessibility' | 'preview'>('settings');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Listen for theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    setTheme(mediaQuery.matches ? 'dark' : 'light');
    
    const handleChange = (e: MediaQueryListEvent) => {
      setTheme(e.matches ? 'dark' : 'light');
    };
    
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  function getDefaultConfig(): CursorConfig {
    return {
      _id: '',
      name: 'New Cursor',
      type: 'circle',
      settings: {
        size: 20,
        color: {
          light: '#000000',
          dark: '#ffffff'
        },
        speed: 1,
        trail: {
          length: 10,
          fade: 0.1
        },
        glow: {
          intensity: 0.5,
          blur: 10
        },
        custom: {
          svg: '',
          model: {
            url: '',
            scale: 1
          }
        }
      },
      accessibility: {
        reducedMotion: false,
        highContrast: false,
        largeSize: false
      },
      isDefault: false,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }

  const updateConfig = (updates: Partial<CursorConfig>) => {
    setConfig(prev => ({ ...prev, ...updates }));
  };

  const updateSettings = (updates: Partial<CursorSettings>) => {
    setConfig(prev => ({
      ...prev,
      settings: { ...prev.settings, ...updates }
    }));
  };

  const updateAccessibility = (updates: Partial<CursorAccessibility>) => {
    setConfig(prev => ({
      ...prev,
      accessibility: { ...prev.accessibility, ...updates }
    }));
  };

  const handleSave = async () => {
    if (!isAdmin) return;
    
    setIsSaving(true);
    try {
      const formData = new FormData();
      formData.append('name', config.name);
      formData.append('type', config.type);
      formData.append('settings', JSON.stringify(config.settings));
      formData.append('accessibility', JSON.stringify(config.accessibility));
      formData.append('isDefault', String(config.isDefault));

      let savedConfig;
      if (config._id) {
        savedConfig = await apiClient.updateCursorConfig(config._id, formData);
      } else {
        savedConfig = await apiClient.createCursorConfig(formData);
      }

      onSave?.(savedConfig.cursor);
    } catch (error) {
      console.error('Failed to save cursor config:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (config.type === 'custom') {
      if (file.type === 'image/svg+xml') {
        const reader = new FileReader();
        reader.onload = (e) => {
          updateSettings({
            custom: {
              ...config.settings.custom,
              svg: e.target?.result as string
            }
          });
        };
        reader.readAsText(file);
      } else if (file.type.includes('gltf') || file.type === 'application/octet-stream') {
        // Handle 3D model upload
        const url = URL.createObjectURL(file);
        updateSettings({
          custom: {
            ...config.settings.custom,
            model: {
              url,
              scale: config.settings.custom?.model?.scale || 1
            }
          }
        });
      }
    }
  };

  const exportConfig = () => {
    const dataStr = JSON.stringify(config, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${config.name.replace(/\s+/g, '_')}_cursor.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const tabs = [
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'accessibility', label: 'Accessibility', icon: Palette },
    { id: 'preview', label: 'Preview', icon: Eye }
  ] as const;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-6xl h-[90vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-4">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Cursor Editor
            </h2>
            <input
              type="text"
              value={config.name}
              onChange={(e) => updateConfig({ name: e.target.value })}
              className="px-3 py-1 bg-gray-100 dark:bg-gray-800 rounded-lg text-sm font-medium"
              placeholder="Cursor name"
            />
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={exportConfig}
              className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
              title="Export Configuration"
            >
              <Download size={20} />
            </button>
            
            {isAdmin && (
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center space-x-2"
              >
                <Save size={16} />
                <span>{isSaving ? 'Saving...' : 'Save'}</span>
              </button>
            )}
            
            {onClose && (
              <button
                onClick={onClose}
                className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
              >
                ×
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 dark:border-gray-700">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex items-center space-x-2 px-6 py-3 text-sm font-medium transition-colors",
                activeTab === tab.id
                  ? "text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              )}
            >
              <tab.icon size={16} />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Panel - Controls */}
          <div className="w-1/3 border-r border-gray-200 dark:border-gray-700 overflow-y-auto">
            <AnimatePresence mode="wait">
              {activeTab === 'settings' && (
                <motion.div
                  key="settings"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="p-6"
                >
                  <CursorControls
                    config={config}
                    onUpdateSettings={updateSettings}
                    onUpdateConfig={updateConfig}
                    onFileUpload={handleFileUpload}
                    fileInputRef={fileInputRef}
                  />
                </motion.div>
              )}
              
              {activeTab === 'accessibility' && (
                <motion.div
                  key="accessibility"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="p-6"
                >
                  <CursorAccessibilityPanel
                    accessibility={config.accessibility}
                    onUpdate={updateAccessibility}
                  />
                </motion.div>
              )}
              
              {activeTab === 'preview' && (
                <motion.div
                  key="preview"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="p-6"
                >
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      Preview Options
                    </h3>
                    
                    <div className="space-y-3">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Theme
                      </label>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setTheme('light')}
                          className={cn(
                            "px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                            theme === 'light'
                              ? "bg-blue-600 text-white"
                              : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300"
                          )}
                        >
                          Light
                        </button>
                        <button
                          onClick={() => setTheme('dark')}
                          className={cn(
                            "px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                            theme === 'dark'
                              ? "bg-blue-600 text-white"
                              : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300"
                          )}
                        >
                          Dark
                        </button>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Background
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => setIsPreviewMode(false)}
                          className={cn(
                            "p-3 rounded-lg text-sm font-medium transition-colors",
                            !isPreviewMode
                              ? "bg-blue-600 text-white"
                              : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300"
                          )}
                        >
                          Transparent
                        </button>
                        <button
                          onClick={() => setIsPreviewMode(true)}
                          className={cn(
                            "p-3 rounded-lg text-sm font-medium transition-colors",
                            isPreviewMode
                              ? "bg-blue-600 text-white"
                              : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300"
                          )}
                        >
                          Solid
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Panel - Preview */}
          <div className="flex-1 relative">
            <CursorPreview
              config={config}
              theme={theme}
              isPreviewMode={isPreviewMode}
            />
          </div>
        </div>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".svg,.gltf,.glb"
          onChange={handleFileUpload}
          className="hidden"
          aria-label="Upload custom cursor asset"
        />
      </motion.div>
    </div>
  );
};

export default CursorEditor;
