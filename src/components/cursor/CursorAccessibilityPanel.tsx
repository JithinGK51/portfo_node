'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { CursorAccessibility } from '@/types';
import { cn } from '@/lib/utils';
import { Accessibility, Eye, Zap, Maximize } from 'lucide-react';

interface CursorAccessibilityPanelProps {
  accessibility: CursorAccessibility;
  onUpdate: (updates: Partial<CursorAccessibility>) => void;
}

const CursorAccessibilityPanel: React.FC<CursorAccessibilityPanelProps> = ({
  accessibility,
  onUpdate
}) => {
  const accessibilityOptions = [
    {
      id: 'reducedMotion',
      label: 'Reduced Motion',
      description: 'Disable animations for users with motion sensitivity',
      icon: Zap,
      enabled: accessibility.reducedMotion
    },
    {
      id: 'highContrast',
      label: 'High Contrast',
      description: 'Increase contrast for better visibility',
      icon: Eye,
      enabled: accessibility.highContrast
    },
    {
      id: 'largeSize',
      label: 'Large Size',
      description: 'Automatically increase cursor size for better visibility',
      icon: Maximize,
      enabled: accessibility.largeSize
    }
  ];

  const handleToggle = (option: string) => {
    onUpdate({ [option]: !accessibility[option as keyof CursorAccessibility] });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3 mb-6">
        <Accessibility className="text-blue-600 dark:text-blue-400" size={24} />
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Accessibility Settings
        </h3>
      </div>

      <div className="space-y-4">
        {accessibilityOptions.map((option) => (
          <motion.div
            key={option.id}
            className={cn(
              "p-4 rounded-lg border-2 transition-all duration-200",
              option.enabled
                ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
            )}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="flex items-start space-x-4">
              <button
                onClick={() => handleToggle(option.id)}
                className={cn(
                  "flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200",
                  option.enabled
                    ? "border-blue-500 bg-blue-500"
                    : "border-gray-300 dark:border-gray-600 hover:border-blue-400"
                )}
              >
                {option.enabled && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-2 h-2 bg-white rounded-full"
                  />
                )}
              </button>
              
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <option.icon 
                    size={20} 
                    className={option.enabled ? "text-blue-600 dark:text-blue-400" : "text-gray-600 dark:text-gray-400"}
                  />
                  <h4 className={cn(
                    "font-medium",
                    option.enabled 
                      ? "text-blue-900 dark:text-blue-100" 
                      : "text-gray-900 dark:text-white"
                  )}>
                    {option.label}
                  </h4>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {option.description}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Accessibility Information */}
      <div className="mt-8 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
        <h4 className="font-medium text-gray-900 dark:text-white mb-2">
          Accessibility Guidelines
        </h4>
        <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
          <li>• Reduced Motion respects user's system preferences</li>
          <li>• High Contrast increases visibility for low vision users</li>
          <li>• Large Size helps users with motor difficulties</li>
          <li>• These settings automatically adapt to user preferences</li>
        </ul>
      </div>

      {/* System Preferences Detection */}
      <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
        <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
          System Preferences
        </h4>
        <div className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
          <div className="flex items-center justify-between">
            <span>Prefers Reduced Motion:</span>
            <span className="font-mono">
              {typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches 
                ? 'Yes' 
                : 'No'
              }
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span>Prefers High Contrast:</span>
            <span className="font-mono">
              {typeof window !== 'undefined' && window.matchMedia('(prefers-contrast: high)').matches 
                ? 'Yes' 
                : 'No'
              }
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CursorAccessibilityPanel;
