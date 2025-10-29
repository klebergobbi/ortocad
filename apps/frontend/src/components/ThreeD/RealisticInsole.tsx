import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, useTexture } from '@react-three/drei';
import * as THREE from 'three';

// Geometria anatômica realista da palmilha
function createRealisticInsoleGeometry() {
  const shape = new THREE.Shape();
  
  // Contorno anatômico real de uma palmilha
  // Região do calcanhar (mais larga e arredondada)
  shape.moveTo(-3.5, -8);
  shape.bezierCurveTo(-3.8, -7.5, -4.0, -6.5, -4.0, -5.5);
  shape.bezierCurveTo(-4.0, -4.5, -3.9, -3.5, -3.8, -2.5);
  
  // Arco medial (curva interna pronunciada)
  shape.bezierCurveTo(-3.7, -1.5, -3.5, -0.5, -3.0, 0.5);
  shape.bezierCurveTo(-2.5, 1.5, -2.0, 2.5, -1.5, 3.5);
  
  // Região metatarsal (alargamento)
  shape.bezierCurveTo(-1.2, 4.5, -1.0, 5.5, -0.8, 6.5);
  shape.bezierCurveTo(-0.6, 7.0, -0.4, 7.5, -0.2, 8.0);
  
  // Dedos (formato anatômico)
  // Dedão
  shape.bezierCurveTo(0, 8.5, 0.3, 8.8, 0.6, 8.9);
  shape.bezierCurveTo(0.8, 9.0, 1.0, 8.95, 1.2, 8.85);
  
  // Segundo dedo
  shape.bezierCurveTo(1.4, 8.75, 1.6, 8.8, 1.8, 8.85);
  shape.bezierCurveTo(2.0, 8.9, 2.2, 8.85, 2.4, 8.75);
  
  // Terceiro dedo
  shape.bezierCurveTo(2.6, 8.65, 2.8, 8.6, 3.0, 8.5);
  
  // Quarto e quinto dedos (menores)
  shape.bezierCurveTo(3.2, 8.3, 3.4, 8.0, 3.6, 7.5);
  shape.bezierCurveTo(3.8, 7.0, 4.0, 6.5, 4.1, 6.0);
  
  // Borda lateral (externa)
  shape.bezierCurveTo(4.2, 5.5, 4.3, 5.0, 4.3, 4.5);
  shape.bezierCurveTo(4.3, 3.5, 4.2, 2.5, 4.1, 1.5);
  shape.bezierCurveTo(4.0, 0.5, 3.9, -0.5, 3.8, -1.5);
  
  // Meio do pé (lateral)
  shape.bezierCurveTo(3.7, -2.5, 3.6, -3.5, 3.5, -4.5);
  shape.bezierCurveTo(3.4, -5.5, 3.2, -6.5, 2.8, -7.3);
  
  // Volta ao calcanhar
  shape.bezierCurveTo(2.4, -7.8, 1.8, -8.0, 1.0, -8.1);
  shape.bezierCurveTo(0.2, -8.2, -0.6, -8.2, -1.4, -8.15);
  shape.bezierCurveTo(-2.2, -8.1, -2.9, -8.05, -3.5, -8);
  
  return shape;
}

// Componente da palmilha com detalhes anatômicos
function AnatomicalInsole({ 
  color = '#2C3E50',
  showZones = true,
  showTexture = true 
}: {
  color?: string;
  showZones?: boolean;
  showTexture?: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  const geometry = useMemo(() => {
    const shape = createRealisticInsoleGeometry();
    
    // Configurações de extrusão com curvas suaves
    const extrudeSettings = {
      depth: 0.8,
      bevelEnabled: true,
      bevelSegments: 8,
      steps: 2,
      bevelSize: 0.15,
      bevelThickness: 0.1,
      curveSegments: 32
    };
    
    const geo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    
    // Aplicar modificações para criar relevos anatômicos
    const positions = geo.attributes.position;
    const vertex = new THREE.Vector3();
    
    for (let i = 0; i < positions.count; i++) {
      vertex.fromBufferAttribute(positions, i);
      
      // Criar arco plantar (elevação na região medial)
      if (vertex.x < -1 && vertex.y > -4 && vertex.y < 2) {
        vertex.z += Math.sin((vertex.y + 4) * 0.3) * 0.5;
      }
      
      // Suporte do calcanhar (cup heel)
      if (vertex.y < -6) {
        const dist = Math.sqrt(vertex.x * vertex.x);
        if (dist > 2.5) {
          vertex.z += (dist - 2.5) * 0.3;
        }
      }
      
      // Apoio metatarsal
      if (vertex.y > 4 && vertex.y < 7) {
        vertex.z += Math.sin((vertex.y - 4) * 0.5) * 0.3;
      }
      
      // Depressão para dedos
      if (vertex.y > 7.5) {
        vertex.z -= 0.2;
      }
      
      positions.setXYZ(i, vertex.x, vertex.y, vertex.z);
    }
    
    geo.computeVertexNormals();
    geo.center();
    
    return geo;
  }, []);
  
  // Animação suave de rotação
  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.z += delta * 0.1;
    }
  });
  
  // Material com aparência realista
  const material = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(color),
      roughness: 0.7,
      metalness: 0.1,
      clearcoat: 0.3,
      clearcoatRoughness: 0.8,
      envMapIntensity: 0.5,
      side: THREE.DoubleSide
    });
  }, [color]);
  
  return (
    <>
      <mesh 
        ref={meshRef} 
        geometry={geometry} 
        material={material}
        castShadow
        receiveShadow
      >
        {showZones && (
          <>
            {/* Zona de suporte do arco */}
            <mesh position={[-1.5, -1, 0.5]}>
              <sphereGeometry args={[1.5, 16, 16]} />
              <meshStandardMaterial 
                color="#3498DB" 
                opacity={0.3} 
                transparent 
              />
            </mesh>
            
            {/* Zona do calcanhar */}
            <mesh position={[0, -6.5, 0.3]}>
              <sphereGeometry args={[2, 16, 16]} />
              <meshStandardMaterial 
                color="#E74C3C" 
                opacity={0.3} 
                transparent 
              />
            </mesh>
            
            {/* Zona metatarsal */}
            <mesh position={[0, 5.5, 0.3]}>
              <boxGeometry args={[6, 2, 0.5]} />
              <meshStandardMaterial 
                color="#2ECC71" 
                opacity={0.3} 
                transparent 
              />
            </mesh>
          </>
        )}
      </mesh>
      
      {/* Detalhes adicionais */}
      {showTexture && (
        <group>
          {/* Textura de superfície antiderrapante */}
          {Array.from({ length: 20 }).map((_, i) => (
            <mesh
              key={i}
              position={[
                (Math.random() - 0.5) * 6,
                (Math.random() - 0.5) * 14,
                0.4
              ]}
            >
              <cylinderGeometry args={[0.05, 0.05, 0.1, 6]} />
              <meshStandardMaterial color={color} roughness={0.9} />
            </mesh>
          ))}
        </group>
      )}
    </>
  );
}

// Componente principal com cena completa
export default function RealisticInsoleViewer() {
  return (
    <div style={{ width: '100%', height: '600px' }}>
      <Canvas
        camera={{ position: [0, 0, 25], fov: 45 }}
        shadows
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
      >
        {/* Iluminação realista */}
        <ambientLight intensity={0.4} />
        <directionalLight
          castShadow
          position={[10, 10, 5]}
          intensity={1}
          shadow-mapSize={[2048, 2048]}
        />
        <pointLight position={[-10, -10, -5]} intensity={0.5} color="#FFA500" />
        <spotLight
          position={[0, 15, 0]}
          angle={0.3}
          penumbra={1}
          intensity={0.8}
          castShadow
        />
        
        {/* Palmilha anatômica */}
        <AnatomicalInsole 
          color="#1a1a2e"
          showZones={true}
          showTexture={true}
        />
        
        {/* Ambiente e sombras */}
        <Environment preset="studio" />
        <ContactShadows
          position={[0, -10, 0]}
          opacity={0.5}
          scale={30}
          blur={1}
          far={10}
        />
        
        {/* Controles de órbita */}
        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          autoRotate={true}
          autoRotateSpeed={0.5}
          maxPolarAngle={Math.PI * 0.8}
          minDistance={10}
          maxDistance={40}
        />
        
        {/* Grid de referência */}
        <gridHelper args={[50, 50, '#444444', '#222222']} position={[0, -10, 0]} />
      </Canvas>
    </div>
  );
}