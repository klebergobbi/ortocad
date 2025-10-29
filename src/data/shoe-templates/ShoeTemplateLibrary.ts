import * as THREE from 'three';
import { ShoeTemplate, ShoeType, InsoleGeometry, ShoeCharacteristics, MaterialType, FlexZone } from '../../types/orthopedic';

export class ShoeTemplateLibrary {
  private templates: Map<string, ShoeTemplate> = new Map();

  constructor() {
    this.initializeDefaultTemplates();
  }

  /**
   * Get all available templates
   */
  getAllTemplates(): ShoeTemplate[] {
    return Array.from(this.templates.values());
  }

  /**
   * Get templates by type
   */
  getTemplatesByType(type: ShoeType): ShoeTemplate[] {
    return Array.from(this.templates.values()).filter(template => template.type === type);
  }

  /**
   * Get template by ID
   */
  getTemplate(id: string): ShoeTemplate | undefined {
    return this.templates.get(id);
  }

  /**
   * Add custom template
   */
  addTemplate(template: ShoeTemplate): void {
    this.templates.set(template.id, template);
  }

  /**
   * Generate sized geometry for a template
   */
  generateSizedGeometry(template: ShoeTemplate, size: number): THREE.BufferGeometry {
    const baseGeometry = template.geometry.baseShape.clone();
    
    // Calculate scale factor based on size
    const scaleFactor = this.calculateScaleFactor(size, template.sizes.system);
    
    // Apply scaling
    baseGeometry.scale(scaleFactor.x, scaleFactor.y, scaleFactor.z);
    
    // Apply thickness mapping
    this.applyThicknessMapping(baseGeometry, template.geometry.thicknessMap, scaleFactor.y);
    
    return baseGeometry;
  }

  /**
   * Convert between size systems
   */
  convertSize(size: number, fromSystem: string, toSystem: string): number {
    // Conversion table (approximate)
    const conversions: Record<string, Record<string, (size: number) => number>> = {
      'BR': {
        'US': (br) => br - 2,
        'EU': (br) => br + 1,
        'UK': (br) => br - 3
      },
      'US': {
        'BR': (us) => us + 2,
        'EU': (us) => us + 3,
        'UK': (us) => us - 1
      },
      'EU': {
        'BR': (eu) => eu - 1,
        'US': (eu) => eu - 3,
        'UK': (eu) => eu - 4
      },
      'UK': {
        'BR': (uk) => uk + 3,
        'US': (uk) => uk + 1,
        'EU': (uk) => uk + 4
      }
    };

    if (fromSystem === toSystem) return size;
    
    const converter = conversions[fromSystem]?.[toSystem];
    return converter ? Math.round(converter(size) * 2) / 2 : size; // Round to nearest 0.5
  }

  /**
   * Get recommended templates for patient profile
   */
  getRecommendedTemplates(
    gender: 'male' | 'female' | 'child',
    activityLevel: 'sedentary' | 'moderate' | 'active' | 'very_active',
    conditions?: string[]
  ): ShoeTemplate[] {
    let templates = this.getAllTemplates().filter(t => 
      t.gender === gender || t.gender === 'unisex'
    );

    // Filter by activity level
    switch (activityLevel) {
      case 'sedentary':
        templates = templates.filter(t => 
          t.type === ShoeType.DRESS_SHOE || 
          t.type === ShoeType.THERAPEUTIC_SLIPPER ||
          t.characteristics.therapeutic
        );
        break;
      case 'very_active':
        templates = templates.filter(t => 
          t.type === ShoeType.SNEAKER || 
          t.type === ShoeType.SOCCER_CLEAT
        );
        break;
    }

    // Filter by conditions
    if (conditions?.includes('diabetic')) {
      templates = templates.filter(t => t.characteristics.diabeticFriendly);
    }

    return templates.slice(0, 6); // Return top 6 recommendations
  }

  /**
   * Create custom template based on foot scan
   */
  createCustomTemplate(
    footGeometry: THREE.BufferGeometry,
    preferences: Partial<ShoeCharacteristics>
  ): ShoeTemplate {
    // Analyze foot geometry
    const boundingBox = new THREE.Box3().setFromBufferAttribute(
      footGeometry.attributes.position as THREE.BufferAttribute
    );
    const footDimensions = boundingBox.getSize(new THREE.Vector3());

    // Create base insole shape from foot geometry
    const insoleGeometry = this.createInsoleFromFoot(footGeometry);
    
    // Apply preferences
    const characteristics: ShoeCharacteristics = {
      baseThickness: preferences.baseThickness || 8,
      archSupport: preferences.archSupport || 'medium',
      heelCup: preferences.heelCup || 'medium',
      toeBox: preferences.toeBox || 'rounded',
      materials: preferences.materials || [MaterialType.EVA],
      customizable: true,
      therapeutic: preferences.therapeutic || false,
      diabeticFriendly: preferences.diabeticFriendly || false
    };

    return {
      id: `custom_${Date.now()}`,
      type: ShoeType.CUSTOM,
      gender: 'unisex',
      sizes: {
        min: 35,
        max: 45,
        system: 'BR',
        available: [35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45]
      },
      geometry: {
        baseShape: insoleGeometry,
        thicknessMap: this.generateThicknessMap(insoleGeometry, characteristics.baseThickness),
        flexibilityZones: this.generateFlexibilityZones(insoleGeometry),
        materialProperties: this.getDefaultMaterialProperties(characteristics.materials[0])
      },
      characteristics,
      description: 'Custom template created from foot scan'
    };
  }

  // Private methods

  private initializeDefaultTemplates(): void {
    // Sneaker templates
    this.templates.set('sneaker_male', this.createSneakerTemplate('male'));
    this.templates.set('sneaker_female', this.createSneakerTemplate('female'));
    this.templates.set('sneaker_child', this.createSneakerTemplate('child'));

    // Dress shoe templates
    this.templates.set('dress_male', this.createDressShoeTemplate('male'));
    this.templates.set('dress_female', this.createDressShoeTemplate('female'));

    // Therapeutic slipper templates
    this.templates.set('therapeutic_unisex', this.createTherapeuticSlipperTemplate());

    // Sandal templates
    this.templates.set('sandal_unisex', this.createSandalTemplate());

    // Soccer cleat template
    this.templates.set('soccer_unisex', this.createSoccerCleatTemplate());

    // Ballet flat template
    this.templates.set('ballet_female', this.createBalletFlatTemplate());
  }

  private createSneakerTemplate(gender: 'male' | 'female' | 'child'): ShoeTemplate {
    const baseThickness = gender === 'child' ? 5 : 7;
    const sizes = this.getSizeRange(gender);

    return {
      id: `sneaker_${gender}`,
      type: ShoeType.SNEAKER,
      gender,
      sizes,
      geometry: {
        baseShape: this.createBasicInsoleShape('sneaker'),
        thicknessMap: this.createUniformThicknessMap(baseThickness),
        flexibilityZones: this.createSneakerFlexZones(),
        materialProperties: this.getDefaultMaterialProperties(MaterialType.EVA)
      },
      characteristics: {
        baseThickness,
        archSupport: 'medium',
        heelCup: 'medium',
        toeBox: 'rounded',
        materials: [MaterialType.EVA, MaterialType.TPU, MaterialType.MEMORY_FOAM],
        customizable: true,
        therapeutic: false,
        diabeticFriendly: false
      },
      thumbnail: '/assets/templates/sneaker.png',
      description: 'Versatile athletic shoe template with moderate arch support'
    };
  }

  private createDressShoeTemplate(gender: 'male' | 'female'): ShoeTemplate {
    return {
      id: `dress_${gender}`,
      type: ShoeType.DRESS_SHOE,
      gender,
      sizes: this.getSizeRange(gender),
      geometry: {
        baseShape: this.createBasicInsoleShape('dress'),
        thicknessMap: this.createUniformThicknessMap(4),
        flexibilityZones: this.createDressShoeFlexZones(),
        materialProperties: this.getDefaultMaterialProperties(MaterialType.CORK)
      },
      characteristics: {
        baseThickness: 4,
        archSupport: 'low',
        heelCup: 'shallow',
        toeBox: gender === 'male' ? 'square' : 'pointed',
        materials: [MaterialType.CORK, MaterialType.LATEX],
        customizable: true,
        therapeutic: false,
        diabeticFriendly: false
      },
      thumbnail: `/assets/templates/dress_${gender}.png`,
      description: 'Elegant dress shoe template with minimal profile'
    };
  }

  private createTherapeuticSlipperTemplate(): ShoeTemplate {
    return {
      id: 'therapeutic_unisex',
      type: ShoeType.THERAPEUTIC_SLIPPER,
      gender: 'unisex',
      sizes: {
        min: 35,
        max: 48,
        system: 'BR',
        available: [35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48]
      },
      geometry: {
        baseShape: this.createBasicInsoleShape('therapeutic'),
        thicknessMap: this.createUniformThicknessMap(12),
        flexibilityZones: this.createTherapeuticFlexZones(),
        materialProperties: this.getDefaultMaterialProperties(MaterialType.MEMORY_FOAM)
      },
      characteristics: {
        baseThickness: 12,
        archSupport: 'high',
        heelCup: 'extra_deep',
        toeBox: 'wide',
        materials: [MaterialType.MEMORY_FOAM, MaterialType.SILICONE],
        customizable: true,
        therapeutic: true,
        diabeticFriendly: true
      },
      thumbnail: '/assets/templates/therapeutic_slipper.png',
      description: 'Therapeutic slipper with maximum comfort and pressure relief'
    };
  }

  private createSandalTemplate(): ShoeTemplate {
    return {
      id: 'sandal_unisex',
      type: ShoeType.SANDAL,
      gender: 'unisex',
      sizes: this.getSizeRange('unisex'),
      geometry: {
        baseShape: this.createBasicInsoleShape('sandal'),
        thicknessMap: this.createUniformThicknessMap(6),
        flexibilityZones: this.createSandalFlexZones(),
        materialProperties: this.getDefaultMaterialProperties(MaterialType.CORK)
      },
      characteristics: {
        baseThickness: 6,
        archSupport: 'low',
        heelCup: 'shallow',
        toeBox: 'wide',
        materials: [MaterialType.CORK, MaterialType.EVA],
        customizable: true,
        therapeutic: false,
        diabeticFriendly: false
      },
      thumbnail: '/assets/templates/sandal.png',
      description: 'Open footwear template with breathable design'
    };
  }

  private createSoccerCleatTemplate(): ShoeTemplate {
    return {
      id: 'soccer_unisex',
      type: ShoeType.SOCCER_CLEAT,
      gender: 'unisex',
      sizes: this.getSizeRange('unisex'),
      geometry: {
        baseShape: this.createBasicInsoleShape('soccer'),
        thicknessMap: this.createUniformThicknessMap(5),
        flexibilityZones: this.createSoccerFlexZones(),
        materialProperties: this.getDefaultMaterialProperties(MaterialType.TPU)
      },
      characteristics: {
        baseThickness: 5,
        archSupport: 'high',
        heelCup: 'deep',
        toeBox: 'rounded',
        materials: [MaterialType.TPU, MaterialType.CARBON_FIBER],
        customizable: false,
        therapeutic: false,
        diabeticFriendly: false
      },
      thumbnail: '/assets/templates/soccer_cleat.png',
      description: 'Performance soccer cleat with enhanced stability'
    };
  }

  private createBalletFlatTemplate(): ShoeTemplate {
    return {
      id: 'ballet_female',
      type: ShoeType.BALLET_FLAT,
      gender: 'female',
      sizes: this.getSizeRange('female'),
      geometry: {
        baseShape: this.createBasicInsoleShape('ballet'),
        thicknessMap: this.createUniformThicknessMap(3),
        flexibilityZones: this.createBalletFlexZones(),
        materialProperties: this.getDefaultMaterialProperties(MaterialType.LATEX)
      },
      characteristics: {
        baseThickness: 3,
        archSupport: 'none',
        heelCup: 'shallow',
        toeBox: 'pointed',
        materials: [MaterialType.LATEX, MaterialType.CORK],
        customizable: true,
        therapeutic: false,
        diabeticFriendly: false
      },
      thumbnail: '/assets/templates/ballet_flat.png',
      description: 'Minimal profile flat shoe template'
    };
  }

  private getSizeRange(gender: 'male' | 'female' | 'child' | 'unisex'): any {
    switch (gender) {
      case 'male':
        return {
          min: 38,
          max: 48,
          system: 'BR',
          available: [38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48]
        };
      case 'female':
        return {
          min: 33,
          max: 42,
          system: 'BR',
          available: [33, 34, 35, 36, 37, 38, 39, 40, 41, 42]
        };
      case 'child':
        return {
          min: 25,
          max: 37,
          system: 'BR',
          available: [25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37]
        };
      default: // unisex
        return {
          min: 33,
          max: 48,
          system: 'BR',
          available: [33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48]
        };
    }
  }

  private createBasicInsoleShape(type: string): THREE.BufferGeometry {
    // Create a basic foot-shaped geometry
    // In a real implementation, these would be loaded from pre-made models
    
    const shape = new THREE.Shape();
    
    // Basic foot outline (simplified)
    shape.moveTo(0, 0); // heel
    shape.bezierCurveTo(0, 0.3, 0.2, 0.8, 0.4, 1.0); // medial arch to big toe
    shape.lineTo(0.8, 1.0); // toe line
    shape.bezierCurveTo(0.9, 0.8, 1.0, 0.3, 1.0, 0); // lateral arch to heel
    shape.lineTo(0, 0); // close shape

    // Adjust shape based on shoe type
    switch (type) {
      case 'dress':
        // Narrower toe box
        shape.currentPath.curves[1].v2.x = 0.3;
        break;
      case 'therapeutic':
        // Wider overall shape
        shape.currentPath.curves.forEach(curve => {
          if ('v1' in curve) curve.v1.x *= 1.2;
          if ('v2' in curve) curve.v2.x *= 1.2;
        });
        break;
    }

    const extrudeSettings = {
      depth: 0.01, // Base thickness
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 2,
      bevelSize: 0.002,
      bevelThickness: 0.002,
    };

    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }

  private createUniformThicknessMap(thickness: number): Float32Array {
    // Create a uniform thickness map
    const resolution = 64 * 128; // 64x128 texture
    const map = new Float32Array(resolution);
    map.fill(thickness / 20); // Normalize thickness
    return map;
  }

  private createSneakerFlexZones(): FlexZone[] {
    return [
      {
        id: 'heel_cushion',
        area: [
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(1, 0, 0.3),
          new THREE.Vector3(1, 0.01, 0.3),
          new THREE.Vector3(0, 0.01, 0)
        ],
        flexibility: 0.8,
        purpose: 'heel_cushion'
      },
      {
        id: 'arch_support',
        area: [
          new THREE.Vector3(0, 0, 0.3),
          new THREE.Vector3(1, 0, 0.7),
          new THREE.Vector3(1, 0.01, 0.7),
          new THREE.Vector3(0, 0.01, 0.3)
        ],
        flexibility: 0.3,
        purpose: 'arch_support'
      },
      {
        id: 'toe_spring',
        area: [
          new THREE.Vector3(0, 0, 0.7),
          new THREE.Vector3(1, 0, 1),
          new THREE.Vector3(1, 0.01, 1),
          new THREE.Vector3(0, 0.01, 0.7)
        ],
        flexibility: 0.9,
        purpose: 'toe_spring'
      }
    ];
  }

  private createDressShoeFlexZones(): FlexZone[] {
    return [
      {
        id: 'minimal_arch',
        area: [
          new THREE.Vector3(0, 0, 0.2),
          new THREE.Vector3(1, 0, 0.8),
          new THREE.Vector3(1, 0.005, 0.8),
          new THREE.Vector3(0, 0.005, 0.2)
        ],
        flexibility: 0.6,
        purpose: 'arch_support'
      }
    ];
  }

  private createTherapeuticFlexZones(): FlexZone[] {
    return [
      {
        id: 'pressure_relief_heel',
        area: [
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(1, 0, 0.25),
          new THREE.Vector3(1, 0.015, 0.25),
          new THREE.Vector3(0, 0.015, 0)
        ],
        flexibility: 0.9,
        purpose: 'heel_cushion'
      },
      {
        id: 'arch_support_zone',
        area: [
          new THREE.Vector3(0, 0, 0.25),
          new THREE.Vector3(1, 0, 0.75),
          new THREE.Vector3(1, 0.015, 0.75),
          new THREE.Vector3(0, 0.015, 0.25)
        ],
        flexibility: 0.4,
        purpose: 'arch_support'
      },
      {
        id: 'metatarsal_cushion',
        area: [
          new THREE.Vector3(0, 0, 0.6),
          new THREE.Vector3(1, 0, 0.8),
          new THREE.Vector3(1, 0.015, 0.8),
          new THREE.Vector3(0, 0.015, 0.6)
        ],
        flexibility: 0.8,
        purpose: 'metatarsal_pad'
      }
    ];
  }

  private createSandalFlexZones(): FlexZone[] {
    return [
      {
        id: 'arch_contour',
        area: [
          new THREE.Vector3(0, 0, 0.3),
          new THREE.Vector3(1, 0, 0.7),
          new THREE.Vector3(1, 0.008, 0.7),
          new THREE.Vector3(0, 0.008, 0.3)
        ],
        flexibility: 0.5,
        purpose: 'arch_support'
      }
    ];
  }

  private createSoccerFlexZones(): FlexZone[] {
    return [
      {
        id: 'performance_arch',
        area: [
          new THREE.Vector3(0, 0, 0.2),
          new THREE.Vector3(1, 0, 0.8),
          new THREE.Vector3(1, 0.008, 0.8),
          new THREE.Vector3(0, 0.008, 0.2)
        ],
        flexibility: 0.2,
        purpose: 'arch_support'
      }
    ];
  }

  private createBalletFlexZones(): FlexZone[] {
    return [
      {
        id: 'minimal_support',
        area: [
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(1, 0, 1),
          new THREE.Vector3(1, 0.003, 1),
          new THREE.Vector3(0, 0.003, 0)
        ],
        flexibility: 0.95,
        purpose: 'toe_spring'
      }
    ];
  }

  private getDefaultMaterialProperties(material: MaterialType): any {
    const properties = {
      [MaterialType.EVA]: {
        density: 0.12, // g/cm³
        hardness: 40, // Shore A
        elasticity: 0.8,
        durability: 0.7,
        breathability: 0.6,
        antibacterial: false
      },
      [MaterialType.TPU]: {
        density: 1.2,
        hardness: 85,
        elasticity: 0.9,
        durability: 0.9,
        breathability: 0.3,
        antibacterial: false
      },
      [MaterialType.CORK]: {
        density: 0.24,
        hardness: 30,
        elasticity: 0.6,
        durability: 0.8,
        breathability: 0.9,
        antibacterial: true
      },
      [MaterialType.MEMORY_FOAM]: {
        density: 0.08,
        hardness: 20,
        elasticity: 0.9,
        durability: 0.5,
        breathability: 0.4,
        antibacterial: false
      },
      [MaterialType.SILICONE]: {
        density: 1.5,
        hardness: 50,
        elasticity: 0.95,
        durability: 0.95,
        breathability: 0.2,
        antibacterial: true
      }
    };

    return properties[material] || properties[MaterialType.EVA];
  }

  private calculateScaleFactor(size: number, system: string): THREE.Vector3 {
    // Base scale factors for different sizes
    // This is a simplified calculation - real implementation would be more precise
    
    const baseSize = system === 'BR' ? 40 : 
                    system === 'US' ? 9 : 
                    system === 'EU' ? 41 : 7; // UK

    const scaleFactor = size / baseSize;
    
    return new THREE.Vector3(
      scaleFactor, // X (width) scales proportionally
      1.0, // Y (thickness) doesn't scale with size
      scaleFactor // Z (length) scales proportionally
    );
  }

  private applyThicknessMapping(geometry: THREE.BufferGeometry, thicknessMap: Float32Array, scaleY: number): void {
    const positions = geometry.attributes.position.array as Float32Array;
    
    // Apply thickness based on position and thickness map
    for (let i = 0; i < positions.length; i += 3) {
      const y = positions[i + 1];
      if (y > 0) { // Only modify top surface
        positions[i + 1] = y * scaleY;
      }
    }
    
    geometry.attributes.position.needsUpdate = true;
    geometry.computeVertexNormals();
  }

  private generateThicknessMap(geometry: THREE.BufferGeometry, baseThickness: number): Float32Array {
    // Generate a thickness map based on the geometry
    const resolution = 64 * 128;
    const map = new Float32Array(resolution);
    
    // Create variable thickness - thicker at heel and arch, thinner at toes
    for (let i = 0; i < resolution; i++) {
      const u = (i % 64) / 64; // X coordinate (0-1)
      const v = Math.floor(i / 64) / 128; // Z coordinate (0-1)
      
      let thickness = baseThickness;
      
      // Heel region (v < 0.3) - increase thickness
      if (v < 0.3) {
        thickness *= 1.2;
      }
      // Arch region (0.3 < v < 0.7) - base thickness
      else if (v < 0.7) {
        thickness *= 1.0;
      }
      // Toe region (v > 0.7) - decrease thickness
      else {
        thickness *= 0.8;
      }
      
      map[i] = thickness / 20; // Normalize
    }
    
    return map;
  }

  private generateFlexibilityZones(geometry: THREE.BufferGeometry): FlexZone[] {
    // Generate basic flexibility zones based on foot anatomy
    return [
      {
        id: 'heel_zone',
        area: [], // Would be calculated from geometry
        flexibility: 0.7,
        purpose: 'heel_cushion'
      },
      {
        id: 'arch_zone',
        area: [],
        flexibility: 0.3,
        purpose: 'arch_support'
      },
      {
        id: 'toe_zone',
        area: [],
        flexibility: 0.9,
        purpose: 'toe_spring'
      }
    ];
  }

  private createInsoleFromFoot(footGeometry: THREE.BufferGeometry): THREE.BufferGeometry {
    // Project foot geometry onto XZ plane and create insole base
    const positions = footGeometry.attributes.position.array as Float32Array;
    const insolePositions: number[] = [];
    
    // Find bottom surface points and create insole outline
    let minY = Infinity;
    for (let i = 1; i < positions.length; i += 3) {
      minY = Math.min(minY, positions[i]);
    }
    
    // Extract bottom contour
    const contourPoints: THREE.Vector3[] = [];
    for (let i = 0; i < positions.length; i += 3) {
      const y = positions[i + 1];
      if (y <= minY + 0.005) { // Bottom surface threshold
        contourPoints.push(new THREE.Vector3(positions[i], 0, positions[i + 2]));
      }
    }
    
    // Create insole geometry from contour
    // This is simplified - real implementation would use proper triangulation
    const insoleGeometry = new THREE.PlaneGeometry(1, 1, 32, 64);
    insoleGeometry.rotateX(-Math.PI / 2);
    
    return insoleGeometry;
  }
}