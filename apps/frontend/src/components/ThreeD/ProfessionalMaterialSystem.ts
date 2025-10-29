import * as THREE from 'three';

export interface MaterialConfig {
  color: string;
  roughness: number;
  metalness: number;
  transparent?: boolean;
  opacity?: number;
  emissive?: string;
  emissiveIntensity?: number;
  clearcoat?: number;
  clearcoatRoughness?: number;
}

export class ProfessionalMaterialSystem {
  private materials: Map<string, THREE.MeshPhysicalMaterial> = new Map();
  private envMap: THREE.Texture | null = null;

  constructor() {
    this.initializeMaterials();
  }

  /**
   * Inicializa os materiais padrão
   */
  private initializeMaterials(): void {
    // Material da palmilha base - cor mais escura
    this.createMaterial('insole_base', {
      color: '#505050',
      roughness: 0.4,
      metalness: 0.05,
      clearcoat: 0.1,
      clearcoatRoughness: 0.1
    });

    // Material para suporte de arco
    this.createMaterial('arch_support', {
      color: '#4a90e2',
      roughness: 0.2,
      metalness: 0.1,
      transparent: true,
      opacity: 0.9
    });

    // Material para almofadas
    this.createMaterial('cushion', {
      color: '#e74c3c',
      roughness: 0.4,
      metalness: 0.0,
      transparent: true,
      opacity: 0.8
    });

    // Material para cunhas
    this.createMaterial('wedge', {
      color: '#f39c12',
      roughness: 0.25,
      metalness: 0.05,
      clearcoat: 0.2,
      clearcoatRoughness: 0.05
    });

    // Material para elevação de calcâneo
    this.createMaterial('heel_lift', {
      color: '#9b59b6',
      roughness: 0.3,
      metalness: 0.1,
      transparent: true,
      opacity: 0.85
    });

    // Material para apoio metatarsal
    this.createMaterial('metatarsal_pad', {
      color: '#2ecc71',
      roughness: 0.35,
      metalness: 0.0,
      transparent: true,
      opacity: 0.8
    });

    // Material para correção postural
    this.createMaterial('postural_correction', {
      color: '#34495e',
      roughness: 0.2,
      metalness: 0.15,
      emissive: '#2c3e50',
      emissiveIntensity: 0.1
    });

    // Material selecionado/destacado
    this.createMaterial('selected', {
      color: '#00bcd4',
      roughness: 0.1,
      metalness: 0.3,
      emissive: '#006064',
      emissiveIntensity: 0.2,
      clearcoat: 0.8,
      clearcoatRoughness: 0.1
    });

    // Material wireframe
    this.createMaterial('wireframe', {
      color: '#ffffff',
      roughness: 1.0,
      metalness: 0.0,
      transparent: true,
      opacity: 0.3
    });
  }

  /**
   * Cria um material com as configurações especificadas
   */
  public createMaterial(name: string, config: MaterialConfig): THREE.MeshPhysicalMaterial {
    const material = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(config.color),
      roughness: config.roughness,
      metalness: config.metalness,
      transparent: config.transparent || false,
      opacity: config.opacity || 1.0,
      side: THREE.DoubleSide,
      
      // Propriedades físicas avançadas
      clearcoat: config.clearcoat || 0.0,
      clearcoatRoughness: config.clearcoatRoughness || 0.0,
      
      // Emissão
      emissive: config.emissive ? new THREE.Color(config.emissive) : new THREE.Color(0x000000),
      emissiveIntensity: config.emissiveIntensity || 0.0,
      
      // Mapa de ambiente
      envMap: this.envMap,
      envMapIntensity: 1.0,
      
      // Outras propriedades
      flatShading: false,
      wireframe: false
    });

    this.materials.set(name, material);
    return material;
  }

  /**
   * Obtém um material por nome
   */
  public getMaterial(name: string): THREE.MeshPhysicalMaterial | undefined {
    return this.materials.get(name);
  }

  /**
   * Obtém uma cópia de um material
   */
  public getMaterialClone(name: string): THREE.MeshPhysicalMaterial | undefined {
    const material = this.materials.get(name);
    return material ? material.clone() : undefined;
  }

  /**
   * Define o mapa de ambiente para todos os materiais
   */
  public setEnvironmentMap(envMap: THREE.Texture): void {
    this.envMap = envMap;
    
    this.materials.forEach(material => {
      material.envMap = envMap;
      material.needsUpdate = true;
    });
  }

  /**
   * Cria material baseado no tipo de elemento ortopédico
   */
  public getMaterialForElement(elementType: string, shoreValue?: number): THREE.MeshPhysicalMaterial {
    let baseMaterialName = 'cushion';
    
    // Selecionar material base por tipo
    switch (elementType.toLowerCase()) {
      case 'arch_support':
      case 'suporte_arco':
        baseMaterialName = 'arch_support';
        break;
      case 'heel_lift':
      case 'elevacao_calcaneo':
        baseMaterialName = 'heel_lift';
        break;
      case 'metatarsal_pad':
      case 'apoio_metatarsal':
        baseMaterialName = 'metatarsal_pad';
        break;
      case 'wedge':
      case 'cunha':
        baseMaterialName = 'wedge';
        break;
      case 'postural_correction':
      case 'correcao_postural':
        baseMaterialName = 'postural_correction';
        break;
      default:
        baseMaterialName = 'cushion';
    }
    
    const material = this.getMaterialClone(baseMaterialName);
    if (!material) return this.getMaterial('cushion')!;
    
    // Ajustar cor baseada na dureza Shore
    if (shoreValue !== undefined) {
      const color = this.getColorByShoreValue(shoreValue);
      material.color.setHex(color);
    }
    
    return material;
  }

  /**
   * Determina cor baseada no valor Shore
   */
  private getColorByShoreValue(shoreValue: number): number {
    // Escala de cores: Verde (macio) -> Amarelo -> Laranja -> Vermelho (rígido)
    if (shoreValue < 25) return 0x4CAF50;  // Verde - muito macio
    if (shoreValue < 35) return 0x8BC34A;  // Verde claro - macio
    if (shoreValue < 45) return 0xFFC107;  // Amarelo - médio
    if (shoreValue < 55) return 0xFF9800;  // Laranja - rígido
    return 0xF44336;                       // Vermelho - muito rígido
  }

  /**
   * Cria material para dados de pressão
   */
  public createPressureMaterial(pressure: number, maxPressure: number): THREE.MeshPhysicalMaterial {
    const normalized = pressure / maxPressure;
    
    // Mapa de cores para pressão
    let color: number;
    if (normalized < 0.25) {
      color = 0x0000FF; // Azul - baixa pressão
    } else if (normalized < 0.5) {
      color = 0x00FF00; // Verde - pressão normal
    } else if (normalized < 0.75) {
      color = 0xFFFF00; // Amarelo - pressão alta
    } else {
      color = 0xFF0000; // Vermelho - pressão muito alta
    }
    
    return new THREE.MeshPhysicalMaterial({
      color: color,
      roughness: 0.3,
      metalness: 0.0,
      transparent: true,
      opacity: 0.6 + normalized * 0.4,
      emissive: color,
      emissiveIntensity: normalized * 0.2
    });
  }

  /**
   * Atualiza propriedades de um material
   */
  public updateMaterial(name: string, updates: Partial<MaterialConfig>): void {
    const material = this.materials.get(name);
    if (!material) return;
    
    if (updates.color) material.color.set(updates.color);
    if (updates.roughness !== undefined) material.roughness = updates.roughness;
    if (updates.metalness !== undefined) material.metalness = updates.metalness;
    if (updates.transparent !== undefined) material.transparent = updates.transparent;
    if (updates.opacity !== undefined) material.opacity = updates.opacity;
    if (updates.emissive) material.emissive.set(updates.emissive);
    if (updates.emissiveIntensity !== undefined) material.emissiveIntensity = updates.emissiveIntensity;
    if (updates.clearcoat !== undefined) material.clearcoat = updates.clearcoat;
    if (updates.clearcoatRoughness !== undefined) material.clearcoatRoughness = updates.clearcoatRoughness;
    
    material.needsUpdate = true;
  }

  /**
   * Cria material animado para demonstrações
   */
  public createAnimatedMaterial(baseName: string): THREE.MeshPhysicalMaterial {
    const material = this.getMaterialClone(baseName);
    if (!material) return this.getMaterial('insole_base')!;
    
    // Adicionar propriedades animáveis
    material.userData.isAnimated = true;
    material.userData.animationTime = 0;
    
    return material;
  }

  /**
   * Atualiza materiais animados
   */
  public updateAnimatedMaterials(deltaTime: number): void {
    this.materials.forEach(material => {
      if (material.userData.isAnimated) {
        material.userData.animationTime += deltaTime;
        
        // Animação sutil de emissão
        const pulse = Math.sin(material.userData.animationTime * 2) * 0.1 + 0.1;
        material.emissiveIntensity = pulse;
      }
    });
  }

  /**
   * Aplica tema de cores
   */
  public applyColorTheme(theme: 'medical' | 'vibrant' | 'monochrome'): void {
    switch (theme) {
      case 'medical':
        this.updateMaterial('insole_base', { color: '#f8f9fa' });
        this.updateMaterial('arch_support', { color: '#007bff' });
        this.updateMaterial('cushion', { color: '#dc3545' });
        this.updateMaterial('wedge', { color: '#ffc107' });
        break;
        
      case 'vibrant':
        this.updateMaterial('insole_base', { color: '#ffffff' });
        this.updateMaterial('arch_support', { color: '#ff6b6b' });
        this.updateMaterial('cushion', { color: '#4ecdc4' });
        this.updateMaterial('wedge', { color: '#45b7d1' });
        break;
        
      case 'monochrome':
        this.updateMaterial('insole_base', { color: '#e9ecef' });
        this.updateMaterial('arch_support', { color: '#6c757d' });
        this.updateMaterial('cushion', { color: '#495057' });
        this.updateMaterial('wedge', { color: '#343a40' });
        break;
    }
  }

  /**
   * Exporta configurações de materiais
   */
  public exportMaterialConfig(): Record<string, MaterialConfig> {
    const config: Record<string, MaterialConfig> = {};
    
    this.materials.forEach((material, name) => {
      config[name] = {
        color: `#${material.color.getHexString()}`,
        roughness: material.roughness,
        metalness: material.metalness,
        transparent: material.transparent,
        opacity: material.opacity,
        emissive: `#${material.emissive.getHexString()}`,
        emissiveIntensity: material.emissiveIntensity,
        clearcoat: material.clearcoat,
        clearcoatRoughness: material.clearcoatRoughness
      };
    });
    
    return config;
  }

  /**
   * Importa configurações de materiais
   */
  public importMaterialConfig(config: Record<string, MaterialConfig>): void {
    Object.entries(config).forEach(([name, materialConfig]) => {
      if (this.materials.has(name)) {
        this.updateMaterial(name, materialConfig);
      } else {
        this.createMaterial(name, materialConfig);
      }
    });
  }

  /**
   * Limpa recursos
   */
  public dispose(): void {
    this.materials.forEach(material => {
      material.dispose();
    });
    this.materials.clear();
    
    if (this.envMap) {
      this.envMap.dispose();
    }
  }
}