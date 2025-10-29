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

interface RealisticInsoleModelProps {
  placedElements?: any[];
  importedFiles?: ImportedFile[];
  size?: number;
  width?: number;
  height?: number;
  foot?: 'left' | 'right';
  shoeType?: 'tenis' | 'chinelo' | 'sapato-feminino' | 'sapato-masculino' | 'tres-quartos';
  useCustomMeasurement?: boolean;
}

// Contorno anatômico TechFeet baseado nas imagens reais
const contornoTechFeet = [
  // CALCANHAR (região posterior) - formato arredondado
  {x: 0, y: 0},                    // Centro posterior
  {x: 8, y: -22},                  // Lateral externa calcanhar
  {x: 15, y: -25},                 // Curvatura externa máxima
  {x: 25, y: -24},                 // Transição calcanhar-arco
  
  // ARCO LATERAL EXTERNO - curvatura côncava característica
  {x: 45, y: -20},                 // Meio do arco externo
  {x: 65, y: -22},                 // Início alargamento metatarsal
  
  // REGIÃO METATARSAL - alargamento anterior
  {x: 75, y: -24},                 // 5º metatarsal
  {x: 85, y: -20},                 // 4º-3º metatarsais
  {x: 92, y: -12},                 // 2º metatarsal
  
  // DEDOS - formato característico com dedão proeminente
  {x: 98, y: -8},                  // Dedos menores
  {x: 102, y: 0},                  // Ponta do dedão
  {x: 100, y: 8},                  // Lado interno dedão
  {x: 95, y: 12},                  // Base do dedão
  
  // ARCO MEDIAL - curvatura côncava pronunciada
  {x: 85, y: 15},                  // Região metatarsal interna
  {x: 70, y: 18},                  // Arco anterior
  {x: 50, y: 20},                  // Meio do arco medial
  {x: 30, y: 18},                  // Arco posterior
  {x: 15, y: 12},                  // Transição para calcanhar
  {x: 8, y: 8}                     // Lateral interna calcanhar
];

// Perfil de altura anatômico (vista lateral) - usado para geometria avançada
// const perfilAltura = [
//   // CALCANHAR - base espessa para absorção
//   {x: 0, height: 5, width: 45},     // Centro calcanhar: 5mm
//   {x: 15, height: 6, width: 48},    // Transição: 6mm
//   
//   // ARCO LONGITUDINAL - elevação gradual
//   {x: 30, height: 8, width: 35},    // Início arco: 8mm
//   {x: 45, height: 10, width: 28},   // Meio arco: 10mm (região mais estreita)
//   {x: 55, height: 8, width: 32},    // Descida arco: 8mm
//   
//   // REGIÃO METATARSAL - espessura moderada
//   {x: 70, height: 6, width: 42},    // Base metatarsal: 6mm
//   {x: 85, height: 4, width: 38},    // Cabeças metatarsais: 4mm
//   
//   // DEDOS - espessura mínima
//   {x: 95, height: 3, width: 35},    // Pré-dedos: 3mm
//   {x: 102, height: 2, width: 25}    // Ponta dedos: 2mm
// ];

// Tabela de escalas por tamanho BR
const tabelaEscalas: Record<number, number> = {
  34: 0.85, 35: 0.88, 36: 0.91, 37: 0.94, 38: 0.97,
  39: 0.99, 40: 1.00, 41: 1.03, 42: 1.06, 43: 1.09,
  44: 1.12, 45: 1.15, 46: 1.18, 47: 1.21, 48: 1.24
};

// Suporte do arco longitudinal medial (sutil) - para futuras implementações
// const suporteArco = {
//   centerX: 45,      // 45% do comprimento
//   centerY: 12,      // 12mm da borda medial
//   length: 40,       // 40mm de comprimento
//   width: 20,        // 20mm de largura
//   maxHeight: 8,     // 8mm altura máxima (elevação suave)
//   curve: {
//     anterior: 0.2,   // Subida suave
//     posterior: 0.3,  // Descida mais gradual
//     lateral: 0.15    // Curvatura lateral suave
//   }
// };

// Região do calcanhar - para futuras implementações
// const regiaoCalcanhar = {
//   width: 45,        // Largura máxima observada
//   length: 35,       // Comprimento da região
//   centerHeight: 5,  // Altura uniforme
//   borderBlend: 8,   // 8mm de transição suave
//   aspectRatio: 1.3  // Forma ligeiramente mais larga que alta
// };

function createInsoleShape(size: number = 40, foot: string = 'right', shoeType: string = 'tenis', useCustomMeasurement: boolean = false, customWidth?: number): THREE.Shape {
  const shape = new THREE.Shape();
  
  // Calcular escala baseada no tamanho BR ou medida customizada
  let escala: number;
  if (useCustomMeasurement) {
    escala = size / 267; // Normalizar para tamanho base 267mm (tamanho 40)
  } else {
    escala = tabelaEscalas[size] || 1.0;
  }
  
  // const mirror = foot === 'left' ? -1 : 1; // Para futuras implementações
  
  // Ajustes de largura baseados no tipo de calçado
  const widthFactors = {
    'tenis': 1.0,
    'chinelo': 1.1,
    'sapato-feminino': 0.9,
    'sapato-masculino': 1.05,
    'tres-quartos': 0.75
  };
  
  let widthFactor: number;
  if (customWidth && useCustomMeasurement) {
    const defaultWidth = size / 3.5; // Proporção anatômica correta
    widthFactor = customWidth / defaultWidth;
  } else {
    widthFactor = widthFactors[shoeType as keyof typeof widthFactors] || 1.0;
  }
  
  // Gerar contorno anatômico TechFeet com escala adequada
  let contorno = contornoTechFeet.map(ponto => ({
    x: ponto.x * escala * 0.1, // Escala maior para visibilidade
    y: ponto.y * escala * 0.1 * widthFactor
  }));
  
  // Espelhar para pé esquerdo
  if (foot === 'left') {
    contorno = contorno.map(ponto => ({
      x: ponto.x,
      y: -ponto.y
    }));
  }
  
  // Ajustar para 3/4 se necessário
  if (shoeType === 'tres-quartos') {
    const cutIndex = Math.floor(contorno.length * 0.7);
    contorno = contorno.slice(0, cutIndex);
    // Fechar a forma na região metatarsal
    const lastPoint = contorno[contorno.length - 1];
    contorno.push({ x: lastPoint.x * 0.8, y: 0 });
    contorno.push({ x: 0, y: 0 });
  }
  
  // Construir o shape com curvas suaves entre pontos
  if (contorno.length > 0) {
    shape.moveTo(contorno[0].x, contorno[0].y);
    
    for (let i = 1; i < contorno.length; i++) {
      const current = contorno[i];
      // Usar lineTo para simplicidade e estabilidade
      shape.lineTo(current.x, current.y);
    }
    
    // Fechar o shape explicitamente
    shape.closePath();
  }
  
  return shape;
}

function createInsoleGeometry(shape: THREE.Shape, customHeight?: number): THREE.BufferGeometry {
  // Usar sempre ExtrudeGeometry para estabilidade
  const baseDepth = customHeight ? customHeight / 100 : 0.06;
  
  const extrudeSettings = {
    depth: baseDepth,
    bevelEnabled: true,
    bevelSegments: 8,
    steps: 2,
    bevelSize: 0.015,
    bevelThickness: 0.008,
    curveSegments: 32 // Mais segmentos para suavidade
  };
  
  try {
    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  } catch (error) {
    console.warn('Erro na criação da geometria TechFeet, usando fallback:', error);
    // Fallback para geometria simples
    // Fallback para geometria básica em forma de palmilha
    const fallbackShape = new THREE.Shape();
    fallbackShape.moveTo(0, 0);
    fallbackShape.lineTo(10, 0);
    fallbackShape.lineTo(12, 3);
    fallbackShape.lineTo(10, 5);
    fallbackShape.lineTo(5, 5.5);
    fallbackShape.lineTo(0, 5);
    fallbackShape.lineTo(-2, 3);
    fallbackShape.closePath();
    
    return new THREE.ExtrudeGeometry(fallbackShape, {
      depth: 0.5,
      bevelEnabled: true,
      bevelSize: 0.1,
      bevelThickness: 0.05
    });
  }
  
}

export default function RealisticInsoleModel({ 
  placedElements = [], 
  importedFiles = [],
  size = 40,
  width,
  height,
  foot = 'right',
  shoeType = 'tenis',
  useCustomMeasurement = false
}: RealisticInsoleModelProps) {
  const insoleRef = useRef<THREE.Mesh>(null);
  
  // Criar geometria da palmilha TechFeet baseada no tamanho e pé
  const insoleGeometry = useMemo(() => {
    const shape = createInsoleShape(size, foot, shoeType, useCustomMeasurement, width);
    return createInsoleGeometry(shape, height);
  }, [size, foot, shoeType, useCustomMeasurement, width, height]);
  
  
  // Animação sutil para demonstração (desativada para estabilidade)
  // useFrame((state) => {
  //   if (insoleRef.current) {
  //     insoleRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.1;
  //   }
  // });
  
  // Auto-scaling otimizado para modelo muito maior
  const modelScale = useMemo(() => {
    const idealSize = 1200; // Tamanho ainda maior para melhor visualização
    // const currentSize = useCustomMeasurement ? size : ((size + 2) * 6.67); // Para cálculos futuros
    const baseScale = idealSize / 267; // Baseado no tamanho médio de referência (267mm)
    return Math.max(baseScale, 4.5); // Garantir escala mínima de 4.5x
  }, [size, useCustomMeasurement]);

  return (
    <group position={[0, 0, 0]} scale={[modelScale, modelScale, modelScale]}>
      {/* Palmilha base realista */}
      <mesh 
        ref={insoleRef}
        geometry={insoleGeometry}
        position={[0, 0, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      castShadow
      >
        <meshStandardMaterial
          color="#505050"
          roughness={0.4}
          metalness={0.05}
          transparent={false}
          opacity={1.0}
        />
      </mesh>
      
      
      {/* Elementos ortopédicos colocados */}
      {placedElements.map((element) => {
        // Determinar se é elemento de recorte
        const isRecorte = element.thickness === 0; // Elementos de recorte (cut-out)
        
        // Criar geometria anatômica específica para o elemento
        const elementGeometry = useMemo(() => {
          return OrthopedicGeometryFactory.createGeometry({
            elementType: element.name || element.elementId || 'default',
            thickness: element.thickness,
            scale: element.scale
          });
        }, [element.name, element.elementId, element.thickness, element.scale]);
        
        // Criar material específico
        const elementMaterial = useMemo(() => {
          return OrthopedicGeometryFactory.createMaterial(
            element.name || element.elementId || 'default',
            element.shoreValue
          );
        }, [element.name, element.elementId, element.shoreValue]);
        
        if (isRecorte) {
          // Para elementos de recorte, criar um anel visual
          return (
            <group key={element.id}>
              {/* Anel indicativo de recorte */}
              <mesh
                position={[
                  element.position.x / 100,
                  0.005, // Ligeiramente acima da palmilha
                  (element.position.y / 100) + 1
                ]}
                rotation={[-Math.PI / 2, 0, (element.rotation * Math.PI) / 180]}
                scale={[element.scale, element.scale, 1]}
              >
                <ringGeometry args={[0.08, 0.12, 16]} />
                <meshBasicMaterial 
                  color="#FF0000"
                  transparent
                  opacity={0.7}
                  side={THREE.DoubleSide}
                />
              </mesh>
              {/* Texto indicativo */}
              <mesh
                position={[
                  element.position.x / 100,
                  0.01,
                  (element.position.y / 100) + 1
                ]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <planeGeometry args={[0.15, 0.15]} />
                <meshBasicMaterial
                  color="#FFFFFF"
                  transparent
                  opacity={0.9}
                />
              </mesh>
            </group>
          );
        }
        
        return (
          <group key={element.id}>
            {/* Elemento principal com geometria anatômica */}
            <mesh
              position={[
                element.position.x / 100,
                0.065 + (element.thickness / 200), // Altura base + espessura
                (element.position.y / 100) + 1
              ]}
              rotation={[-Math.PI / 2, 0, (element.rotation * Math.PI) / 180]}
              geometry={elementGeometry}
              material={elementMaterial}
              castShadow
              receiveShadow
            />
            
            {/* Sombra/contorno sutil para melhor visualização */}
            <mesh
              position={[
                element.position.x / 100,
                0.064, // Ligeiramente abaixo
                (element.position.y / 100) + 1
              ]}
              rotation={[-Math.PI / 2, 0, (element.rotation * Math.PI) / 180]}
              scale={[element.scale * 1.05, element.scale * 1.05, 1]}
            >
              <planeGeometry args={[0.3, 0.3]} />
              <meshBasicMaterial 
                color="#000000"
                transparent
                opacity={0.1}
              />
            </mesh>
            
            {/* Marcador central para identificação */}
            <mesh
              position={[
                element.position.x / 100,
                0.065 + (element.thickness / 100) + 0.005,
                (element.position.y / 100) + 1
              ]}
            >
              <sphereGeometry args={[0.01, 8, 6]} />
              <meshBasicMaterial 
                color="#FFFFFF"
              />
            </mesh>
          </group>
        );
      })}
      
      {/* Pontos de pressão para dados de baropodometria */}
      {importedFiles
        .filter(file => file.visible && file.type === 'baropodometry')
        .map((file) => {
          // Simular pontos de pressão anatômicos
          const pressurePoints = [
            { x: 0, y: 0, z: 0, pressure: 0.8, name: 'Calcâneo' },
            { x: -20, y: 1, z: 150, pressure: 0.4, name: 'Arco Medial' },
            { x: 30, y: 1, z: 180, pressure: 0.3, name: 'Arco Lateral' },
            { x: -10, y: 1, z: 320, pressure: 0.9, name: '1º Metatarso' },
            { x: 10, y: 1, z: 310, pressure: 0.7, name: '2º Metatarso' },
            { x: 25, y: 1, z: 300, pressure: 0.6, name: '3º Metatarso' },
            { x: 40, y: 1, z: 290, pressure: 0.5, name: '4º Metatarso' },
            { x: 50, y: 1, z: 270, pressure: 0.6, name: '5º Metatarso' },
            { x: 0, y: 1, z: 420, pressure: 0.3, name: 'Hálux' },
          ];
          
          return (
            <group key={file.id}>
              {pressurePoints.map((point, index) => {
                const pressureColor = 
                  point.pressure < 0.3 ? '#00FF00' :  // Verde - baixa
                  point.pressure < 0.5 ? '#FFFF00' :  // Amarelo - normal
                  point.pressure < 0.7 ? '#FF8000' :  // Laranja - alta
                  '#FF0000';                           // Vermelho - muito alta
                
                return (
                  <mesh
                    key={index}
                    position={[
                      point.x + (file.offsetX / 100),
                      point.y + 0.01,
                      point.z + (file.offsetY / 100)
                    ]}
                    scale={[file.scale, 1, file.scale]}
                  >
                    <sphereGeometry args={[3 + (point.pressure * 2), 12, 8]} />
                    <meshStandardMaterial 
                      color={pressureColor}
                      transparent
                      opacity={file.opacity * 0.8}
                      emissive={pressureColor}
                      emissiveIntensity={0.2}
                    />
                  </mesh>
                );
              })}
            </group>
          );
        })}
      
      {/* Sobreposições de imagens de plantigrafia */}
      {importedFiles
        .filter(file => file.visible && file.type === 'plantigraphy')
        .map((file) => {
          // Criar textura a partir dos dados da imagem se disponível
          let texture: THREE.Texture | null = null;
          if (file.data && typeof file.data === 'string') {
            try {
              const loader = new THREE.TextureLoader();
              texture = loader.load(file.data);
              texture.flipY = false;
            } catch (error) {
              console.warn('Erro ao carregar textura da plantigrafia:', error);
            }
          }
          
          return (
            <mesh
              key={file.id}
              position={[
                file.offsetX / 100, 
                0.002, 
                (file.offsetY / 100) + 1
              ]}
              rotation={[-Math.PI / 2, 0, 0]}
              scale={[file.scale * 1.4, file.scale * 2.8, 1]}
            >
              <planeGeometry args={[1, 1]} />
              <meshBasicMaterial 
                map={texture}
                color={texture ? '#FFFFFF' : '#E0E0E0'}
                transparent
                opacity={file.opacity}
                side={THREE.DoubleSide}
              />
            </mesh>
          );
        })}
    </group>
  );
}