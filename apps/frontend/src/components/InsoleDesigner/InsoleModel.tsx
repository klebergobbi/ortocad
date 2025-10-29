import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { InsoleParameters, ReferencePoint } from './types';
import { FlyFeetInsoleGeometry, FlyFeetInsoleParams } from './FlyFeetInsoleGeometry';

interface InsoleModelProps {
  parameters: InsoleParameters;
  showReferencePoints: boolean;
}

const InsoleModel: React.FC<InsoleModelProps> = ({ parameters, showReferencePoints }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);

  // Generate reference points
  const referencePoints: ReferencePoint[] = useMemo(() => {
    const { totalLength, insideWidth, outsideWidth, instepOffset, outstepOffset } = parameters;

    return [
      { id: 'P1', position: [0, totalLength / 2, 0], label: 'P1' },
      { id: 'P2', position: [0, -totalLength / 2, 0], label: 'P2' },
      { id: 'P3', position: [-insideWidth, instepOffset, 0], label: 'P3' },
      { id: 'P4', position: [outsideWidth, instepOffset, 0], label: 'P4' },
      { id: 'P5', position: [-35, outstepOffset, 0], label: 'P5' },
      { id: 'P6', position: [35, outstepOffset, 0], label: 'P6' },
    ];
  }, [parameters]);

  // Create advanced insole geometry and material using FlyFeet system
  const { geometry, material } = useMemo(() => {
    const flyFeetParams: FlyFeetInsoleParams = {
      length: parameters.totalLength,
      width: Math.max(parameters.insideWidth, parameters.outsideWidth) * 2,
      archHeight: parameters.adjustableArchSupport ? 15 : 8,
      thickness: 5,
      archPosition: 0.4
    };

    const insoleGeometry = new FlyFeetInsoleGeometry(flyFeetParams);
    const geo = insoleGeometry.getGeometry();
    const mat = insoleGeometry.createMaterial();

    return { geometry: geo, material: mat };
  }, [parameters]);

  // Subtle rotation only - no floating
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.2) * 0.02;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Main advanced insole mesh */}
      <mesh
        ref={meshRef}
        geometry={geometry}
        material={material}
        castShadow
        receiveShadow
        rotation={[-Math.PI / 2, 0, 0]}
      />

      {/* Enhanced outline with premium blue color */}
      <lineSegments rotation={[-Math.PI / 2, 0, 0]}>
        <edgesGeometry args={[geometry, 15]} />
        <lineBasicMaterial color={0x0066cc} linewidth={2} />
      </lineSegments>

      {/* Reference points with enhanced styling */}
      {showReferencePoints &&
        referencePoints.map((point) => (
          <group key={point.id} position={point.position}>
            <mesh>
              <sphereGeometry args={[3, 16, 16]} />
              <meshPhysicalMaterial
                color={0x40e0d0}
                roughness={0.3}
                metalness={0.1}
                clearcoat={0.5}
                emissive={0x001a1a}
              />
            </mesh>
            <sprite position={[0, 15, 0]} scale={[20, 10, 1]}>
              <spriteMaterial
                color={0xffffff}
                transparent
                opacity={0.9}
              />
            </sprite>
          </group>
        ))}

      {/* Enhanced datum line */}
      {showReferencePoints && (
        <line>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={2}
              array={new Float32Array([
                0, parameters.totalLength / 2, 0,
                0, -parameters.totalLength / 2, 0,
              ])}
              itemSize={3}
            />
          </bufferGeometry>
          <lineBasicMaterial color={0xff4444} linewidth={3} />
        </line>
      )}

      {/* Enhanced measurement lines */}
      {showReferencePoints && (
        <>
          {/* Width measurement */}
          <line>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                count={2}
                array={new Float32Array([
                  -parameters.insideWidth, parameters.instepOffset, 0,
                  parameters.outsideWidth, parameters.instepOffset, 0,
                ])}
                itemSize={3}
              />
            </bufferGeometry>
            <lineDashedMaterial
              color={0x4488ff}
              linewidth={2}
              scale={1}
              dashSize={4}
              gapSize={2}
            />
          </line>
        </>
      )}

    </group>
  );
};

export default InsoleModel;