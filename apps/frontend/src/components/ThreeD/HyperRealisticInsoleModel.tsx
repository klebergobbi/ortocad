import React, { useRef, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import * as THREE from 'three';

interface HyperRealisticInsoleModelProps {
  size?: number;
  foot?: 'left' | 'right';
  shoeType?: 'tenis' | 'sapato-feminino' | 'sapato-masculino' | 'chinelo' | 'tres-quartos';
  materialType?: 'eva' | 'pu' | 'gel' | 'latex' | 'cork' | 'memory' | 'carbon' | 'tpu';
  density?: 'soft' | 'medium' | 'firm';
  thickness?: number;
  customColor?: string;
  showWireframe?: boolean;
  showTexture?: boolean;
}

// Configurações de materiais
const materialConfigs = {
  eva: { color: '#A8B8C8', roughness: 0.7, metalness: 0.1 },
  pu: { color: '#B0C0D0', roughness: 0.6, metalness: 0.2 },
  gel: { color: '#4A7BC8', roughness: 0.3, metalness: 0.4 },
  latex: { color: '#C8B8A8', roughness: 0.8, metalness: 0.0 },
  cork: { color: '#C0A890', roughness: 0.9, metalness: 0.0 },
  memory: { color: '#B8A8B8', roughness: 0.7, metalness: 0.1 },
  carbon: { color: '#303030', roughness: 0.3, metalness: 0.8 },
  tpu: { color: '#3060B0', roughness: 0.4, metalness: 0.5 }
};

// Criar shape REALISTA da palmilha baseado nas imagens
function createInsoleShape(foot: 'left' | 'right', size: number) {
  const shape = new THREE.Shape();

  // Proporções realistas baseadas nas imagens
  const scale = 0.85 + (size - 34) * 0.015;
  const L = 130 * scale;  // Comprimento total
  const W = 52 * scale;   // Largura máxima (dedos) - largo
  const M = 25 * scale;   // Largura na cintura (arco) - estreito
  const H = 35 * scale;   // Largura no calcanhar

  if (foot === 'right') {
    // Começar no topo (centro dos dedos)
    shape.moveTo(0, -L * 0.46);

    // === LADO LATERAL (DIREITO - EXTERNO) ===
    // Dedos lateral - MUITO arredondado e largo
    shape.quadraticCurveTo(W * 0.50, -L * 0.44, W * 0.85, -L * 0.36);
    shape.quadraticCurveTo(W * 1.02, -L * 0.24, W * 1.05, -L * 0.10);

    // Metatarso lateral - transição suave
    shape.quadraticCurveTo(W * 1.03, L * 0.05, W * 0.92, L * 0.15);

    // Transição metatarso→cintura
    shape.quadraticCurveTo(W * 0.70, L * 0.24, M * 1.20, L * 0.35);

    // Cintura→calcanhar lateral
    shape.quadraticCurveTo(H * 1.05, L * 0.42, H * 0.92, L * 0.48);

    // Calcanhar lateral
    shape.quadraticCurveTo(H * 0.65, L * 0.51, 0, L * 0.52);

    // === LADO MEDIAL (ESQUERDO - INTERNO) - Arco pronunciado ===
    // Calcanhar medial
    shape.quadraticCurveTo(-H * 0.65, L * 0.51, -H * 0.92, L * 0.48);

    // Cintura medial - ARCO MUITO PRONUNCIADO
    shape.quadraticCurveTo(-M * 1.05, L * 0.40, -M * 1.00, L * 0.28);

    // Arco subindo
    shape.quadraticCurveTo(-M * 0.95, L * 0.12, -M * 0.90, -L * 0.02);

    // Transição arco→metatarso medial
    shape.quadraticCurveTo(-M * 0.85, -L * 0.18, -W * 0.55, -L * 0.28);

    // Metatarso medial
    shape.quadraticCurveTo(-W * 0.68, -L * 0.34, -W * 0.78, -L * 0.38);

    // Dedos medial - fechamento suave
    shape.quadraticCurveTo(-W * 0.55, -L * 0.42, -W * 0.25, -L * 0.45);
    shape.quadraticCurveTo(-W * 0.12, -L * 0.46, 0, -L * 0.46);

  } else {
    // === PÉ ESQUERDO (espelhado) ===
    shape.moveTo(0, -L * 0.46);

    // LADO LATERAL (ESQUERDO - EXTERNO)
    shape.quadraticCurveTo(-W * 0.50, -L * 0.44, -W * 0.85, -L * 0.36);
    shape.quadraticCurveTo(-W * 1.02, -L * 0.24, -W * 1.05, -L * 0.10);
    shape.quadraticCurveTo(-W * 1.03, L * 0.05, -W * 0.92, L * 0.15);
    shape.quadraticCurveTo(-W * 0.70, L * 0.24, -M * 1.20, L * 0.35);
    shape.quadraticCurveTo(-H * 1.05, L * 0.42, -H * 0.92, L * 0.48);
    shape.quadraticCurveTo(-H * 0.65, L * 0.51, 0, L * 0.52);

    // LADO MEDIAL (DIREITO - INTERNO)
    shape.quadraticCurveTo(H * 0.65, L * 0.51, H * 0.92, L * 0.48);
    shape.quadraticCurveTo(M * 1.05, L * 0.40, M * 1.00, L * 0.28);
    shape.quadraticCurveTo(M * 0.95, L * 0.12, M * 0.90, -L * 0.02);
    shape.quadraticCurveTo(M * 0.85, -L * 0.18, W * 0.55, -L * 0.28);
    shape.quadraticCurveTo(W * 0.68, -L * 0.34, W * 0.78, -L * 0.38);
    shape.quadraticCurveTo(W * 0.55, -L * 0.42, W * 0.25, -L * 0.45);
    shape.quadraticCurveTo(W * 0.12, -L * 0.46, 0, -L * 0.46);
  }

  return shape;
}

// Componente 3D da palmilha
function InsoleGeometry({
  foot,
  size,
  thickness,
  materialType,
  showWireframe,
  customColor
}: {
  foot: 'left' | 'right';
  size: number;
  thickness: number;
  materialType: string;
  showWireframe: boolean;
  customColor?: string;
}) {
  const meshRef = useRef<THREE.Mesh>(null);

  const geometry = useMemo(() => {
    const shape = createInsoleShape(foot, size);

    // ExtrudeGeometry para dar profundidade 3D
    const extrudeSettings = {
      depth: thickness * 0.5,
      bevelEnabled: true,
      bevelThickness: thickness * 0.1,
      bevelSize: thickness * 0.08,
      bevelOffset: 0,
      bevelSegments: 5
    };

    const geom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geom.center();
    geom.rotateX(-Math.PI / 2); // Rotacionar para ficar horizontal

    return geom;
  }, [foot, size, thickness]);

  const config = materialConfigs[materialType as keyof typeof materialConfigs] || materialConfigs.eva;
  const color = customColor || config.color;

  return (
    <mesh ref={meshRef} geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial
        color={color}
        roughness={config.roughness}
        metalness={config.metalness}
        wireframe={showWireframe}
      />
    </mesh>
  );
}

export default function HyperRealisticInsoleModel({
  size = 40,
  foot = 'right',
  materialType = 'eva',
  thickness = 15,
  showWireframe = false,
  customColor
}: HyperRealisticInsoleModelProps) {

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <Canvas
        camera={{ position: [0, 200, 250], fov: 45 }}
        shadows
        gl={{ antialias: true }}
      >
        {/* Iluminação realista */}
        <ambientLight intensity={0.4} />
        <directionalLight
          position={[10, 20, 10]}
          intensity={1}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-far={500}
          shadow-camera-left={-200}
          shadow-camera-right={200}
          shadow-camera-top={200}
          shadow-camera-bottom={-200}
        />
        <pointLight position={[-10, 10, -10]} intensity={0.3} />
        <spotLight
          position={[0, 30, 0]}
          angle={0.5}
          penumbra={1}
          intensity={0.5}
          castShadow
        />

        {/* Palmilha 3D */}
        <InsoleGeometry
          foot={foot}
          size={size}
          thickness={thickness}
          materialType={materialType}
          showWireframe={showWireframe}
          customColor={customColor}
        />

        {/* Plano de sombra */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -thickness * 0.3, 0]} receiveShadow>
          <planeGeometry args={[500, 500]} />
          <shadowMaterial opacity={0.3} />
        </mesh>

        {/* Ambiente e controles */}
        <Environment preset="studio" />
        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={150}
          maxDistance={500}
          maxPolarAngle={Math.PI / 2}
        />
      </Canvas>

      {/* Info overlay */}
      <div style={{
        position: 'absolute',
        bottom: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        background: 'rgba(255,255,255,0.95)',
        padding: '8px 16px',
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
        fontSize: '12px',
        fontWeight: 500,
        display: 'flex',
        gap: '12px',
        alignItems: 'center',
        pointerEvents: 'none'
      }}>
        <span>Tamanho: {size}</span>
        <span>•</span>
        <span>Pé: {foot === 'right' ? 'Direito' : 'Esquerdo'}</span>
        <span>•</span>
        <span>Espessura: {thickness}mm</span>
      </div>
    </div>
  );
}
