import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FlyFeetInsoleGeometry, FlyFeetInsoleParams } from './FlyFeetInsoleGeometry';

interface FlyFeetInsoleModelProps {
  length?: number;
  width?: number;
  showGrid?: boolean;
  animate?: boolean;
}

const FlyFeetInsoleModel: React.FC<FlyFeetInsoleModelProps> = ({
  length = 280,
  width = 95,
  showGrid = true,
  animate = true
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  
  // Create insole geometry and material
  const { geometry, material } = useMemo(() => {
    const params: FlyFeetInsoleParams = {
      length,
      width,
      archHeight: 12,
      thickness: 5,
      archPosition: 0.4
    };
    
    const insoleGeometry = new FlyFeetInsoleGeometry(params);
    const geo = insoleGeometry.getGeometry();
    const mat = insoleGeometry.createMaterial();
    
    return { geometry: geo, material: mat };
  }, [length, width]);
  
  // Subtle animation
  useFrame((state) => {
    if (animate && groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.3) * 2;
    }
  });
  
  return (
    <group ref={groupRef}>
      {/* Main insole mesh */}
      <mesh
        ref={meshRef}
        geometry={geometry}
        material={material}
        castShadow
        receiveShadow
        rotation={[-Math.PI / 2, 0, 0]}
      />
      
      {/* Edge highlight */}
      <lineSegments rotation={[-Math.PI / 2, 0, 0]}>
        <edgesGeometry args={[geometry, 15]} />
        <lineBasicMaterial color={0x0066cc} linewidth={2} />
      </lineSegments>
      
      {/* Ground grid */}
      {showGrid && (
        <gridHelper
          args={[400, 40, 0x888888, 0xcccccc]}
          position={[0, -10, 0]}
        />
      )}
      
      {/* Ambient particles for premium feel */}
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={50}
            array={new Float32Array(
              Array.from({ length: 150 }, () => 
                (Math.random() - 0.5) * 200
              )
            )}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={2}
          color={0x40e0d0}
          transparent
          opacity={0.6}
          sizeAttenuation
        />
      </points>
    </group>
  );
};

export default FlyFeetInsoleModel;