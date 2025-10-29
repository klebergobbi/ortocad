import * as THREE from 'three';

export interface TechFeetInsoleOptions {
  size: number;
  foot: 'left' | 'right';
  shoeType: 'tenis' | 'chinelo' | 'sapato-feminino' | 'sapato-masculino' | 'tres-quartos';
  useCustomMeasurement?: boolean;
  customWidth?: number;
  customHeight?: number;
  enableArchSupport?: boolean;
}

export interface TechFeetMaterial {
  color: string;
  roughness: number;
  metalness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  sheen: number;
  sheenColor: string;
}

// Contorno anatômico TechFeet baseado nas imagens reais
const CONTORNO_TECHFEET = [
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

// Perfil de altura anatômico (vista lateral)
const PERFIL_ALTURA = [
  // CALCANHAR - base espessa para absorção
  {x: 0, height: 5, width: 45},     // Centro calcanhar: 5mm
  {x: 15, height: 6, width: 48},    // Transição: 6mm
  
  // ARCO LONGITUDINAL - elevação gradual
  {x: 30, height: 8, width: 35},    // Início arco: 8mm
  {x: 45, height: 10, width: 28},   // Meio arco: 10mm (região mais estreita)
  {x: 55, height: 8, width: 32},    // Descida arco: 8mm
  
  // REGIÃO METATARSAL - espessura moderada
  {x: 70, height: 6, width: 42},    // Base metatarsal: 6mm
  {x: 85, height: 4, width: 38},    // Cabeças metatarsais: 4mm
  
  // DEDOS - espessura mínima
  {x: 95, height: 3, width: 35},    // Pré-dedos: 3mm
  {x: 102, height: 2, width: 25}    // Ponta dedos: 2mm
];

// Tabela de escalas por tamanho BR
const TABELA_ESCALAS: Record<number, number> = {
  34: 0.85, 35: 0.88, 36: 0.91, 37: 0.94, 38: 0.97,
  39: 0.99, 40: 1.00, 41: 1.03, 42: 1.06, 43: 1.09,
  44: 1.12, 45: 1.15, 46: 1.18, 47: 1.21, 48: 1.24
};

// Suporte do arco longitudinal medial (sutil)
const SUPORTE_ARCO = {
  centerX: 45,      // 45% do comprimento
  centerY: 12,      // 12mm da borda medial
  length: 40,       // 40mm de comprimento
  width: 20,        // 20mm de largura
  maxHeight: 8,     // 8mm altura máxima (elevação suave)
  curve: {
    anterior: 0.2,   // Subida suave
    posterior: 0.3,  // Descida mais gradual
    lateral: 0.15    // Curvatura lateral suave
  }
};

/**
 * Cria o contorno anatômico TechFeet baseado nas especificações fornecidas
 */
export function createTechFeetShape(options: TechFeetInsoleOptions): THREE.Shape {
  const { size, foot, shoeType, useCustomMeasurement, customWidth } = options;
  const shape = new THREE.Shape();
  
  // Calcular escala baseada no tamanho BR ou medida customizada
  let escala: number;
  if (useCustomMeasurement) {
    escala = size / 267; // Normalizar para tamanho base 267mm (tamanho 40)
  } else {
    escala = TABELA_ESCALAS[size] || 1.0;
  }
  
  const mirror = foot === 'left' ? -1 : 1;
  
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
    widthFactor = widthFactors[shoeType] || 1.0;
  }
  
  // Gerar contorno anatômico TechFeet
  let contorno = CONTORNO_TECHFEET.map(ponto => ({
    x: ponto.x * escala * 0.01, // Converter para unidades 3D
    y: ponto.y * escala * 0.01 * widthFactor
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
  shape.moveTo(contorno[0].x, contorno[0].y);
  
  for (let i = 1; i < contorno.length; i++) {
    const current = contorno[i];
    const prev = contorno[i - 1];
    const next = contorno[(i + 1) % contorno.length];
    
    // Criar curvas Bézier suaves entre pontos anatômicos
    const cp1x = prev.x + (current.x - prev.x) * 0.5;
    const cp1y = prev.y + (current.y - prev.y) * 0.5;
    const cp2x = current.x - (next.x - current.x) * 0.3;
    const cp2y = current.y - (next.y - current.y) * 0.3;
    
    shape.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, current.x, current.y);
  }
  
  return shape;
}

/**
 * Cria a geometria 3D TechFeet com perfil de altura variável
 */
export function createTechFeetGeometry(options: TechFeetInsoleOptions): THREE.BufferGeometry {
  const { size, foot, customHeight, enableArchSupport = true } = options;
  const shape = createTechFeetShape(options);
  
  // Usar altura customizada ou perfil anatômico variável
  const useVariableHeight = !customHeight;
  const baseDepth = customHeight ? customHeight / 100 : 0.06;
  
  if (!useVariableHeight) {
    // Geometria simples com altura uniforme
    const extrudeSettings = {
      depth: baseDepth,
      bevelEnabled: true,
      bevelSegments: 8,
      steps: 2,
      bevelSize: 0.015,      // Chanfro de 1.5mm
      bevelThickness: 0.008,
    };
    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }
  
  // Criar geometria com perfil de altura variável (TechFeet)
  const escala = TABELA_ESCALAS[size] || 1.0;
  const segments = 128; // Mais segmentos para superfície ultra-lisa
  
  // Extrair pontos do contorno
  const contourPoints = shape.getPoints(segments);
  const vertices: number[] = [];
  const indices: number[] = [];
  const normals: number[] = [];
  
  // Função para calcular altura anatômica com suporte do arco
  function calcularAlturaAnatomica(point: THREE.Vector2): number {
    const distanceX = Math.abs(point.x);
    const normalizedX = distanceX / (escala * 0.01);
    
    // Altura base do perfil anatômico
    let height = baseDepth;
    for (let j = 0; j < PERFIL_ALTURA.length - 1; j++) {
      const p1 = PERFIL_ALTURA[j];
      const p2 = PERFIL_ALTURA[j + 1];
      
      if (normalizedX >= p1.x && normalizedX <= p2.x) {
        const t = (normalizedX - p1.x) / (p2.x - p1.x);
        height = (p1.height + (p2.height - p1.height) * t) * 0.001;
        break;
      }
    }
    
    // Adicionar suporte do arco sutil (apenas no lado medial)
    if (enableArchSupport) {
      const isMedialSide = (foot === 'right' && point.y < 0) || (foot === 'left' && point.y > 0);
      if (isMedialSide) {
        const archCenterX = SUPORTE_ARCO.centerX * escala * 0.01;
        const archCenterY = SUPORTE_ARCO.centerY * escala * 0.01 * (foot === 'left' ? 1 : -1);
        
        const distToArchCenter = Math.sqrt(
          Math.pow(point.x - archCenterX, 2) + 
          Math.pow(point.y - archCenterY, 2)
        );
        
        const archRadius = SUPORTE_ARCO.length * escala * 0.01 * 0.5;
        
        if (distToArchCenter < archRadius) {
          const archInfluence = 1 - (distToArchCenter / archRadius);
          const archHeight = SUPORTE_ARCO.maxHeight * 0.001 * archInfluence * 0.3; // Sutil
          height += archHeight;
        }
      }
    }
    
    return height;
  }
  
  // Criar vertices com altura variável baseada no perfil anatômico
  contourPoints.forEach((point, i) => {
    const height = calcularAlturaAnatomica(point);
    
    // Vertex inferior (base)
    vertices.push(point.x, point.y, 0);
    normals.push(0, 0, -1);
    
    // Vertex superior (topo com altura variável)
    vertices.push(point.x, point.y, height);
    normals.push(0, 0, 1);
  });
  
  // Criar índices para faces laterais com transições suaves
  for (let i = 0; i < contourPoints.length; i++) {
    const next = (i + 1) % contourPoints.length;
    const baseI = i * 2;
    const baseNext = next * 2;
    
    // Faces laterais (bordas chanfradas)
    indices.push(baseI, baseNext, baseI + 1);
    indices.push(baseNext, baseNext + 1, baseI + 1);
  }
  
  // Criar faces superiores e inferiores usando triangulação
  const shapeIndices = THREE.ShapeUtils.triangulateShape(contourPoints, []);
  
  // Face inferior
  shapeIndices.forEach(face => {
    indices.push(face[0] * 2, face[2] * 2, face[1] * 2);
  });
  
  // Face superior
  shapeIndices.forEach(face => {
    indices.push(face[0] * 2 + 1, face[1] * 2 + 1, face[2] * 2 + 1);
  });
  
  // Criar geometria BufferGeometry
  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(indices);
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  
  // Calcular normais corretas para smooth shading
  geometry.computeVertexNormals();
  
  // Aplicar suavização adicional para superfície TechFeet
  const smoothingIterations = 5;
  for (let iter = 0; iter < smoothingIterations; iter++) {
    geometry.computeVertexNormals();
  }
  
  return geometry;
}

/**
 * Cria o material TechFeet com acabamento profissional
 */
export function createTechFeetMaterial(customMaterial?: Partial<TechFeetMaterial>): THREE.MeshPhysicalMaterial {
  const defaultMaterial: TechFeetMaterial = {
    color: '#F5E6D3',        // Bege claro (como na imagem)
    roughness: 0.1,          // Superfície lisa
    metalness: 0.0,          // Não metálico
    clearcoat: 0.15,         // Coating sutil
    clearcoatRoughness: 0.03,// Coating liso
    sheen: 0.1,              // Brilho suave
    sheenColor: '#F8F8FF'    // Cor do brilho
  };
  
  const material = { ...defaultMaterial, ...customMaterial };
  
  return new THREE.MeshPhysicalMaterial({
    color: material.color,
    roughness: material.roughness,
    metalness: material.metalness,
    clearcoat: material.clearcoat,
    clearcoatRoughness: material.clearcoatRoughness,
    sheen: material.sheen,
    sheenColor: material.sheenColor,
    transparent: false,
    opacity: 1.0
  });
}

/**
 * Utilitário para criar uma palmilha TechFeet completa
 */
export function createTechFeetInsole(options: TechFeetInsoleOptions, customMaterial?: Partial<TechFeetMaterial>) {
  const geometry = createTechFeetGeometry(options);
  const material = createTechFeetMaterial(customMaterial);
  
  return {
    geometry,
    material,
    shape: createTechFeetShape(options)
  };
}

/**
 * Configurações pré-definidas para diferentes tipos de palmilhas TechFeet
 */
export const TECHFEET_PRESETS = {
  standard: {
    enableArchSupport: true,
    shoeType: 'tenis' as const
  },
  sport: {
    enableArchSupport: true,
    shoeType: 'tenis' as const,
    customMaterial: {
      roughness: 0.15,
      clearcoat: 0.2
    }
  },
  formal: {
    enableArchSupport: false,
    shoeType: 'sapato-masculino' as const,
    customMaterial: {
      roughness: 0.05,
      clearcoat: 0.25,
      sheen: 0.15
    }
  },
  casual: {
    enableArchSupport: true,
    shoeType: 'chinelo' as const,
    customMaterial: {
      roughness: 0.2,
      clearcoat: 0.1
    }
  }
};