import React, { useRef, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createFootGeometry, createFootMaterial, createSupportBase, COLORS } from '../utils/geometryUtils.js';
import { AnatomyGenerator } from '../utils/anatomyGenerator.js';

const FootModel = ({ parameters, selectedTool, onModelReady }) => {
  const meshRef = useRef();
  const supportRef = useRef();
  const [geometry, setGeometry] = useState(null);
  const [anatomyGen] = useState(new AnatomyGenerator());

  // Update geometry when parameters change
  useEffect(() => {
    if (parameters) {
      anatomyGen.updateDimensions(parameters);
      
      let newGeometry;
      if (parameters.corrections) {
        // Generate custom insole with corrections
        newGeometry = anatomyGen.generateCustomInsole({}, {
          archSupport: parameters.corrections.medialArchSupport,
          metatarsalPadding: parameters.corrections.metatarsalSupport,
          heelCushioning: parameters.corrections.heelCup
        });
      } else {
        // Generate basic foot geometry
        newGeometry = createFootGeometry();
      }
      
      setGeometry(newGeometry);
      
      if (onModelReady) {
        onModelReady(newGeometry);
      }
    }
  }, [parameters, anatomyGen, onModelReady]);

  // Auto-rotation for rotate tool
  useFrame((state) => {
    if (selectedTool === 'rotate' && meshRef.current) {
      meshRef.current.rotation.z += 0.005;
    }
  });

  // Handle tool interactions
  const handleClick = (event) => {
    event.stopPropagation();
    
    switch (selectedTool) {
      case 'measure':
        // Implement measurement tool
        console.log('Measurement point:', event.point);
        break;
      case 'edit':
        // Implement edit tool
        console.log('Edit point:', event.point);
        break;
      default:
        break;
    }
  };

  const handlePointerOver = () => {
    document.body.style.cursor = selectedTool === 'edit' ? 'crosshair' : 'pointer';
  };

  const handlePointerOut = () => {
    document.body.style.cursor = 'default';
  };

  if (!geometry) {
    return null;
  }

  return (
    <group>
      {/* Support Base */}
      <mesh 
        ref={supportRef}
        position={[0, 0, -0.5]}
        receiveShadow
      >
        <boxGeometry args={[30, 12, 1]} />
        <meshPhongMaterial
          color={COLORS.supportBase}
          transparent
          opacity={0.7}
        />
      </mesh>

      {/* Foot Model */}
      <mesh
        ref={meshRef}
        geometry={geometry}
        material={createFootMaterial()}
        castShadow
        receiveShadow
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      />

      {/* Coordinate Axes */}
      <axesHelper args={[5]} position={[-12, -5, 0]} />
      
      {/* Additional anatomical features */}
      <AnatomicalFeatures parameters={parameters} />
    </group>
  );
};

// Component for additional anatomical features
const AnatomicalFeatures = ({ parameters }) => {
  if (!parameters?.corrections) return null;

  const features = [];
  
  // Add arch support visualization
  if (parameters.corrections.medialArchSupport > 0.5) {
    features.push(
      <mesh key="arch-support" position={[12, -2, 1]}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshPhongMaterial
          color="#FF6B6B"
          transparent
          opacity={0.6}
        />
      </mesh>
    );
  }

  // Add metatarsal pad visualization
  if (parameters.corrections.metatarsalSupport > 0.3) {
    features.push(
      <mesh key="metatarsal-pad" position={[18, 0, 0.5]}>
        <cylinderGeometry args={[2, 2, 0.5, 8]} />
        <meshPhongMaterial
          color="#4ECDC4"
          transparent
          opacity={0.5}
        />
      </mesh>
    );
  }

  return <group>{features}</group>;
};

export default FootModel;