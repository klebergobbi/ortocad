import React, { useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Controles 3D Otimizados para Touch
 * Baseado em OrbitControls mas com melhorias para mobile
 */

interface TouchControls3DProps {
  enablePan?: boolean;
  enableZoom?: boolean;
  enableRotate?: boolean;
  minDistance?: number;
  maxDistance?: number;
  target?: [number, number, number];
  enableDamping?: boolean;
  dampingFactor?: number;
  rotateSpeed?: number;
  zoomSpeed?: number;
  panSpeed?: number;
}

interface TouchControls3DRef {
  reset: () => void;
  update: () => void;
}

export const TouchControls3D = forwardRef<TouchControls3DRef, TouchControls3DProps>(({
  enablePan = true,
  enableZoom = true,
  enableRotate = true,
  minDistance = 30,
  maxDistance = 200,
  target = [0, 0, 0],
  enableDamping = true,
  dampingFactor = 0.05,
  rotateSpeed = 1.0,
  zoomSpeed = 1.0,
  panSpeed = 1.0
}, ref) => {
  const { camera, gl } = useThree();
  const controlsRef = useRef<any>(null);
  
  // Estados internos
  const state = useRef({
    isRotating: false,
    isPanning: false,
    isZooming: false,
    rotateStart: new THREE.Vector2(),
    rotateEnd: new THREE.Vector2(),
    rotateDelta: new THREE.Vector2(),
    panStart: new THREE.Vector2(),
    panEnd: new THREE.Vector2(),
    panDelta: new THREE.Vector2(),
    zoomStart: 0,
    zoomEnd: 0,
    spherical: new THREE.Spherical(),
    sphericalDelta: new THREE.Spherical(),
    scale: 1,
    target: new THREE.Vector3(...target),
    lastTouchTime: 0,
    lastTapTime: 0,
    tapCount: 0
  });

  // Configurações iniciais da câmera
  useEffect(() => {
    if (camera) {
      state.current.spherical.setFromVector3(camera.position.clone().sub(state.current.target));
    }
  }, [camera]);

  // Touch event handlers
  const handleTouchStart = (event: TouchEvent) => {
    event.preventDefault();
    
    const touches = event.touches;
    
    if (touches.length === 1) {
      // Single touch - rotation or tap
      const touch = touches[0];
      state.current.rotateStart.set(touch.clientX, touch.clientY);
      state.current.isRotating = enableRotate;
      
      // Detect double tap
      const now = Date.now();
      if (now - state.current.lastTapTime < 300) {
        state.current.tapCount++;
        if (state.current.tapCount === 2) {
          handleDoubleTap();
          state.current.tapCount = 0;
        }
      } else {
        state.current.tapCount = 1;
      }
      state.current.lastTapTime = now;
      
    } else if (touches.length === 2) {
      // Two touches - pan or zoom
      const touch1 = touches[0];
      const touch2 = touches[1];
      
      // Pan
      if (enablePan) {
        const centerX = (touch1.clientX + touch2.clientX) / 2;
        const centerY = (touch1.clientY + touch2.clientY) / 2;
        state.current.panStart.set(centerX, centerY);
        state.current.isPanning = true;
      }
      
      // Zoom
      if (enableZoom) {
        const dx = touch1.clientX - touch2.clientX;
        const dy = touch1.clientY - touch2.clientY;
        state.current.zoomStart = Math.sqrt(dx * dx + dy * dy);
        state.current.isZooming = true;
      }
      
      state.current.isRotating = false;
    }
  };

  const handleTouchMove = (event: TouchEvent) => {
    event.preventDefault();
    
    const touches = event.touches;
    
    if (touches.length === 1 && state.current.isRotating) {
      // Single touch rotation
      const touch = touches[0];
      state.current.rotateEnd.set(touch.clientX, touch.clientY);
      state.current.rotateDelta.subVectors(state.current.rotateEnd, state.current.rotateStart);
      
      const element = gl.domElement;
      
      // Rotate around Y axis (horizontal movement)
      state.current.sphericalDelta.theta -= 2 * Math.PI * state.current.rotateDelta.x / element.clientHeight * rotateSpeed;
      
      // Rotate around X axis (vertical movement)
      state.current.sphericalDelta.phi -= 2 * Math.PI * state.current.rotateDelta.y / element.clientHeight * rotateSpeed;
      
      state.current.rotateStart.copy(state.current.rotateEnd);
      
    } else if (touches.length === 2) {
      const touch1 = touches[0];
      const touch2 = touches[1];
      
      if (state.current.isPanning && enablePan) {
        // Pan with two fingers
        const centerX = (touch1.clientX + touch2.clientX) / 2;
        const centerY = (touch1.clientY + touch2.clientY) / 2;
        state.current.panEnd.set(centerX, centerY);
        state.current.panDelta.subVectors(state.current.panEnd, state.current.panStart);
        
        pan(state.current.panDelta.x, state.current.panDelta.y);
        state.current.panStart.copy(state.current.panEnd);
      }
      
      if (state.current.isZooming && enableZoom) {
        // Pinch zoom
        const dx = touch1.clientX - touch2.clientX;
        const dy = touch1.clientY - touch2.clientY;
        state.current.zoomEnd = Math.sqrt(dx * dx + dy * dy);
        
        const zoomDelta = state.current.zoomEnd - state.current.zoomStart;
        dollyIn(getZoomScale(zoomDelta * zoomSpeed));
        state.current.zoomStart = state.current.zoomEnd;
      }
    }
  };

  const handleTouchEnd = (event: TouchEvent) => {
    event.preventDefault();
    
    state.current.isRotating = false;
    state.current.isPanning = false;
    state.current.isZooming = false;
  };

  // Wheel event for desktop zoom
  const handleWheel = (event: WheelEvent) => {
    if (!enableZoom) return;
    
    event.preventDefault();
    
    if (event.deltaY < 0) {
      dollyOut(getZoomScale(-event.deltaY * zoomSpeed * 0.01));
    } else {
      dollyIn(getZoomScale(event.deltaY * zoomSpeed * 0.01));
    }
  };

  // Helper functions
  const getZoomScale = (delta: number) => {
    return Math.pow(0.95, Math.abs(delta));
  };

  const dollyIn = (dollyScale: number) => {
    state.current.scale *= dollyScale;
  };

  const dollyOut = (dollyScale: number) => {
    state.current.scale /= dollyScale;
  };

  const pan = (deltaX: number, deltaY: number) => {
    const element = gl.domElement;
    const position = camera.position;
    const targetDistance = position.distanceTo(state.current.target);
    
    // Half of the fov is center to top of screen
    const fov = (camera as THREE.PerspectiveCamera).fov * Math.PI / 180;
    const targetHeight = 2 * Math.tan(fov / 2) * targetDistance;
    const targetWidth = targetHeight * (element.clientWidth / element.clientHeight);
    
    // Pan
    const panX = (deltaX / element.clientWidth) * targetWidth * panSpeed;
    const panY = (deltaY / element.clientHeight) * targetHeight * panSpeed;
    
    const panOffset = new THREE.Vector3();
    const cameraMatrix = new THREE.Matrix4().copy(camera.matrix);
    panOffset.setFromMatrixColumn(cameraMatrix, 0); // get X column
    panOffset.multiplyScalar(-panX);
    
    const panOffsetY = new THREE.Vector3();
    panOffsetY.setFromMatrixColumn(cameraMatrix, 1); // get Y column
    panOffsetY.multiplyScalar(panY);
    
    panOffset.add(panOffsetY);
    
    state.current.target.add(panOffset);
    position.add(panOffset);
  };

  const handleDoubleTap = () => {
    // Reset camera on double tap
    reset();
  };

  const reset = () => {
    state.current.target.set(...target);
    state.current.spherical.setFromVector3(new THREE.Vector3(0, 80, 150));
    state.current.sphericalDelta.set(0, 0, 0);
    state.current.scale = 1;
    update();
  };

  const update = () => {
    const position = camera.position;
    
    // Apply scale
    state.current.spherical.radius = Math.max(minDistance, Math.min(maxDistance, state.current.spherical.radius * state.current.scale));
    state.current.scale = 1;
    
    // Apply spherical delta
    state.current.spherical.theta += state.current.sphericalDelta.theta;
    state.current.spherical.phi += state.current.sphericalDelta.phi;
    
    // Restrict phi
    state.current.spherical.phi = Math.max(0.01, Math.min(Math.PI - 0.01, state.current.spherical.phi));
    
    // Apply damping
    if (enableDamping) {
      state.current.sphericalDelta.theta *= (1 - dampingFactor);
      state.current.sphericalDelta.phi *= (1 - dampingFactor);
    } else {
      state.current.sphericalDelta.set(0, 0, 0);
    }
    
    // Update camera position
    position.setFromSpherical(state.current.spherical);
    position.add(state.current.target);
    
    camera.lookAt(state.current.target);
  };

  // Setup event listeners
  useEffect(() => {
    const element = gl.domElement;
    
    element.addEventListener('touchstart', handleTouchStart, { passive: false });
    element.addEventListener('touchmove', handleTouchMove, { passive: false });
    element.addEventListener('touchend', handleTouchEnd, { passive: false });
    element.addEventListener('wheel', handleWheel, { passive: false });
    
    return () => {
      element.removeEventListener('touchstart', handleTouchStart);
      element.removeEventListener('touchmove', handleTouchMove);
      element.removeEventListener('touchend', handleTouchEnd);
      element.removeEventListener('wheel', handleWheel);
    };
  }, [gl.domElement]);

  // Animation loop
  useFrame(() => {
    update();
  });

  // Expose methods via ref
  useImperativeHandle(ref, () => ({
    reset,
    update
  }));

  return null;
});