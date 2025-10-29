import { useRef, useMemo } from 'react';
import * as THREE from 'three';
import { OrthopedicGeometryFactory } from './OrthopedicGeometries';

interface ImportedFile {
  id: string;
  name: string;
  type: 'baropodometry' | 'scan3d' | 'plantigraphy';
  visible: boolean;
  opacity: number;
  scale: number;
  offsetX: number;
  offsetY: number;
  data?: string | ArrayBuffer;
}

interface ProfessionalInsoleModelProps {
  placedElements?: any[];
  importedFiles?: ImportedFile[];
  size?: number;
  width?: number;
  height?: number;
  foot?: 'left' | 'right';
  shoeType?: 'tenis' | 'chinelo' | 'sapato-feminino' | 'sapato-masculino' | 'tres-quartos';
  useCustomMeasurement?: boolean;
  showGrid?: boolean;
  showMeasurements?: boolean;
  wireframe?: boolean;
}

// Contorno anatômico REAL de palmilha baseado em pegada humana
// Formato com cintura pronunciada, calcanhar arredondado e curvas naturais
const anatomicalFootContour = [
  // CALCANHAR - perfeitamente arredondado como pé real
  {x: 0, y: 0, region: 'heel'},
  {x: 0.3, y: -2.2, region: 'heel'},
  {x: 1.2, y: -3.2, region: 'heel'},
  {x: 2.2, y: -3.8, region: 'heel'},
  {x: 3.4, y: -4.2, region: 'heel'},
  {x: 4.8, y: -4.4, region: 'heel'},
  {x: 6.2, y: -4.3, region: 'heel'},
  {x: 7.5, y: -4.0, region: 'heel'},
  
  // LADO LATERAL - curva externa suave mais realista
  {x: 8.8, y: -3.7, region: 'lateral_arch'},
  {x: 10.0, y: -3.5, region: 'lateral_arch'},
  {x: 11.5, y: -3.3, region: 'lateral_arch'},
  {x: 13.0, y: -3.2, region: 'lateral_arch'},
  {x: 14.5, y: -3.1, region: 'lateral_arch'},
  {x: 16.0, y: -3.0, region: 'lateral_arch'},
  
  // ANTEPÉ - alargamento natural para metatarsos
  {x: 17.5, y: -3.0, region: 'metatarsal'},
  {x: 18.8, y: -3.2, region: 'metatarsal'},
  {x: 20.0, y: -3.5, region: 'metatarsal'},
  {x: 21.0, y: -3.8, region: 'metatarsal'},
  {x: 21.8, y: -3.9, region: 'metatarsal'},
  
  // DEDOS - formato anatômico real com dedos diferenciados
  // Dedo mínimo
  {x: 22.5, y: -3.6, region: 'toes'},
  {x: 23.0, y: -3.2, region: 'toes'},
  {x: 23.4, y: -2.7, region: 'toes'},
  // Quarto dedo
  {x: 23.8, y: -2.0, region: 'toes'},
  {x: 24.2, y: -1.2, region: 'toes'},
  // Terceiro dedo
  {x: 24.7, y: -0.3, region: 'toes'},
  {x: 25.2, y: 0.5, region: 'toes'},
  // Segundo dedo (mais longo)
  {x: 25.8, y: 1.2, region: 'toes'},
  {x: 26.5, y: 1.8, region: 'toes'},
  {x: 27.0, y: 2.0, region: 'toes'}, // Ponta do segundo dedo
  // Hálux (dedão)
  {x: 26.8, y: 2.5, region: 'toes'},
  {x: 26.3, y: 3.0, region: 'toes'},
  {x: 25.5, y: 3.5, region: 'toes'},
  {x: 24.5, y: 3.8, region: 'toes'},
  
  // RETORNO LADO MEDIAL - borda interna com curvatura característica
  {x: 23.2, y: 4.0, region: 'metatarsal'},
  {x: 21.8, y: 4.2, region: 'metatarsal'},
  {x: 20.2, y: 4.3, region: 'metatarsal'},
  {x: 18.5, y: 4.4, region: 'metatarsal'},
  
  // ARCO MEDIAL - CINTURA MUITO PRONUNCIADA (característica distintiva do pé humano)
  {x: 16.8, y: 4.3, region: 'medial_arch'},
  {x: 15.0, y: 4.0, region: 'medial_arch'},
  {x: 13.5, y: 3.5, region: 'medial_arch'},
  {x: 12.2, y: 2.8, region: 'medial_arch'}, // Ponto mais estreito (cintura)
  {x: 11.0, y: 2.2, region: 'medial_arch'},
  {x: 9.8, y: 1.8, region: 'medial_arch'},
  {x: 8.5, y: 1.6, region: 'medial_arch'},
  
  // RETORNO AO CALCANHAR - transição suave e natural
  {x: 7.2, y: 1.5, region: 'heel'},
  {x: 6.0, y: 1.6, region: 'heel'},
  {x: 4.8, y: 1.8, region: 'heel'},
  {x: 3.5, y: 1.9, region: 'heel'},
  {x: 2.4, y: 1.8, region: 'heel'},
  {x: 1.5, y: 1.4, region: 'heel'},
  {x: 0.8, y: 0.8, region: 'heel'},
  {x: 0.3, y: 0.4, region: 'heel'}
];

// Perfil de altura anatômico baseado na plantar do pé humano
// Valores em mm para espessura da palmilha em diferentes regiões
const anatomicalHeightProfile = {
  heel: { 
    baseThickness: 4,     // Espessura base no calcanhar
    maxThickness: 8,      // Espessura máxima para absorção de impacto
    region: { start: 0, end: 6.5 }
  },
  medial_arch: { 
    baseThickness: 6,     // Suporte do arco medial
    maxThickness: 12,     // Altura máxima para suporte
    region: { start: 6.5, end: 16 }
  },
  lateral_arch: { 
    baseThickness: 3,     // Menor altura no arco lateral
    maxThickness: 5,      // Contato mínimo
    region: { start: 6.5, end: 16 }
  },
  metatarsal: { 
    baseThickness: 3,     // Base fina na região metatarsal
    maxThickness: 6,      // Alívio de pressão
    region: { start: 16, end: 21 }
  },
  toes: { 
    baseThickness: 2,     // Espessura mínima nos dedos
    maxThickness: 4,      // Flexibilidade mantida
    region: { start: 21, end: 26.7 }
  }
};

// Tabela de tamanhos baseada em dados antropométricos brasileiros
// Comprimento em cm para cada tamanho BR
const brSizeToLength: Record<number, number> = {
  34: 22.0, 35: 22.7, 36: 23.3, 37: 24.0, 38: 24.7,
  39: 25.3, 40: 26.0, 41: 26.7, 42: 27.3, 43: 28.0,
  44: 28.7, 45: 29.3, 46: 30.0, 47: 30.7, 48: 31.3
};

// Largura proporcional baseada no comprimento (média brasileira)
const getWidthFromLength = (length: number): number => {
  return length * 0.37; // Relação largura/comprimento típica do pé brasileiro
};

function createAnatomicalInsoleGeometry(
  size: number = 40, 
  foot: string = 'right', 
  shoeType: string = 'tenis',
  useCustomMeasurement: boolean = false,
  customWidth?: number,
  customHeight?: number
): THREE.BufferGeometry {
  // Obter dimensões reais baseadas no tamanho BR ou medidas customizadas
  let footLength: number;
  let footWidth: number;
  
  if (useCustomMeasurement && size) {
    footLength = size / 10; // Converter mm para cm
    footWidth = customWidth ? customWidth / 10 : getWidthFromLength(footLength);
  } else {
    footLength = brSizeToLength[size] || brSizeToLength[40];
    footWidth = getWidthFromLength(footLength);
  }
  
  // Fator de escala baseado no comprimento real
  const scale = (footLength / 26.7) * 0.1; // Normalizar para tamanho 40 e ajustar para escala Three.js
  
  // Ajustes de largura baseados no tipo de calçado
  const widthFactors = {
    'tenis': 1.0,
    'chinelo': 1.15,           // Mais largo para conforto
    'sapato-feminino': 0.88,   // Mais estreito, formato elegante
    'sapato-masculino': 1.05,  // Ligeiramente mais largo
    'tres-quartos': 1.0        // Largura padrão, mas comprimento reduzido
  };
  
  const widthFactor = widthFactors[shoeType as keyof typeof widthFactors] || 1.0;
  
  // Criar contorno anatômico escalado
  let scaledContour = anatomicalFootContour.map(point => ({
    x: point.x * scale,
    y: point.y * scale * widthFactor,
    region: point.region
  }));
  
  // Espelhar para pé esquerdo
  if (foot === 'left') {
    scaledContour = scaledContour.map(point => ({
      x: point.x,
      y: -point.y,
      region: point.region
    }));
  }
  
  // Ajustar para palmilhas 3/4 (cortar região dos dedos)
  if (shoeType === 'tres-quartos') {
    const cutLength = footLength * 0.75; // Cortar aos 75% do comprimento
    scaledContour = scaledContour.filter(point => point.x <= cutLength);
    
    // Adicionar fechamento suave na região de corte
    const lastPoint = scaledContour[scaledContour.length - 1];
    scaledContour.push({ x: cutLength, y: 0, region: 'cut' });
    scaledContour.push({ x: lastPoint.x * 0.9, y: 0, region: 'cut' });
  }
  
  // Criar forma 2D com curvas suaves tipo pé humano real
  const shape = new THREE.Shape();
  
  if (scaledContour.length > 0) {
    shape.moveTo(scaledContour[0].x, scaledContour[0].y);
    
    // Usar curvas spline para forma mais orgânica e natural
    for (let i = 1; i < scaledContour.length; i++) {
      const prev = scaledContour[i - 1];
      const current = scaledContour[i];
      const next = scaledContour[i + 1] || scaledContour[0];
      
      // Calcular pontos de controle para curvas naturais
      const tension = 0.3; // Suavidade da curva
      const cp1x = prev.x + (current.x - (i > 1 ? scaledContour[i-2].x : prev.x)) * tension;
      const cp1y = prev.y + (current.y - (i > 1 ? scaledContour[i-2].y : prev.y)) * tension;
      const cp2x = current.x - (next.x - prev.x) * tension;
      const cp2y = current.y - (next.y - prev.y) * tension;
      
      // Usar curvas Bézier cúbicas para transições mais naturais
      if (i === 1) {
        shape.lineTo(current.x, current.y);
      } else {
        shape.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, current.x, current.y);
      }
    }
    
    // Fechar com curva suave até o primeiro ponto
    const lastPoint = scaledContour[scaledContour.length - 1];
    const firstPoint = scaledContour[0];
    const secondPoint = scaledContour[1];
    
    const cp1x = lastPoint.x + (firstPoint.x - scaledContour[scaledContour.length - 2].x) * 0.3;
    const cp1y = lastPoint.y + (firstPoint.y - scaledContour[scaledContour.length - 2].y) * 0.3;
    const cp2x = firstPoint.x - (secondPoint.x - lastPoint.x) * 0.3;
    const cp2y = firstPoint.y - (secondPoint.y - lastPoint.y) * 0.3;
    
    shape.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, firstPoint.x, firstPoint.y);
    shape.closePath();
  }
  
  // Função para calcular altura anatômica baseada na posição
  const getAnatomicalHeight = (x: number, y: number): number => {
    const normalizedX = x / footLength;
    const baseThickness = customHeight ? customHeight / 10 : 4; // mm para cm
    
    // Determinar região anatômica baseada na posição X
    if (normalizedX <= 0.24) {
      // Região do calcanhar (0-24% do comprimento)
      const heightRange = anatomicalHeightProfile.heel.maxThickness - anatomicalHeightProfile.heel.baseThickness;
      const heightFactor = 0.8 + Math.sin(normalizedX * Math.PI * 2) * 0.2;
      return (anatomicalHeightProfile.heel.baseThickness + heightRange * heightFactor) * baseThickness / 4;
    }
    else if (normalizedX <= 0.60) {
      // Região do arco (24-60% do comprimento)
      const distanceFromCenter = Math.abs(y) / (footWidth / 2);
      
      if (foot === 'right' ? y > 0 : y < 0) {
        // Arco medial - mais alto para suporte
        const heightRange = anatomicalHeightProfile.medial_arch.maxThickness - anatomicalHeightProfile.medial_arch.baseThickness;
        const archHeight = 1.0 - Math.pow(distanceFromCenter, 1.5);
        return (anatomicalHeightProfile.medial_arch.baseThickness + heightRange * archHeight) * baseThickness / 4;
      } else {
        // Arco lateral - mais baixo
        const heightRange = anatomicalHeightProfile.lateral_arch.maxThickness - anatomicalHeightProfile.lateral_arch.baseThickness;
        return (anatomicalHeightProfile.lateral_arch.baseThickness + heightRange * 0.3) * baseThickness / 4;
      }
    }
    else if (normalizedX <= 0.79) {
      // Região metatarsal (60-79% do comprimento)
      const heightRange = anatomicalHeightProfile.metatarsal.maxThickness - anatomicalHeightProfile.metatarsal.baseThickness;
      const transitionFactor = 0.6 + Math.sin((normalizedX - 0.6) * Math.PI * 5) * 0.2;
      return (anatomicalHeightProfile.metatarsal.baseThickness + heightRange * transitionFactor) * baseThickness / 4;
    }
    else {
      // Região dos dedos (79-100% do comprimento)
      const heightRange = anatomicalHeightProfile.toes.maxThickness - anatomicalHeightProfile.toes.baseThickness;
      const toeHeight = 1.0 - (normalizedX - 0.79) / 0.21; // Gradualmente mais fino
      return (anatomicalHeightProfile.toes.baseThickness + heightRange * toeHeight) * baseThickness / 4;
    }
  };
  
  // Criar geometria com detalhes anatômicos e variação de espessura
  const extrudeSettings = {
    depth: customHeight ? customHeight / 30 : 0.15, // Espessura maior para realismo
    bevelEnabled: true, // Habilitar bevel para bordas suaves
    bevelThickness: 0.02, // Espessura do bevel
    bevelSize: 0.03, // Tamanho do bevel
    bevelSegments: 4, // Segmentos do bevel para suavidade
    steps: 2, // Mais steps para melhor resolução
    curveSegments: 32 // Alta resolução nas curvas
  };
  
  const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  
  // Aplicar deformações para criar relevos anatômicos realistas
  const positions = geometry.attributes.position;
  const vertex = new THREE.Vector3();
  
  for (let i = 0; i < positions.count; i++) {
    vertex.fromBufferAttribute(positions, i);
    
    // Normalizar coordenadas para aplicar deformações
    const normalizedX = vertex.x / (footLength * scale * 0.1);
    const normalizedY = vertex.y / (footWidth * scale * widthFactor * 0.1);
    
    // ARCO PLANTAR LONGITUDINAL - elevação característica
    if (normalizedX > 0.25 && normalizedX < 0.65) {
      const archPosition = foot === 'right' ? normalizedY : -normalizedY;
      if (archPosition > 0.15 && archPosition < 0.8) {
        const archHeight = Math.sin((normalizedX - 0.25) * Math.PI / 0.4) * 0.08;
        const medialFactor = (archPosition - 0.15) / 0.65;
        vertex.z += archHeight * medialFactor;
      }
    }
    
    // COPA DO CALCANHAR - depressão central com bordas elevadas
    if (normalizedX < 0.3) {
      const heelCenter = Math.sqrt(
        Math.pow(normalizedX - 0.15, 2) + 
        Math.pow(normalizedY, 2)
      );
      if (heelCenter < 0.15) {
        vertex.z -= (0.15 - heelCenter) * 0.3; // Depressão central
      } else if (heelCenter < 0.25) {
        vertex.z += (heelCenter - 0.15) * 0.5; // Bordas elevadas
      }
    }
    
    // SUPORTE METATARSAL - elevação transversal
    if (normalizedX > 0.65 && normalizedX < 0.8) {
      const metatarsalArch = Math.sin(normalizedY * Math.PI) * 0.04;
      vertex.z += metatarsalArch * (1 - Math.abs(normalizedX - 0.725) / 0.075);
    }
    
    // ÁREA DOS DEDOS - gradual afinamento
    if (normalizedX > 0.8) {
      const toeTaper = 1 - (normalizedX - 0.8) / 0.2;
      vertex.z *= (0.7 + toeTaper * 0.3);
    }
    
    // BORDAS LATERAIS - leve elevação para contenção
    const edgeDistance = Math.min(
      Math.abs(normalizedY + 1),
      Math.abs(normalizedY - 1)
    );
    if (edgeDistance < 0.1) {
      vertex.z += (0.1 - edgeDistance) * 0.2;
    }
    
    positions.setXYZ(i, vertex.x, vertex.y, vertex.z);
  }
  
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  
  // Aplicar suavização adicional
  geometry.computeVertexNormals();
  
  return geometry;
}

export default function ProfessionalInsoleModel({
  placedElements = [],
  importedFiles = [],
  size = 40,
  width,
  height,
  foot = 'right',
  shoeType = 'tenis',
  useCustomMeasurement = false,
  showGrid = true,
  showMeasurements = false,
  wireframe = false
}: ProfessionalInsoleModelProps) {
  const insoleRef = useRef<THREE.Mesh>(null);
  const outlineRef = useRef<THREE.LineSegments>(null);
  
  // Criar geometria anatomicamente precisa
  const geometry = useMemo(() => {
    console.log('Creating anatomical geometry with:', { size, foot, shoeType, useCustomMeasurement, width, height });
    return createAnatomicalInsoleGeometry(
      size, foot, shoeType, useCustomMeasurement, width, height
    );
  }, [size, foot, shoeType, useCustomMeasurement, width, height]);
  
  // Material específico para visualização médica realista
  const material = useMemo(() => {
    if (wireframe) {
      return new THREE.MeshLambertMaterial({
        color: new THREE.Color('#1a365d'),
        transparent: true,
        opacity: 0.3,
        wireframe: true,
        side: THREE.DoubleSide
      });
    }
    
    // Material físico realista para palmilha
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#e8d5b7'), // Cor bege natural de EVA/PU
      roughness: 0.65, // Superfície levemente rugosa como material real
      metalness: 0.02, // Muito pouco brilho metálico
      clearcoat: 0.15, // Camada de acabamento sutil
      clearcoatRoughness: 0.8, // Acabamento fosco
      transmission: 0, // Opaco
      thickness: 0.5,
      side: THREE.DoubleSide,
      envMapIntensity: 0.4, // Reflexões ambientais sutis
      emissive: new THREE.Color('#1a1a1a'), // Leve emissão para profundidade
      emissiveIntensity: 0.02
    });
  }, [wireframe]);
  
  // Material para contorno anatômico
  const outlineMaterial = useMemo(() => {
    return new THREE.LineBasicMaterial({
      color: '#1a365d', // Azul escuro para contraste médico
      linewidth: 1,
      transparent: true,
      opacity: 0.6
    });
  }, []);
  
  // Create pressure heatmap texture for baropodometry
  const createPressureTexture = useMemo(() => {
    return (fileData?: any) => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 1024;
      const ctx = canvas.getContext('2d');
      
      if (ctx) {
        // Clear canvas
        ctx.fillStyle = 'rgba(0, 0, 0, 0)';
        ctx.fillRect(0, 0, 512, 1024);
        
        // If we have real baropodometry data, render it
        if (fileData && fileData.pressurePoints) {
          // Create pressure heatmap from real data
          const points = fileData.pressurePoints;
          const maxPressure = fileData.maxPressure || 100;
          
          points.forEach((point: any) => {
            const x = (point.x / 100) * 512; // Normalize to canvas width
            const y = (point.y / 100) * 1024; // Normalize to canvas height
            const pressure = point.pressure / maxPressure;
            
            // Create color based on pressure
            const hue = (1 - pressure) * 240; // Blue to red
            const saturation = 100;
            const lightness = 50 + (pressure * 30);
            const alpha = 0.3 + (pressure * 0.7);
            
            // Create radial gradient for each pressure point
            const gradient = ctx.createRadialGradient(x, y, 0, x, y, 20);
            gradient.addColorStop(0, `hsla(${hue}, ${saturation}%, ${lightness}%, ${alpha})`);
            gradient.addColorStop(1, `hsla(${hue}, ${saturation}%, ${lightness}%, 0)`);
            
            ctx.fillStyle = gradient;
            ctx.fillRect(x - 20, y - 20, 40, 40);
          });
        } else {
          // Default gradient for visualization when no real data
          const gradient = ctx.createRadialGradient(256, 512, 0, 256, 512, 400);
          gradient.addColorStop(0, 'rgba(255, 0, 0, 0.8)');
          gradient.addColorStop(0.3, 'rgba(255, 128, 0, 0.6)');
          gradient.addColorStop(0.6, 'rgba(255, 255, 0, 0.4)');
          gradient.addColorStop(1, 'rgba(0, 255, 0, 0.2)');
          
          ctx.fillStyle = gradient;
          ctx.fillRect(0, 0, 512, 1024);
        }
      }
      
      return new THREE.CanvasTexture(canvas);
    };
  }, []);
  
  // Modelo estático para análise médica precisa
  // Removido animação para permitir análise clínica estável
  
  // Escala otimizada para análise médica - corrigida
  const modelScale = useMemo(() => {
    const footLength = useCustomMeasurement && size ? 
      size / 10 : brSizeToLength[size] || brSizeToLength[40];
    // Escala fixa adequada para visualização (3 unidades Three.js = ~26cm de pé real)
    return 3.0; // Escala fixa para visualização consistente
  }, [size, useCustomMeasurement]);
  
  return (
    <group 
      scale={[modelScale, modelScale, modelScale]}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0, 0]}
    >
      {/* Grid for reference */}
      {showGrid && (
        <mesh rotation={[0, 0, 0]} position={[0, 0, -0.1]}>
          <planeGeometry args={[8, 12, 20, 30]} />
          <meshBasicMaterial 
            color="#e0e0e0" 
            wireframe 
            transparent 
            opacity={0.3} 
          />
        </mesh>
      )}
      
      {/* Indicadores anatômicos para análise médica */}
      {showMeasurements && (
        <group>
          {/* Linhas de referência anatômica */}
          {/* Linha do calcanhar */}
          <mesh position={[0, 0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.02, 0.02, 8]} />
            <meshBasicMaterial color="#ff6b6b" transparent opacity={0.7} />
          </mesh>
          
          {/* Linha do arco medial */}
          <mesh position={[7, 0.1, foot === 'right' ? 2 : -2]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.02, 0.02, 6]} />
            <meshBasicMaterial color="#4ecdc4" transparent opacity={0.7} />
          </mesh>
          
          {/* Linha metatarsal */}
          <mesh position={[16, 0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.02, 0.02, 8]} />
            <meshBasicMaterial color="#45b7d1" transparent opacity={0.7} />
          </mesh>
        </group>
      )}
      
      {/* Indicador de lateralidade - discreto para uso médico */}
      <group position={[0, 0.2, -8]}>
        <mesh position={[0, 0, 0]}>
          <planeGeometry args={[2, 0.6]} />
          <meshBasicMaterial color="#2d3748" opacity={0.8} transparent />
        </mesh>
        <mesh position={[foot === 'left' ? -0.6 : 0.6, 0, 0.01]}>
          <circleGeometry args={[0.2, 16]} />
          <meshBasicMaterial color={foot === 'left' ? "#e53e3e" : "#38a169"} />
        </mesh>
      </group>
      
      {/* Main insole mesh */}
      <mesh
        ref={insoleRef}
        geometry={geometry}
        material={material}
        castShadow
        receiveShadow
      />
      
      {/* Outline for better visibility */}
      <lineSegments
        ref={outlineRef}
        geometry={geometry}
        material={outlineMaterial}
      />
      
      {/* Placed orthopedic elements */}
      {placedElements.map((element) => {
        const isRecorte = element.thickness === 0;
        
        const elementGeometry = useMemo(() => {
          return OrthopedicGeometryFactory.createGeometry({
            elementType: element.name || element.elementId || 'default',
            thickness: element.thickness,
            scale: element.scale
          });
        }, [element.name, element.elementId, element.thickness, element.scale]);
        
        const elementMaterial = useMemo(() => {
          return OrthopedicGeometryFactory.createMaterial(
            element.name || element.elementId || 'default',
            element.shoreValue
          );
        }, [element.name, element.elementId, element.shoreValue]);
        
        if (isRecorte) {
          return (
            <group key={element.id}>
              <mesh
                position={[
                  element.position.x / 10,
                  0.5,
                  element.position.y / 10
                ]}
                rotation={[-Math.PI / 2, 0, (element.rotation * Math.PI) / 180]}
                scale={[element.scale, element.scale, 1]}
              >
                <ringGeometry args={[0.8, 1.2, 32]} />
                <meshPhysicalMaterial
                  color="#ff4444"
                  metalness={0.2}
                  roughness={0.3}
                  transparent
                  opacity={0.8}
                  side={THREE.DoubleSide}
                />
              </mesh>
            </group>
          );
        }
        
        return (
          <group key={element.id}>
            <mesh
              position={[
                element.position.x / 10,
                0.65 + (element.thickness / 20),
                element.position.y / 10
              ]}
              rotation={[-Math.PI / 2, 0, (element.rotation * Math.PI) / 180]}
              geometry={elementGeometry}
              material={elementMaterial}
              castShadow
              receiveShadow
            />
          </group>
        );
      })}
      
      {/* Baropodometry pressure visualization */}
      {importedFiles
        .filter(file => file.visible && file.type === 'baropodometry')
        .map((file) => {
          // Create texture with file data
          const pressureTexture = useMemo(() => {
            return createPressureTexture(file.data);
          }, [file.data]);
          
          return (
            <mesh
              key={file.id}
              position={[file.offsetX / 10, 0.1, file.offsetY / 10]}
              rotation={[-Math.PI / 2, 0, 0]}
              scale={[file.scale * 4, file.scale * 8, 1]}
            >
              <planeGeometry args={[2.5, 5]} />
              <meshBasicMaterial
                map={pressureTexture}
                transparent
                opacity={file.opacity * 0.6}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
          );
        })}
      
      {/* Plantigraphy visualization */}
      {importedFiles
        .filter(file => file.visible && file.type === 'plantigraphy')
        .map((file) => {
          // Create texture from plantigraphy image
          const plantigraphyTexture = useMemo(() => {
            if (file.data && typeof file.data === 'string') {
              // Create texture from base64 image data
              const texture = new THREE.TextureLoader().load(file.data);
              texture.wrapS = THREE.ClampToEdgeWrapping;
              texture.wrapT = THREE.ClampToEdgeWrapping;
              texture.minFilter = THREE.LinearFilter;
              texture.magFilter = THREE.LinearFilter;
              texture.flipY = false;
              return texture;
            }
            return null;
          }, [file.data]);
          
          if (!plantigraphyTexture) return null;
          
          return (
            <mesh
              key={file.id}
              position={[file.offsetX / 10, 0.05, file.offsetY / 10]}
              rotation={[-Math.PI / 2, 0, 0]}
              scale={[file.scale * 4, file.scale * 8, 1]}
            >
              <planeGeometry args={[2.5, 5]} />
              <meshBasicMaterial
                map={plantigraphyTexture}
                transparent
                opacity={file.opacity * 0.8}
                side={THREE.DoubleSide}
              />
            </mesh>
          );
        })}
      
      {/* Measurement indicators */}
      {showMeasurements && (
        <group>
          {/* Length measurement */}
          <mesh position={[0, 0.1, 12]}>
            <boxGeometry args={[0.1, 0.1, 24]} />
            <meshBasicMaterial color="#2563eb" />
          </mesh>
          
          {/* Width measurement */}
          <mesh position={[5, 0.1, 0]}>
            <boxGeometry args={[10, 0.1, 0.1]} />
            <meshBasicMaterial color="#2563eb" />
          </mesh>
        </group>
      )}
    </group>
  );
}