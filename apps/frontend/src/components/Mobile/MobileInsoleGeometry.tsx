import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useInsoleTexture, useInsoleNormalMap } from '../ThreeD/InsoleTexture';

/**
 * Geometria da Palmilha Otimizada para Mobile
 */

interface MobileInsoleGeometryProps {
  size: number;
  archHeight: number;
  thickness: number;
  metatarsalSupport: number;
  heelDepth: number;
  archCurvature: number;
  showTexture: boolean;
  materialColor: string;
}

// Função para criar o contorno anatômico simplificado
function createSimpleFootOutline(length: number, width: number): THREE.Shape {
  const shape = new THREE.Shape();
  const halfLength = length / 2;
  const halfWidth = width / 2;
  
  // Contorno simplificado mas anatomicamente correto
  shape.moveTo(0, -halfLength);
  
  // Calcanhar
  shape.bezierCurveTo(-halfWidth * 0.6, -halfLength + 15, -halfWidth * 0.8, -halfLength + 40, -halfWidth * 0.85, -halfLength + 60);
  
  // Lateral
  shape.bezierCurveTo(-halfWidth * 0.9, -halfLength + 100, -halfWidth * 0.85, 0, -halfWidth * 0.95, halfLength * 0.4);
  
  // Dedos lateral
  shape.bezierCurveTo(-halfWidth, halfLength * 0.6, -halfWidth * 0.8, halfLength * 0.85, -halfWidth * 0.4, halfLength * 0.93);
  
  // Dedos centro
  shape.bezierCurveTo(-halfWidth * 0.2, halfLength * 0.96, halfWidth * 0.2, halfLength * 0.98, halfWidth * 0.4, halfLength * 0.96);
  
  // Dedão
  shape.bezierCurveTo(halfWidth * 0.6, halfLength * 0.92, halfWidth * 0.75, halfLength * 0.75, halfWidth * 0.8, halfLength * 0.5);
  
  // Arco medial
  shape.bezierCurveTo(halfWidth * 0.65, halfLength * 0.2, halfWidth * 0.55, 0, halfWidth * 0.6, -halfLength + 80);
  
  // Volta ao calcanhar
  shape.bezierCurveTo(halfWidth * 0.65, -halfLength + 40, halfWidth * 0.4, -halfLength + 15, 0, -halfLength);
  
  return shape;
}

export const MobileInsoleGeometry: React.FC<MobileInsoleGeometryProps> = ({
  size,
  archHeight,
  thickness,
  metatarsalSupport,
  heelDepth,
  archCurvature,
  showTexture,
  materialColor
}) => {
  // Calcular dimensões
  const length = 200 + (size - 37) * 10;
  const width = 85 + (size - 37) * 2.5;
  
  // Texturas
  const diffuseTexture = useInsoleTexture(materialColor, 0.7);
  const normalTexture = useInsoleNormalMap();

  const geometry = useMemo(() => {
    // Criar contorno
    const footShape = createSimpleFootOutline(length, width);
    
    // Configurações de extrusão
    const extrudeSettings = {
      steps: 1,
      depth: thickness,
      bevelEnabled: true,
      bevelThickness: 0.5,
      bevelSize: 1,
      bevelSegments: 4
    };
    
    // Criar geometria base
    const geo = new THREE.ExtrudeGeometry(footShape, extrudeSettings);
    
    // Aplicar modificações anatômicas (versão simplificada para mobile)
    const positions = geo.attributes.position.array as Float32Array;
    
    for (let i = 0; i < positions.length; i += 3) {
      const x = positions[i];
      const y = positions[i + 1];
      let z = positions[i + 2];
      
      const normalizedX = x / (width / 2);
      const normalizedY = y / (length / 2);
      
      // Aplicar apenas na superfície superior
      if (z > thickness * 0.5) {
        
        // Depressões dos dedos (simplificada)
        if (normalizedY > 0.7) {
          const toeDepth = 1.5 * (1 - Math.abs(normalizedY - 0.85) / 0.15);
          z -= toeDepth * (1 - Math.abs(normalizedX) / 0.8);
        }
        
        // Arco longitudinal
        if (normalizedY > -0.3 && normalizedY < 0.4) {
          const archProgress = (normalizedY + 0.3) / 0.7;
          const archFactor = Math.sin(archProgress * Math.PI) * (archCurvature / 100);
          
          if (normalizedX > 0.2) {
            const medialFactor = (normalizedX - 0.2) / 0.5;
            z += archHeight * archFactor * medialFactor;
          }
          
          // Concavidade central
          if (Math.abs(normalizedX) < 0.3) {
            z -= 2 * archFactor * (1 - Math.abs(normalizedX) / 0.3);
          }
        }
        
        // Suporte metatarsal
        if (normalizedY > 0.4 && normalizedY < 0.65) {
          const metFactor = 1 - Math.abs(normalizedY - 0.525) / 0.125;
          const metWidth = 1 - Math.abs(normalizedX) / 0.8;
          z += metatarsalSupport * metFactor * metWidth;
        }
        
        // Cava do calcanhar
        if (normalizedY < -0.6) {
          const heelFactor = 1 - (normalizedY + 0.6) / -0.4;
          const heelRadius = 1 - Math.abs(normalizedX) / 0.6;
          z -= heelDepth * heelFactor * heelRadius;
        }
      }
      
      positions[i + 2] = z;
    }
    
    geo.computeVertexNormals();
    return geo;
  }, [size, archHeight, thickness, metatarsalSupport, heelDepth, archCurvature, length, width]);

  return (
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial 
        color={materialColor}
        roughness={0.7}
        metalness={0}
        map={showTexture ? diffuseTexture : undefined}
        normalMap={showTexture ? normalTexture : undefined}
        normalScale={[0.3, 0.3]}
      />
    </mesh>
  );
};