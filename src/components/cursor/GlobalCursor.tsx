'use client';

import React, { useEffect, useState, useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { CursorConfig } from '@/types';
import { apiClient } from '@/lib/api';
import { cn, isReducedMotion } from '@/lib/utils';
import './cursor-styles.css';

interface GlobalCursorProps {
  config?: CursorConfig;
  className?: string;
}

const GlobalCursor: React.FC<GlobalCursorProps> = ({ config, className }) => {
  const [cursorConfig, setCursorConfig] = useState<CursorConfig | null>(config || null);
  const [isVisible, setIsVisible] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [trail, setTrail] = useState<Array<{ x: number; y: number; opacity: number }>>([]);
  
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 500, damping: 100 });
  const springY = useSpring(mouseY, { stiffness: 500, damping: 100 });
  
  const trailRef = useRef<number[]>([]);
  const lastUpdateRef = useRef(0);

  useEffect(() => {
    // Load default cursor config if not provided
    if (!config) {
      loadDefaultCursor();
    }

    // Listen for theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    setTheme(mediaQuery.matches ? 'dark' : 'light');
    
    const handleThemeChange = (e: MediaQueryListEvent) => {
      setTheme(e.matches ? 'dark' : 'light');
    };
    
    mediaQuery.addEventListener('change', handleThemeChange);
    return () => mediaQuery.removeEventListener('change', handleThemeChange);
  }, [config]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setIsVisible(true);

      // Handle trail effect
      if (cursorConfig?.type === 'trail' && cursorConfig.settings.trail) {
        const now = Date.now();
        if (now - lastUpdateRef.current > 16) { // 60fps
          const newTrail = [
            { x: e.clientX, y: e.clientY, opacity: 1 },
            ...trail.slice(0, cursorConfig.settings.trail.length - 1)
          ].map((point, index) => ({
            ...point,
            opacity: Math.max(0, 1 - (index * (cursorConfig.settings.trail?.fade || 0.1)))
          }));
          
          setTrail(newTrail);
          lastUpdateRef.current = now;
        }
      }
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
    };

    const handleMouseEnter = () => {
      setIsVisible(true);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
    };
  }, [mouseX, mouseY, cursorConfig, trail]);

  const loadDefaultCursor = async () => {
    try {
      const response = await apiClient.getDefaultCursor();
      setCursorConfig(response.cursor);
    } catch (error) {
      console.error('Failed to load default cursor:', error);
      // Fallback to basic cursor
      setCursorConfig({
        _id: 'default',
        name: 'Default',
        type: 'circle',
        settings: {
          size: 20,
          color: { light: '#000000', dark: '#ffffff' },
          speed: 1
        },
        accessibility: {
          reducedMotion: false,
          highContrast: false,
          largeSize: false
        },
        isDefault: true,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    }
  };

  if (!cursorConfig || !isVisible) return null;

  // Check for reduced motion preference
  const shouldReduceMotion = isReducedMotion() || cursorConfig.accessibility.reducedMotion;
  
  // Get current color based on theme
  const currentColor = theme === 'dark' ? cursorConfig.settings.color.dark : cursorConfig.settings.color.light;
  
  // Adjust size based on accessibility settings
  let size = cursorConfig.settings.size;
  if (cursorConfig.accessibility.largeSize) {
    size *= 1.5;
  }

  const renderCursor = () => {
    const baseStyle = {
      width: size,
      height: size,
      backgroundColor: currentColor,
      border: cursorConfig.accessibility.highContrast ? `2px solid ${theme === 'dark' ? '#ffffff' : '#000000'}` : 'none'
    };

    switch (cursorConfig.type) {
      case 'circle':
        return (
          <motion.div
            className="global-cursor-circle"
            style={baseStyle}
            animate={shouldReduceMotion ? {} : { rotate: 360 }}
            transition={{ duration: 2 / cursorConfig.settings.speed, repeat: Infinity, ease: "linear" }}
          />
        );

      case 'glow':
        return (
          <motion.div
            className="global-cursor-glow"
            style={baseStyle}
            animate={shouldReduceMotion ? {} : { scale: [1, 1.1, 1] }}
            transition={{ duration: 1 / cursorConfig.settings.speed, repeat: Infinity, ease: "easeInOut" }}
          >
            <div
              className="global-cursor-glow-effect"
              style={{
                backgroundColor: currentColor,
                filter: `blur(${cursorConfig.settings.glow?.blur || 10}px)`,
                opacity: (cursorConfig.settings.glow?.intensity || 0.5) * 0.5
              }}
            />
          </motion.div>
        );

      case '3d':
        return (
          <motion.div
            className="global-cursor-3d"
            style={{
              ...baseStyle,
              '--cursor-color': currentColor,
              '--cursor-secondary': `${currentColor}dd`,
              '--glow-color': currentColor,
              '--glow-size': '20px'
            }}
            animate={shouldReduceMotion ? {} : { 
              rotateX: [0, 360],
              rotateY: [0, 180, 360]
            }}
            transition={{ duration: 3 / cursorConfig.settings.speed, repeat: Infinity, ease: "linear" }}
          />
        );

      case 'trail':
        return (
          <div className="global-cursor-trail">
            {/* Trail elements */}
            {trail.map((point, index) => (
              <motion.div
                key={index}
                className="global-cursor-trail-item"
                style={{
                  width: size * (1 - index * 0.1),
                  height: size * (1 - index * 0.1),
                  backgroundColor: currentColor,
                  left: point.x - (size * (1 - index * 0.1)) / 2,
                  top: point.y - (size * (1 - index * 0.1)) / 2,
                  opacity: point.opacity,
                  '--trail-color': currentColor,
                  '--trail-opacity': point.opacity
                } as React.CSSProperties}
              />
            ))}
            
            {/* Main cursor */}
            <motion.div
              className="global-cursor-circle"
              style={baseStyle}
            />
          </div>
        );

      case 'custom':
        if (cursorConfig.settings.custom?.svg) {
          return (
            <div
              className="global-cursor-custom"
              style={{ width: size, height: size }}
              dangerouslySetInnerHTML={{ __html: cursorConfig.settings.custom.svg }}
            />
          );
        }
        return (
          <motion.div
            className="global-cursor-circle"
            style={baseStyle}
            animate={shouldReduceMotion ? {} : { rotate: 360 }}
            transition={{ duration: 2 / cursorConfig.settings.speed, repeat: Infinity, ease: "linear" }}
          />
        );

      default:
        return (
          <motion.div
            className="global-cursor-circle"
            style={baseStyle}
          />
        );
    }
  };

  return (
    <motion.div
      className={cn(
        "global-cursor-container",
        className
      )}
      style={{
        x: springX,
        y: springY,
        transform: 'translate(-50%, -50%)'
      }}
    >
      {renderCursor()}
    </motion.div>
  );
};

export default GlobalCursor;
