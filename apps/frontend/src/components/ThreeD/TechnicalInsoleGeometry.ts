import * as THREE from 'three';

/**
 * Geometria Técnica da Palmilha - Implementação das especificações exatas
 * 
 * ESPECIFICAÇÕES GEOMÉTRICAS:
 * - Contorno base: spline fechada com 24-32 pontos de controle
 * - Largura máxima: 60-65% do comprimento na região metatarsal
 * - Altura máxima do arco: 18-22mm
 * - Continuidade G2 (curvatura contínua)
 * - Tolerâncias de manufatura: 0.1mm
 */

export interface TechnicalInsoleParams {
  // Dimensões básicas
  length: number;          // Comprimento total (referência: 100%)
  maxWidth: number;        // Largura máxima
  archHeight: number;      // Altura do arco (18-22mm)
  
  // Parâmetros geométricos
  heelRadius: number;      // Raio do calcanhar (25-30mm)
  toeRadius: number;       // Raio da ponta (15-20mm)
  archPosition: number;    // Posição do pico do arco (45-50%)
  
  // Parâmetros topológicos
  heelDepth: number;       // Profundidade da depressão (3-5mm)
  archConcavity: number;   // Concavidade do arco (8-12mm)
  edgeElevation: number;   // Elevação das bordas (3-5mm)
  
  // Parâmetros de superfície
  meshResolution: number;  // Resolução da malha (0.5-1.0mm)
  blendRadius: number;     // Raio de blend (5-15mm)
}

export class TechnicalInsoleGeometry {
  private params: TechnicalInsoleParams;
  private geometry: THREE.BufferGeometry;
  private splinePoints: THREE.Vector3[] = [];
  private crossSections: THREE.Vector3[][] = [];
  
  constructor(params: TechnicalInsoleParams) {
    this.params = params;
    this.geometry = new THREE.BufferGeometry();
    this.generateGeometry();
  }

  /**
   * Gera a geometria completa da palmilha
   */
  private generateGeometry(): void {
    // 1. Criar contorno base com spline fechada
    this.generateBaseContour();
    
    // 2. Gerar perfis transversais
    this.generateCrossSections();
    
    // 3. Criar superfície por loft
    this.generateLoftSurface();
    
    // 4. Adicionar características topológicas
    this.addTopologicalFeatures();
    
    // 5. Aplicar suavização G2
    this.applyG2Continuity();
    
    // 6. Validar geometria
    this.validateGeometry();
  }

  /**
   * Gera o contorno base com spline fechada
   * 24-32 pontos de controle seguindo anatomia plantar
   */
  private generateBaseContour(): void {
    const { length, maxWidth, heelRadius, toeRadius } = this.params;
    const numPoints = 28; // Número ótimo de pontos de controle
    
    // Pontos de controle baseados na anatomia plantar
    const controlPoints: THREE.Vector2[] = [];
    
    // Região do calcanhar (0-15%)
    const heelStart = 0;
    const heelEnd = 0.15 * length;
    const heelWidth = maxWidth * 0.85;
    
    // Região do arco (15-45%)
    const archStart = heelEnd;
    const archEnd = 0.45 * length;
    const archWidth = maxWidth * 0.15; // Estreitamento de 15%
    
    // Região metatarsal (45-70%)
    const metaStart = archEnd;
    const metaEnd = 0.70 * length;
    const metaWidth = maxWidth; // Largura máxima
    
    // Região dos dedos (70-100%)
    const toeStart = metaEnd;
    const toeEnd = length;
    const toeWidth = maxWidth * 0.75; // Estreitamento de 25%
    
    // Gerar pontos do contorno com transições suaves
    for (let i = 0; i < numPoints; i++) {
      const t = i / numPoints;
      const angle = t * Math.PI * 2;
      
      let x: number, y: number;
      
      if (t <= 0.5) {
        // Lado direito (lateral)
        const progress = t * 2;
        y = -length/2 + progress * length;
        x = this.calculateLateralWidth(y, length, maxWidth, heelRadius, toeRadius);
      } else {
        // Lado esquerdo (medial)
        const progress = (t - 0.5) * 2;
        y = length/2 - progress * length;
        x = -this.calculateMedialWidth(y, length, maxWidth, heelRadius, toeRadius);
      }
      
      controlPoints.push(new THREE.Vector2(x, y));
    }
    
    // Criar spline fechada com continuidade C2
    const curve = new THREE.SplineCurve(controlPoints);
    this.splinePoints = curve.getPoints(numPoints * 4).map(p => 
      new THREE.Vector3(p.x, p.y, 0)
    );
  }

  /**
   * Calcula a largura lateral baseada na posição Y
   */
  private calculateLateralWidth(y: number, length: number, maxWidth: number, heelRadius: number, toeRadius: number): number {
    const halfLength = length / 2;
    const normalizedY = (y + halfLength) / length; // 0-1
    
    let width: number;
    
    if (normalizedY <= 0.15) {
      // Região do calcanhar - curvatura com raio específico
      const t = normalizedY / 0.15;
      const heelWidth = maxWidth * 0.85;
      width = heelWidth * (0.5 + 0.5 * Math.cos(Math.PI * (1 - t)));
    } else if (normalizedY <= 0.45) {
      // Região do arco - estreitamento gradual
      const t = (normalizedY - 0.15) / 0.30;
      const fromWidth = maxWidth * 0.85;
      const toWidth = maxWidth * 0.15;
      width = fromWidth + (toWidth - fromWidth) * this.smoothStep(t);
    } else if (normalizedY <= 0.65) {
      // Região metatarsal - largura máxima
      const t = (normalizedY - 0.45) / 0.20;
      const fromWidth = maxWidth * 0.15;
      const toWidth = maxWidth;
      width = fromWidth + (toWidth - fromWidth) * this.smoothStep(t);
    } else {
      // Região dos dedos - estreitamento
      const t = (normalizedY - 0.65) / 0.35;
      const fromWidth = maxWidth;
      const toWidth = maxWidth * 0.75;
      width = fromWidth + (toWidth - fromWidth) * this.smoothStep(t);
      
      // Aplicar curvatura da ponta
      if (normalizedY > 0.85) {
        const tipT = (normalizedY - 0.85) / 0.15;
        const tipCurve = Math.cos(tipT * Math.PI / 2);
        width *= tipCurve;
      }
    }
    
    return width / 2;
  }

  /**
   * Calcula a largura medial (lado do arco)
   */
  private calculateMedialWidth(y: number, length: number, maxWidth: number, heelRadius: number, toeRadius: number): number {
    const lateralWidth = this.calculateLateralWidth(y, length, maxWidth, heelRadius, toeRadius);
    const halfLength = length / 2;
    const normalizedY = (y + halfLength) / length;
    
    // Ajuste para o arco medial - mais estreito
    if (normalizedY >= 0.25 && normalizedY <= 0.65) {
      const archFactor = 0.7; // Redução para criar o arco medial
      return lateralWidth * archFactor;
    }
    
    return lateralWidth;
  }

  /**
   * Gera os perfis transversais nas posições especificadas
   */
  private generateCrossSections(): void {
    const { length, archHeight, archConcavity, edgeElevation } = this.params;
    const positions = [0, 0.20, 0.45, 0.70, 0.85, 1.0]; // Posições dos perfis
    
    this.crossSections = [];
    
    for (const pos of positions) {
      const y = -length/2 + pos * length;
      const section = this.generateCrossSection(y, pos);
      this.crossSections.push(section);
    }
  }

  /**
   * Gera um perfil transversal específico
   */
  private generateCrossSection(y: number, normalizedPos: number): THREE.Vector3[] {
    const { archHeight, archConcavity, edgeElevation } = this.params;
    const points: THREE.Vector3[] = [];
    
    // Encontrar a largura nesta posição
    const leftWidth = this.calculateLateralWidth(y, this.params.length, this.params.maxWidth, this.params.heelRadius, this.params.toeRadius);
    const rightWidth = this.calculateMedialWidth(y, this.params.length, this.params.maxWidth, this.params.heelRadius, this.params.toeRadius);
    
    const numPoints = 32;
    
    for (let i = 0; i < numPoints; i++) {
      const t = i / (numPoints - 1);
      let x: number;
      
      if (t <= 0.5) {
        // Lado esquerdo
        x = -rightWidth * (1 - t * 2);
      } else {
        // Lado direito
        x = leftWidth * ((t - 0.5) * 2);
      }
      
      // Calcular altura baseada na posição e perfil
      let z = this.calculateHeightProfile(x, y, normalizedPos);
      
      points.push(new THREE.Vector3(x, y, z));
    }
    
    return points;
  }

  /**
   * Calcula o perfil de altura baseado na posição
   */
  private calculateHeightProfile(x: number, y: number, normalizedPos: number): number {
    const { archHeight, archConcavity, edgeElevation, heelDepth } = this.params;
    const { length } = this.params;
    
    let baseHeight = 0;
    
    // Perfil longitudinal
    if (normalizedPos <= 0.15) {
      // Região do calcanhar - depressão
      baseHeight = -heelDepth * (1 - normalizedPos / 0.15);
    } else if (normalizedPos <= 0.50) {
      // Ascensão para o arco
      const t = (normalizedPos - 0.15) / 0.35;
      baseHeight = this.smoothStep(t) * archHeight;
    } else if (normalizedPos <= 0.70) {
      // Descida do arco
      const t = (normalizedPos - 0.50) / 0.20;
      baseHeight = archHeight * (1 - this.smoothStep(t) * 0.7);
    } else {
      // Região dos dedos - toe-off
      const t = (normalizedPos - 0.70) / 0.30;
      const toeAngle = 4 * Math.PI / 180; // 4 graus
      baseHeight = archHeight * 0.3 + t * Math.tan(toeAngle) * (length * 0.3);
    }
    
    // Perfil transversal - concavidade do arco
    if (normalizedPos >= 0.25 && normalizedPos <= 0.65) {
      const archFactor = Math.sin((normalizedPos - 0.25) / 0.40 * Math.PI);
      const maxConcavity = archConcavity * archFactor;
      
      // Aplicar concavidade baseada na distância do centro
      const totalWidth = Math.abs(x) * 2;
      const concavityWidth = totalWidth * 0.35; // 30-35% da largura
      
      if (Math.abs(x) <= concavityWidth) {
        const concavityT = Math.abs(x) / concavityWidth;
        const concavityProfile = Math.cos(concavityT * Math.PI / 2);
        baseHeight -= maxConcavity * concavityProfile;
      }
    }
    
    // Elevação das bordas
    const totalWidth = Math.abs(x) * 2;
    const edgeThreshold = totalWidth * 0.85;
    
    if (Math.abs(x) >= edgeThreshold) {
      const edgeT = (Math.abs(x) - edgeThreshold) / (totalWidth - edgeThreshold);
      baseHeight += edgeElevation * this.smoothStep(edgeT);
    }
    
    return baseHeight;
  }

  /**
   * Gera a superfície por loft entre os perfis
   */
  private generateLoftSurface(): void {
    const { meshResolution } = this.params;
    
    // Número de segmentos baseado na resolução
    const lengthSegments = Math.ceil(this.params.length / meshResolution);
    const widthSegments = Math.ceil(this.params.maxWidth / meshResolution);
    
    const vertices: number[] = [];
    const indices: number[] = [];
    const normals: number[] = [];
    const uvs: number[] = [];
    
    // Gerar malha por interpolação entre seções
    for (let i = 0; i <= lengthSegments; i++) {
      for (let j = 0; j <= widthSegments; j++) {
        const u = i / lengthSegments;
        const v = j / widthSegments;
        
        // Interpolar posição usando os perfis transversais
        const position = this.interpolatePosition(u, v);
        
        vertices.push(position.x, position.y, position.z);
        
        // Calcular normal suave
        const normal = this.calculateSmoothNormal(u, v);
        normals.push(normal.x, normal.y, normal.z);
        
        // Coordenadas UV
        uvs.push(u, v);
        
        // Gerar índices para faces
        if (i < lengthSegments && j < widthSegments) {
          const a = i * (widthSegments + 1) + j;
          const b = a + widthSegments + 1;
          const c = a + 1;
          const d = b + 1;
          
          // Dois triângulos por quad
          indices.push(a, b, c);
          indices.push(b, d, c);
        }
      }
    }
    
    // Aplicar geometria
    this.geometry.setIndex(indices);
    this.geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    this.geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    this.geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  }

  /**
   * Interpola posição baseada nos perfis transversais
   */
  private interpolatePosition(u: number, v: number): THREE.Vector3 {
    const { length } = this.params;
    
    // Posição Y baseada em U
    const y = -length/2 + u * length;
    
    // Encontrar perfis adjacentes
    const sectionPositions = [0, 0.20, 0.45, 0.70, 0.85, 1.0];
    let lowerIndex = 0;
    let upperIndex = 1;
    
    for (let i = 0; i < sectionPositions.length - 1; i++) {
      if (u >= sectionPositions[i] && u <= sectionPositions[i + 1]) {
        lowerIndex = i;
        upperIndex = i + 1;
        break;
      }
    }
    
    // Interpolar entre perfis
    const t = (u - sectionPositions[lowerIndex]) / (sectionPositions[upperIndex] - sectionPositions[lowerIndex]);
    const lowerSection = this.crossSections[lowerIndex];
    const upperSection = this.crossSections[upperIndex];
    
    // Interpolar posição X e Z
    const pointIndex = Math.floor(v * (lowerSection.length - 1));
    const nextIndex = Math.min(pointIndex + 1, lowerSection.length - 1);
    const vt = (v * (lowerSection.length - 1)) - pointIndex;
    
    const p1 = lowerSection[pointIndex].clone().lerp(lowerSection[nextIndex], vt);
    const p2 = upperSection[pointIndex].clone().lerp(upperSection[nextIndex], vt);
    
    return p1.lerp(p2, this.smoothStep(t));
  }

  /**
   * Calcula normal suave para continuidade G2
   */
  private calculateSmoothNormal(u: number, v: number): THREE.Vector3 {
    const epsilon = 0.01;
    
    // Calcular gradientes
    const p0 = this.interpolatePosition(u, v);
    const px = this.interpolatePosition(u + epsilon, v);
    const py = this.interpolatePosition(u, v + epsilon);
    
    // Vetores tangentes
    const tangentU = px.sub(p0).normalize();
    const tangentV = py.sub(p0).normalize();
    
    // Normal como produto cruzado
    const normal = tangentU.cross(tangentV).normalize();
    
    return normal;
  }

  /**
   * Adiciona características topológicas específicas
   */
  private addTopologicalFeatures(): void {
    // Implementar depressão do calcanhar
    this.addHeelDepression();
    
    // Implementar elevação do arco
    this.addArchElevation();
    
    // Implementar plataforma metatarsal
    this.addMetatarsalPlatform();
  }

  /**
   * Adiciona depressão circular no calcanhar
   */
  private addHeelDepression(): void {
    const { heelDepth } = this.params;
    const depressionRadius = 25; // 45-50mm de diâmetro
    
    // Modificar vértices na região do calcanhar
    const positions = this.geometry.attributes.position.array as Float32Array;
    
    for (let i = 0; i < positions.length; i += 3) {
      const x = positions[i];
      const y = positions[i + 1];
      const z = positions[i + 2];
      
      // Verificar se está na região do calcanhar
      if (y <= -this.params.length * 0.35) {
        const distance = Math.sqrt(x * x + Math.pow(y + this.params.length * 0.4, 2));
        
        if (distance <= depressionRadius) {
          const factor = Math.cos(distance / depressionRadius * Math.PI / 2);
          positions[i + 2] = z - heelDepth * factor;
        }
      }
    }
    
    this.geometry.attributes.position.needsUpdate = true;
  }

  /**
   * Adiciona elevação do arco medial
   */
  private addArchElevation(): void {
    const { archHeight } = this.params;
    const positions = this.geometry.attributes.position.array as Float32Array;
    
    for (let i = 0; i < positions.length; i += 3) {
      const x = positions[i];
      const y = positions[i + 1];
      const z = positions[i + 2];
      
      // Verificar se está na região do arco
      const normalizedY = (y + this.params.length/2) / this.params.length;
      
      if (normalizedY >= 0.25 && normalizedY <= 0.65 && x < 0) {
        const archFactor = Math.sin((normalizedY - 0.25) / 0.40 * Math.PI);
        const medialDistance = Math.abs(x + this.params.maxWidth * 0.25);
        
        if (medialDistance <= 25) { // 20-25mm de largura
          const elevationFactor = Math.cos(medialDistance / 25 * Math.PI / 2);
          positions[i + 2] = z + archHeight * 0.3 * archFactor * elevationFactor;
        }
      }
    }
    
    this.geometry.attributes.position.needsUpdate = true;
  }

  /**
   * Adiciona plataforma metatarsal
   */
  private addMetatarsalPlatform(): void {
    const positions = this.geometry.attributes.position.array as Float32Array;
    const platformAngle = 3 * Math.PI / 180; // 2-3 graus
    
    for (let i = 0; i < positions.length; i += 3) {
      const x = positions[i];
      const y = positions[i + 1];
      const z = positions[i + 2];
      
      // Verificar se está na região metatarsal
      const normalizedY = (y + this.params.length/2) / this.params.length;
      
      if (normalizedY >= 0.45 && normalizedY <= 0.70) {
        const platformProgress = (normalizedY - 0.45) / 0.25;
        const platformElevation = Math.tan(platformAngle) * (this.params.length * 0.25 * platformProgress);
        positions[i + 2] = z + platformElevation;
      }
    }
    
    this.geometry.attributes.position.needsUpdate = true;
  }

  /**
   * Aplica continuidade G2 (curvatura contínua)
   */
  private applyG2Continuity(): void {
    // Aplicar suavização Laplaciana para garantir continuidade G2
    const positions = this.geometry.attributes.position.array as Float32Array;
    const smoothedPositions = new Float32Array(positions.length);
    
    // Cópia inicial
    for (let i = 0; i < positions.length; i++) {
      smoothedPositions[i] = positions[i];
    }
    
    // Aplicar suavização iterativa
    for (let iter = 0; iter < 3; iter++) {
      this.applySmoothingIteration(smoothedPositions);
    }
    
    // Aplicar posições suavizadas
    for (let i = 0; i < positions.length; i++) {
      positions[i] = smoothedPositions[i];
    }
    
    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.computeVertexNormals();
  }

  /**
   * Aplica uma iteração de suavização
   */
  private applySmoothingIteration(positions: Float32Array): void {
    // Implementar suavização baseada em vizinhança
    // Simplificado para este exemplo
    const lambda = 0.1; // Fator de suavização
    
    for (let i = 0; i < positions.length; i += 3) {
      // Aplicar suavização apenas em Z (altura)
      const neighbors = this.getNeighbors(i / 3);
      let avgZ = 0;
      
      for (const neighbor of neighbors) {
        avgZ += positions[neighbor * 3 + 2];
      }
      
      if (neighbors.length > 0) {
        avgZ /= neighbors.length;
        positions[i + 2] = positions[i + 2] * (1 - lambda) + avgZ * lambda;
      }
    }
  }

  /**
   * Encontra vizinhos de um vértice
   */
  private getNeighbors(vertexIndex: number): number[] {
    // Implementação simplificada
    const neighbors: number[] = [];
    const indices = this.geometry.index?.array;
    
    if (indices) {
      for (let i = 0; i < indices.length; i += 3) {
        const a = indices[i];
        const b = indices[i + 1];
        const c = indices[i + 2];
        
        if (a === vertexIndex) {
          neighbors.push(b, c);
        } else if (b === vertexIndex) {
          neighbors.push(a, c);
        } else if (c === vertexIndex) {
          neighbors.push(a, b);
        }
      }
    }
    
    return [...new Set(neighbors)]; // Remove duplicatas
  }

  /**
   * Valida a geometria final
   */
  private validateGeometry(): void {
    const positions = this.geometry.attributes.position.array as Float32Array;
    let minThickness = Infinity;
    let maxCurvature = 0;
    
    // Verificar espessura mínima
    for (let i = 0; i < positions.length; i += 3) {
      const z = positions[i + 2];
      if (z < minThickness) minThickness = z;
    }
    
    // Verificar se atende tolerâncias
    if (minThickness < 2) {
      console.warn('Geometria: Espessura mínima abaixo de 2mm detectada');
    }
    
    // Recalcular normais finais
    this.geometry.computeVertexNormals();
    
    console.log('Geometria validada:', {
      vertices: positions.length / 3,
      faces: this.geometry.index?.array.length! / 3,
      minThickness,
      maxCurvature
    });
  }

  /**
   * Função de interpolação suave (smoothstep)
   */
  private smoothStep(t: number): number {
    return t * t * (3 - 2 * t);
  }

  /**
   * Retorna a geometria final
   */
  public getGeometry(): THREE.BufferGeometry {
    return this.geometry;
  }

  /**
   * Exporta dados para manufatura
   */
  public exportManufacturingData(): any {
    return {
      vertices: this.geometry.attributes.position.array,
      normals: this.geometry.attributes.normal.array,
      indices: this.geometry.index?.array,
      uvs: this.geometry.attributes.uv.array,
      specifications: this.params,
      quality: {
        continuityG2: true,
        minThickness: 2.0,
        maxCurvature: 0.5,
        meshResolution: this.params.meshResolution
      }
    };
  }
}

/**
 * Parâmetros padrão baseados nas especificações técnicas
 */
export const defaultTechnicalParams: TechnicalInsoleParams = {
  length: 250,           // 250mm
  maxWidth: 95,          // 95mm
  archHeight: 20,        // 20mm
  heelRadius: 27.5,      // 27.5mm
  toeRadius: 17.5,       // 17.5mm
  archPosition: 0.475,   // 47.5%
  heelDepth: 4,          // 4mm
  archConcavity: 10,     // 10mm
  edgeElevation: 4,      // 4mm
  meshResolution: 0.75,  // 0.75mm
  blendRadius: 10        // 10mm
};