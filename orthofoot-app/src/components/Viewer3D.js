import React, { useRef, useEffect, useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import FootModel from './FootModel.js';
import { CAMERA_SETTINGS, LIGHTING } from '../utils/geometryUtils.js';

const Viewer3D = ({ model, tool, parameters, onViewChange, onModelReady }) => {
  const controlsRef = useRef();
  const cameraRef = useRef();
  const [isLoading, setIsLoading] = useState(true);

  // Handle view presets
  useEffect(() => {
    if (onViewChange && controlsRef.current && cameraRef.current) {
      onViewChange((viewType) => {
        const camera = cameraRef.current;
        const controls = controlsRef.current;
        
        switch (viewType) {
          case 'top':
            camera.position.set(0, 0, 30);
            controls.target.set(0, 0, 0);
            break;
          case 'side':
            camera.position.set(30, 0, 10);
            controls.target.set(0, 0, 0);
            break;
          case 'front':
            camera.position.set(0, 30, 10);
            controls.target.set(0, 0, 0);
            break;
          case 'isometric':
            camera.position.set(15, 15, 15);
            controls.target.set(0, 0, 0);
            break;
          default:
            camera.position.set(...CAMERA_SETTINGS.position);
            controls.target.set(...CAMERA_SETTINGS.target);
        }
        
        controls.update();
      });
    }
  }, [onViewChange]);

  const handleModelReady = (geometry) => {
    setIsLoading(false);
    if (onModelReady) {
      onModelReady(geometry);
    }
  };

  return (
    <div className="viewer-3d">
      {isLoading && (
        <div className="loading-spinner">
          <div className="spinner"></div>
          <div>Carregando modelo 3D...</div>
        </div>
      )}
      
      <Canvas
        shadows
        gl={{ 
          antialias: true, 
          alpha: true,
          shadowMap: true 
        }}
        onCreated={({ gl }) => {
          gl.shadowMap.enabled = true;
          gl.shadowMap.type = THREE.PCFSoftShadowMap;
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.0;
          gl.outputEncoding = THREE.sRGBEncoding;
        }}
      >
        <color attach="background" args={['#2B4A7C']} />
        
        {/* Camera */}
        <PerspectiveCamera
          ref={cameraRef}
          makeDefault
          fov={CAMERA_SETTINGS.fov}
          near={CAMERA_SETTINGS.near}
          far={CAMERA_SETTINGS.far}
          position={CAMERA_SETTINGS.position}
        />

        {/* Controls */}
        <OrbitControls
          ref={controlsRef}
          target={CAMERA_SETTINGS.target}
          enableDamping={CAMERA_SETTINGS.enableDamping}
          dampingFactor={CAMERA_SETTINGS.dampingFactor}
          enableZoom={CAMERA_SETTINGS.enableZoom}
          enableRotate={CAMERA_SETTINGS.enableRotate}
          enablePan={CAMERA_SETTINGS.enablePan}
          maxPolarAngle={CAMERA_SETTINGS.maxPolarAngle}
          minDistance={CAMERA_SETTINGS.minDistance}
          maxDistance={CAMERA_SETTINGS.maxDistance}
        />

        {/* Lighting */}
        <LightingSetup />

        {/* 3D Model */}
        <Suspense fallback={null}>
          <FootModel
            parameters={parameters}
            selectedTool={tool}
            onModelReady={handleModelReady}
          />
        </Suspense>
      </Canvas>
    </div>
  );
};

// Lighting configuration component
const LightingSetup = () => {
  return (
    <>
      {/* Ambient Light */}
      <ambientLight
        color={LIGHTING.ambient.color}
        intensity={LIGHTING.ambient.intensity}
      />

      {/* Directional Light */}
      <directionalLight
        color={LIGHTING.directional.color}
        intensity={LIGHTING.directional.intensity}
        position={LIGHTING.directional.position}
        castShadow={LIGHTING.directional.castShadow}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.5}
        shadow-camera-far={50}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
      />

      {/* Point Light */}
      <pointLight
        color={LIGHTING.point.color}
        intensity={LIGHTING.point.intensity}
        position={LIGHTING.point.position}
      />

      {/* Additional rim lighting */}
      <directionalLight
        color={0x4ECDC4}
        intensity={0.3}
        position={[-10, 5, 5]}
      />
    </>
  );
};

export default Viewer3D;