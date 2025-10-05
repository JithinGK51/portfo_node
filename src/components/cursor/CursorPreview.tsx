'use client';

import React, { useRef, useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import { CursorConfig } from '@/types';
import { hexToRgb } from '@/lib/utils';
import * as THREE from 'three';
import './cursor-styles.css';

interface CursorPreviewProps {
  config: CursorConfig;
  theme: 'light' | 'dark';
  isPreviewMode: boolean;
}

const Cursor3D: React.FC<{ config: CursorConfig; theme: 'light' | 'dark' }> = ({ config, theme }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      const x = (event.clientX / window.innerWidth) * 2 - 1;
      const y = -(event.clientY / window.innerHeight) * 2 + 1;
      setMousePosition({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useFrame((state) => {
    if (meshRef.current) {
      const time = state.clock.getElapsedTime();
      const speed = config.settings.speed;
      
      // Animate based on cursor type
      switch (config.type) {
        case 'circle':
          meshRef.current.rotation.z = time * speed;
          break;
        case 'glow':
          meshRef.current.scale.setScalar(1 + Math.sin(time * speed * 2) * 0.1);
          break;
        case '3d':
          meshRef.current.rotation.x = time * speed * 0.5;
          meshRef.current.rotation.y = time * speed;
          break;
        case 'trail':
          // Trail effect would be handled by multiple meshes
          break;
      }
    }
  });

  const color = theme === 'dark' ? config.settings.color.dark : config.settings.color.light;
  const rgb = hexToRgb(color);

  const renderCursor = () => {
    const size = config.settings.size / 10; // Scale down for 3D scene
    
    switch (config.type) {
      case 'circle':
        return (
          <mesh ref={meshRef} position={[mousePosition.x * 2, mousePosition.y * 2, 0]}>
            <circleGeometry args={[size, 32]} />
            <meshBasicMaterial color={color} transparent opacity={0.8} />
          </mesh>
        );
      
      case 'glow':
        return (
          <group ref={meshRef} position={[mousePosition.x * 2, mousePosition.y * 2, 0]}>
            <mesh>
              <circleGeometry args={[size * 1.5, 32]} />
              <meshBasicMaterial 
                color={color} 
                transparent 
                opacity={0.3}
              />
            </mesh>
            <mesh>
              <circleGeometry args={[size, 32]} />
              <meshBasicMaterial color={color} transparent opacity={0.8} />
            </mesh>
          </group>
        );
      
      case '3d':
        return (
          <mesh ref={meshRef} position={[mousePosition.x * 2, mousePosition.y * 2, 0]}>
            <sphereGeometry args={[size, 16, 16]} />
            <meshBasicMaterial color={color} transparent opacity={0.8} />
          </mesh>
        );
      
      case 'trail':
        return (
          <group position={[mousePosition.x * 2, mousePosition.y * 2, 0]}>
            {Array.from({ length: config.settings.trail?.length || 5 }, (_, i) => (
              <mesh key={i} position={[0, 0, -i * 0.1]}>
                <circleGeometry args={[size * (1 - i * 0.1), 16]} />
                <meshBasicMaterial 
                  color={color} 
                  transparent 
                  opacity={0.8 * (1 - i * (config.settings.trail?.fade || 0.1))}
                />
              </mesh>
            ))}
          </group>
        );
      
      case 'custom':
        if (config.settings.custom?.svg) {
          // For SVG, we'll render a simple representation
          return (
            <mesh ref={meshRef} position={[mousePosition.x * 2, mousePosition.y * 2, 0]}>
              <planeGeometry args={[size * 2, size * 2]} />
              <meshBasicMaterial color={color} transparent opacity={0.8} />
            </mesh>
          );
        }
        return null;
      
      default:
        return null;
    }
  };

  return <>{renderCursor()}</>;
};

const CursorPreview: React.FC<CursorPreviewProps> = ({ config, theme, isPreviewMode }) => {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  if (!isLoaded) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-100 dark:bg-gray-800">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="cursor-preview-container">
      {/* 2D Preview Overlay */}
      <div className="absolute inset-0 pointer-events-none">
        <div 
          className="cursor-preview-background"
          style={{
            backgroundColor: isPreviewMode 
              ? (theme === 'dark' ? '#1f2937' : '#f9fafb')
              : 'transparent'
          }}
        />
        
        {/* 2D Cursor Preview */}
        <div className="cursor-preview-content">
          <div className="relative">
            {/* Background circle for visibility */}
            <div 
              className="cursor-preview-visibility-bg"
              style={{
                width: config.settings.size * 2,
                height: config.settings.size * 2,
                backgroundColor: theme === 'dark' ? '#ffffff' : '#000000'
              }}
            />
            
            {/* Cursor representation */}
            <div
              className={cn(
                "cursor-preview-main",
                config.type === 'circle' && "cursor-spin",
                config.type === 'glow' && "cursor-pulse",
                config.type === '3d' && "cursor-preview-3d"
              )}
              style={{
                width: config.settings.size,
                height: config.settings.size,
                backgroundColor: config.type !== '3d' ? (theme === 'dark' ? config.settings.color.dark : config.settings.color.light) : undefined,
                boxShadow: config.type === 'glow' 
                  ? `0 0 ${config.settings.glow?.blur || 10}px ${theme === 'dark' ? config.settings.color.dark : config.settings.color.light}`
                  : 'none'
              }}
            />
            
            {/* Trail effect */}
            {config.type === 'trail' && config.settings.trail && (
              <div className="cursor-preview-trail">
                {Array.from({ length: config.settings.trail.length }, (_, i) => (
                  <div
                    key={i}
                    className="cursor-preview-trail-item"
                    style={{
                      width: config.settings.size * (1 - i * 0.1),
                      height: config.settings.size * (1 - i * 0.1),
                      backgroundColor: theme === 'dark' ? config.settings.color.dark : config.settings.color.light,
                      transform: `translate(-50%, -50%) translate(${i * 2}px, ${i * 2}px)`,
                      opacity: 0.8 * (1 - i * config.settings.trail.fade),
                      '--trail-color': theme === 'dark' ? config.settings.color.dark : config.settings.color.light,
                      '--trail-opacity': 0.8 * (1 - i * config.settings.trail.fade)
                    } as React.CSSProperties}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3D Canvas */}
      <Canvas
        camera={{ position: [0, 0, 5], fov: 75 }}
        style={{ background: 'transparent' }}
      >
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} />
        
        <Cursor3D config={config} theme={theme} />
        
        <OrbitControls enableZoom={false} enablePan={false} />
        
        {/* Instructions */}
        <Text
          position={[0, -3, 0]}
          fontSize={0.5}
          color={theme === 'dark' ? '#ffffff' : '#000000'}
          anchorX="center"
          anchorY="middle"
        >
          Move your mouse to see the cursor in action
        </Text>
      </Canvas>

    </div>
  );
};

export default CursorPreview;
