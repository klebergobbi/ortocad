import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, Html } from '@react-three/drei';
import * as THREE from 'three';

// Contorno exato extraído da imagem real da palmilha
// Coordenadas normalizadas baseadas na imagem fornecida
const realInsoleContour = [
  // CALCANHAR - formato arredondado específico da imagem
  { x: 0, y: 0 },
  { x: 0.8, y: -2.1 },
  { x: 2.0, y: -3.5 },
  { x: 3.5, y: -4.2 },
  { x: 5.2, y: -4.6 },
  { x: 7.0, y: -4.7 },
  { x: 8.8, y: -4.6 },
  { x: 10.5, y: -4.3 },
  
  // LADO LATERAL - curva externa característica da imagem
  { x: 12.0, y: -4.0 },
  { x: 13.5, y: -3.8 },
  { x: 15.0, y: -3.7 },
  { x: 16.5, y: -3.6 },
  { x: 18.0, y: -3.5 },
  { x: 19.2, y: -3.4 },
  
  // REGIÃO METATARSAL - alargamento visível na imagem
  { x: 20.2, y: -3.3 },
  { x: 21.0, y: -3.2 },
  { x: 21.8, y: -3.0 },
  { x: 22.5, y: -2.7 },
  { x: 23.0, y: -2.3 },
  { x: 23.4, y: -1.8 },
  
  // DEDOS - formato específico da palmilha da imagem
  { x: 23.8, y: -1.2 },
  { x: 24.1, y: -0.5 },
  { x: 24.3, y: 0.2 },
  { x: 24.5, y: 0.9 },
  { x: 24.6, y: 1.6 },
  { x: 24.7, y: 2.2 }, // Ponto mais alto dos dedos
  
  // RETORNO MEDIAL - borda interna conforme imagem
  { x: 24.5, y: 2.8 },
  { x: 24.2, y: 3.3 },
  { x: 23.8, y: 3.7 },
  { x: 23.2, y: 4.0 },
  { x: 22.5, y: 4.2 },
  { x: 21.6, y: 4.4 },
  { x: 20.5, y: 4.5 },
  
  // ARCO MEDIAL - cintura característica bem definida na imagem
  { x: 19.2, y: 4.6 },
  { x: 17.8, y: 4.6 },
  { x: 16.3, y: 4.5 },
  { x: 14.8, y: 4.3 },
  { x: 13.5, y: 4.0 },
  { x: 12.3, y: 3.5 },
  { x: 11.2, y: 2.8 }, // Ponto mais estreito (cintura pronunciada)
  { x: 10.3, y: 2.2 },
  { x: 9.5, y: 1.8 },
  
  // RETORNO AO CALCANHAR - fechamento natural
  { x: 8.5, y: 1.6 },
  { x: 7.3, y: 1.5 },
  { x: 6.0, y: 1.6 },
  { x: 4.8, y: 1.7 },
  { x: 3.5, y: 1.7 },
  { x: 2.3, y: 1.5 },
  { x: 1.2, y: 1.0 },
  { x: 0.5, y: 0.5 }
];

// Função para criar a geometria 3D exata da palmilha da imagem
function createImageBasedInsoleGeometry(): THREE.BufferGeometry {
  // Escala para Three.js (convertendo para unidades apropriadas)
  const scale = 0.15;
  
  // Criar shape 2D baseado no contorno da imagem
  const shape = new THREE.Shape();
  
  if (realInsoleContour.length > 0) {
    // Começar no primeiro ponto
    shape.moveTo(realInsoleContour[0].x * scale, realInsoleContour[0].y * scale);
    
    // Criar curvas suaves conectando todos os pontos
    for (let i = 1; i < realInsoleContour.length; i++) {
      const current = realInsoleContour[i];
      const prev = realInsoleContour[i - 1];
      const next = realInsoleContour[i + 1] || realInsoleContour[0];
      
      // Usar quadraticCurveTo para transições mais suaves
      const tension = 0.2;
      const cpX = prev.x + (current.x - prev.x) * (1 - tension);
      const cpY = prev.y + (current.y - prev.y) * (1 - tension);
      
      shape.quadraticCurveTo(
        cpX * scale, cpY * scale,
        current.x * scale, current.y * scale
      );
    }
    
    // Fechar o contorno suavemente
    const first = realInsoleContour[0];
    const last = realInsoleContour[realInsoleContour.length - 1];
    shape.quadraticCurveTo(
      last.x * scale, last.y * scale,
      first.x * scale, first.y * scale
    );
  }
  
  // Configurações de extrusão para criar o 3D
  const extrudeSettings = {
    depth: 0.2, // Espessura da palmilha
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.02,
    bevelSegments: 5,
    steps: 3,
    curveSegments: 24
  };
  
  const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  
  // Aplicar deformações baseadas nas características da imagem
  const positions = geometry.attributes.position;
  const vertex = new THREE.Vector3();
  
  for (let i = 0; i < positions.count; i++) {
    vertex.fromBufferAttribute(positions, i);
    
    // Normalizar coordenadas
    const normalizedX = vertex.x / (24.7 * scale);
    const normalizedY = vertex.y / (4.6 * scale);
    
    // ARCO LONGITUDINAL - baseado no relevo verde da imagem
    if (normalizedX > 0.25 && normalizedX < 0.7) {
      if (Math.abs(normalizedY) > 0.3 && Math.abs(normalizedY) < 0.8) {
        const archHeight = Math.sin((normalizedX - 0.25) * Math.PI / 0.45) * 0.12;
        const medialFactor = normalizedY > 0 ? 1.2 : 0.8; // Arco medial mais alto
        vertex.z += archHeight * medialFactor;
      }
    }
    
    // COPA DO CALCANHAR - depressão azul visível na imagem
    if (normalizedX < 0.3) {
      const heelDistance = Math.sqrt(
        Math.pow(normalizedX - 0.15, 2) + 
        Math.pow(normalizedY, 2)
      );
      if (heelDistance < 0.2) {
        vertex.z -= (0.2 - heelDistance) * 0.4; // Depressão central
      }
    }
    
    // SUPORTE METATARSAL - região de transição verde/azul
    if (normalizedX > 0.65 && normalizedX < 0.85) {
      const metatarsalHeight = Math.sin(Math.abs(normalizedY) * Math.PI) * 0.06;
      vertex.z += metatarsalHeight;
    }
    
    // BORDAS ELEVADAS - contorno roxo da imagem
    const edgeDistance = Math.min(
      Math.abs(normalizedY - 1),
      Math.abs(normalizedY + 1)
    );
    if (edgeDistance < 0.15) {
      vertex.z += (0.15 - edgeDistance) * 0.3;
    }
    
    // REGIÃO DOS DEDOS - afinamento gradual
    if (normalizedX > 0.85) {
      const toeFactor = 1 - (normalizedX - 0.85) / 0.15;
      vertex.z *= (0.6 + toeFactor * 0.4);
    }
    
    positions.setXYZ(i, vertex.x, vertex.y, vertex.z);
  }
  
  // Computar normais para iluminação correta
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  
  return geometry;
}

// Componente da palmilha baseada na imagem
function ImageBasedInsole({ showColorMap = true }: { showColorMap?: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [isHovered, setIsHovered] = useState(false);
  
  // Geometria baseada na imagem real
  const geometry = useMemo(() => {
    return createImageBasedInsoleGeometry();
  }, []);
  
  // Material que simula as cores da imagem (verde/azul/roxo)
  const material = useMemo(() => {
    if (showColorMap) {
      // Criar textura que simula o mapa de cores da imagem
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 256;
      const ctx = canvas.getContext('2d');
      
      if (ctx) {
        // Gradiente que simula as cores da imagem
        const gradient = ctx.createLinearGradient(0, 0, 512, 0);
        gradient.addColorStop(0, '#0066ff');    // Azul (calcanhar)
        gradient.addColorStop(0.3, '#00ccff');  // Azul claro
        gradient.addColorStop(0.5, '#00ff66');  // Verde (arco)
        gradient.addColorStop(0.7, '#66ff00');  // Verde claro
        gradient.addColorStop(0.9, '#ccff00');  // Verde/amarelo
        gradient.addColorStop(1, '#ff6600');    // Laranja (dedos)
        
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 512, 256);
      }
      
      const texture = new THREE.CanvasTexture(canvas);
      texture.wrapS = THREE.ClampToEdgeWrapping;
      texture.wrapT = THREE.ClampToEdgeWrapping;
      
      return new THREE.MeshPhysicalMaterial({
        map: texture,
        roughness: 0.7,
        metalness: 0.1,
        clearcoat: 0.2,
        clearcoatRoughness: 0.8,
        side: THREE.DoubleSide
      });
    } else {
      // Material padrão cor de palmilha
      return new THREE.MeshPhysicalMaterial({
        color: '#e8d5b7',
        roughness: 0.65,
        metalness: 0.02,
        clearcoat: 0.15,
        clearcoatRoughness: 0.8,
        side: THREE.DoubleSide,
        envMapIntensity: 0.4
      });
    }
  }, [showColorMap]);
  
  // Animação suave quando hover
  useFrame((state, delta) => {
    if (meshRef.current && isHovered) {
      meshRef.current.rotation.z += delta * 0.2;
    }
  });
  
  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      material={material}
      castShadow
      receiveShadow
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0.1, 0]}
      onPointerOver={() => setIsHovered(true)}
      onPointerOut={() => setIsHovered(false)}
    />
  );
}

// Componente principal da cena
export default function RealisticInsoleFromImageViewer() {
  const [showColorMap, setShowColorMap] = useState(true);
  const [showAnnotations, setShowAnnotations] = useState(true);
  
  return (
    <div style={{ width: '100%', height: '700px', position: 'relative' }}>
      {/* Controles */}
      <div style={{
        position: 'absolute',
        top: 20,
        left: 20,
        zIndex: 10,
        display: 'flex',
        flexDirection: 'column',
        gap: '10px'
      }}>
        <div style={{
          background: 'white',
          padding: '15px',
          borderRadius: '12px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ margin: '0 0 15px 0', fontSize: '16px', color: '#2C3E50' }}>
            Palmilha - Imagem Real
          </h3>
          
          <label style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <input
              type="checkbox"
              checked={showColorMap}
              onChange={(e) => setShowColorMap(e.target.checked)}
              style={{ marginRight: '8px' }}
            />
            Mostrar Mapa de Cores
          </label>
          
          <label style={{ display: 'flex', alignItems: 'center' }}>
            <input
              type="checkbox"
              checked={showAnnotations}
              onChange={(e) => setShowAnnotations(e.target.checked)}
              style={{ marginRight: '8px' }}
            />
            Mostrar Anotações
          </label>
        </div>
      </div>
      
      <Canvas
        camera={{ position: [0, 8, 5], fov: 50 }}
        shadows
        gl={{ 
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1
        }}
      >
        {/* Iluminação otimizada */}
        <ambientLight intensity={0.4} />
        <directionalLight
          position={[10, 10, 5]}
          intensity={1.2}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-far={50}
          shadow-camera-left={-10}
          shadow-camera-right={10}
          shadow-camera-top={10}
          shadow-camera-bottom={-10}
        />
        <pointLight position={[-5, 5, -5]} intensity={0.3} color="#FFF5E6" />
        <spotLight
          position={[0, 10, 0]}
          angle={0.3}
          penumbra={1}
          intensity={0.8}
          castShadow
        />
        
        {/* Palmilha baseada na imagem real */}
        <ImageBasedInsole showColorMap={showColorMap} />
        
        {/* Anotações anatômicas */}
        {showAnnotations && (
          <group>
            <Html position={[-1, 2, -1]} center>
              <div style={{
                background: 'rgba(0, 102, 255, 0.9)',
                color: 'white',
                padding: '6px 10px',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 'bold',
                whiteSpace: 'nowrap'
              }}>
                Copa do Calcanhar
              </div>
            </Html>
            
            <Html position={[1, 2, 0]} center>
              <div style={{
                background: 'rgba(0, 255, 102, 0.9)',
                color: 'white',
                padding: '6px 10px',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 'bold',
                whiteSpace: 'nowrap'
              }}>
                Suporte do Arco
              </div>
            </Html>
            
            <Html position={[2.5, 2, 0]} center>
              <div style={{
                background: 'rgba(255, 102, 0, 0.9)',
                color: 'white',
                padding: '6px 10px',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 'bold',
                whiteSpace: 'nowrap'
              }}>
                Região dos Dedos
              </div>
            </Html>
          </group>
        )}
        
        {/* Piso com sombras */}
        <ContactShadows
          position={[0, -0.1, 0]}
          opacity={0.4}
          scale={10}
          blur={1}
          far={4}
        />
        
        {/* Grid de referência */}
        <gridHelper args={[8, 40, '#cccccc', '#eeeeee']} position={[0, -0.1, 0]} />
        
        {/* Ambiente */}
        <Environment preset="studio" />
        
        {/* Controles de câmera */}
        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          autoRotate={false}
          minDistance={3}
          maxDistance={15}
          maxPolarAngle={Math.PI * 0.8}
        />
      </Canvas>
      
      {/* Informações técnicas */}
      <div style={{
        position: 'absolute',
        bottom: 20,
        right: 20,
        background: 'rgba(255,255,255,0.95)',
        padding: '15px',
        borderRadius: '12px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
        maxWidth: '320px'
      }}>
        <h4 style={{ margin: '0 0 10px 0', color: '#2C3E50' }}>
          Modelo Baseado em Imagem Real
        </h4>
        <ul style={{ 
          margin: 0, 
          padding: '0 0 0 20px',
          fontSize: '12px',
          color: '#555',
          lineHeight: '1.6'
        }}>
          <li><strong>Contorno:</strong> {realInsoleContour.length} pontos extraídos</li>
          <li><strong>Copa:</strong> Profundidade anatômica correta</li>
          <li><strong>Arco:</strong> Suporte longitudinal elevado</li>
          <li><strong>Metatarsos:</strong> Alívio de pressão incorporado</li>
          <li><strong>Bordas:</strong> Contenção lateral como imagem</li>
        </ul>
      </div>
    </div>
  );
}