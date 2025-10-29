import * as THREE from 'three';
import { CorrectionTemplate, CorrectionCategory, CorrectionParameters, GeometryConstraints, MaterialType } from '../../types/orthopedic';

export class CorrectionLibrary {
  private corrections: Map<string, CorrectionTemplate> = new Map();

  constructor() {
    this.initializeDefaultCorrections();
  }

  /**
   * Get all available corrections
   */
  getAllCorrections(): CorrectionTemplate[] {
    return Array.from(this.corrections.values());
  }

  /**
   * Get corrections by category
   */
  getCorrectionsByCategory(category: CorrectionCategory): CorrectionTemplate[] {
    return Array.from(this.corrections.values()).filter(correction => correction.category === category);
  }

  /**
   * Get correction by ID
   */
  getCorrection(id: string): CorrectionTemplate | undefined {
    return this.corrections.get(id);
  }

  /**
   * Add custom correction
   */
  addCorrection(correction: CorrectionTemplate): void {
    this.corrections.set(correction.id, correction);
  }

  /**
   * Get corrections for specific foot conditions
   */
  getCorrectionsForConditions(conditions: string[]): CorrectionTemplate[] {
    return Array.from(this.corrections.values()).filter(correction => 
      correction.clinicalIndications.some(indication => 
        conditions.some(condition => 
          indication.toLowerCase().includes(condition.toLowerCase())
        )
      )
    );
  }

  /**
   * Get recommended corrections based on pressure analysis
   */
  getRecommendedCorrections(pressureHotspots: any[]): CorrectionTemplate[] {
    const recommendations: CorrectionTemplate[] = [];

    for (const hotspot of pressureHotspots) {
      // Analyze hotspot location and recommend appropriate corrections
      if (hotspot.position.z < 0.3) { // Heel area
        recommendations.push(
          this.getCorrection('heel_pad')!,
          this.getCorrection('heel_cup')!
        );
      } else if (hotspot.position.z > 0.7) { // Forefoot area
        recommendations.push(
          this.getCorrection('metatarsal_pad')!,
          this.getCorrection('toe_spring')!
        );
      } else { // Arch area
        recommendations.push(
          this.getCorrection('longitudinal_arch_support')!,
          this.getCorrection('medial_wedge')!
        );
      }
    }

    // Remove duplicates
    return recommendations.filter((correction, index, self) => 
      index === self.findIndex(c => c.id === correction.id)
    );
  }

  // Private initialization methods

  private initializeDefaultCorrections(): void {
    // Arch support corrections
    this.corrections.set('longitudinal_arch_support', this.createLongitudinalArchSupport());
    this.corrections.set('transverse_arch_support', this.createTransverseArchSupport());
    this.corrections.set('medial_wedge', this.createMedialWedge());
    this.corrections.set('lateral_wedge', this.createLateralWedge());

    // Heel corrections
    this.corrections.set('heel_pad', this.createHeelPad());
    this.corrections.set('heel_wedge', this.createHeelWedge());
    this.corrections.set('heel_cup', this.createHeelCup());
    this.corrections.set('achilles_relief', this.createAchillesRelief());

    // Forefoot corrections
    this.corrections.set('metatarsal_pad', this.createMetatarsalPad());
    this.corrections.set('morton_extension', this.createMortonExtension());
    this.corrections.set('toe_spring', this.createToeSpring());
    this.corrections.set('hallux_relief', this.createHalluxRelief());

    // Proprioceptive elements
    this.corrections.set('sensory_dots', this.createSensoryDots());
    this.corrections.set('textured_areas', this.createTexturedAreas());
    this.corrections.set('balance_elements', this.createBalanceElements());

    // Pressure relief corrections
    this.corrections.set('ulcer_relief', this.createUlcerRelief());
    this.corrections.set('plantar_fasciitis_relief', this.createPlantarFasciitisRelief());
    this.corrections.set('neuroma_relief', this.createNeuromaRelief());

    // Alignment corrections
    this.corrections.set('valgus_correction', this.createValgusCorrection());
    this.corrections.set('varus_correction', this.createVarusCorrection());
    this.corrections.set('rotation_correction', this.createRotationCorrection());
  }

  // Arch support corrections

  private createLongitudinalArchSupport(): CorrectionTemplate {
    return {
      id: 'longitudinal_arch_support',
      name: 'Longitudinal Arch Support',
      description: 'Supports the medial longitudinal arch to prevent collapse and reduce overpronation',
      category: CorrectionCategory.ARCH_SUPPORT,
      geometry: this.createArchSupportGeometry('longitudinal'),
      defaultParameters: {
        position: new THREE.Vector3(0, 0, 0.4),
        rotation: new THREE.Euler(0, 0, 0),
        scale: new THREE.Vector3(1, 1, 1),
        thickness: 8,
        stiffness: 0.6,
        density: 0.8,
        blendRadius: 10,
        material: MaterialType.EVA
      },
      constraints: {
        minThickness: 3,
        maxThickness: 15,
        maxHeight: 20,
        allowedPositions: ['arch'],
        requiredClearance: 2
      },
      clinicalIndications: [
        'Flat feet (pes planus)',
        'Overpronation',
        'Posterior tibial tendon dysfunction',
        'Medial arch pain',
        'Plantar fasciitis'
      ],
      thumbnail: '/assets/corrections/longitudinal_arch.png',
      instructions: 'Position under the medial longitudinal arch. Adjust height based on arch collapse severity.'
    };
  }

  private createTransverseArchSupport(): CorrectionTemplate {
    return {
      id: 'transverse_arch_support',
      name: 'Transverse Arch Support',
      description: 'Supports the transverse arch in the forefoot area to reduce metatarsal pressure',
      category: CorrectionCategory.ARCH_SUPPORT,
      geometry: this.createArchSupportGeometry('transverse'),
      defaultParameters: {
        position: new THREE.Vector3(0, 0, 0.65),
        rotation: new THREE.Euler(0, 0, 0),
        scale: new THREE.Vector3(1, 1, 1),
        thickness: 6,
        stiffness: 0.5,
        density: 0.7,
        blendRadius: 8,
        material: MaterialType.TPU
      },
      constraints: {
        minThickness: 2,
        maxThickness: 10,
        maxHeight: 15,
        allowedPositions: ['forefoot'],
        requiredClearance: 1.5
      },
      clinicalIndications: [
        'Metatarsalgia',
        'Transverse arch collapse',
        'Morton\'s neuroma',
        'Callus formation under metatarsal heads',
        'Forefoot pain'
      ]
    };
  }

  private createMedialWedge(): CorrectionTemplate {
    return {
      id: 'medial_wedge',
      name: 'Medial Wedge',
      description: 'Medial posting to control overpronation and support the arch',
      category: CorrectionCategory.ALIGNMENT,
      geometry: this.createWedgeGeometry('medial'),
      defaultParameters: {
        position: new THREE.Vector3(-0.2, 0, 0.3),
        rotation: new THREE.Euler(0, 0, 0),
        scale: new THREE.Vector3(1, 1, 1),
        thickness: 4,
        stiffness: 0.8,
        density: 0.9,
        blendRadius: 12,
        material: MaterialType.TPU
      },
      constraints: {
        minThickness: 2,
        maxThickness: 8,
        maxHeight: 12,
        allowedPositions: ['heel', 'arch'],
        requiredClearance: 1
      },
      clinicalIndications: [
        'Overpronation',
        'Valgus alignment',
        'Medial knee pain',
        'Arch collapse',
        'Functional hallux valgus'
      ]
    };
  }

  private createLateralWedge(): CorrectionTemplate {
    return {
      id: 'lateral_wedge',
      name: 'Lateral Wedge',
      description: 'Lateral posting to reduce supination and lateral loading',
      category: CorrectionCategory.ALIGNMENT,
      geometry: this.createWedgeGeometry('lateral'),
      defaultParameters: {
        position: new THREE.Vector3(0.2, 0, 0.3),
        rotation: new THREE.Euler(0, 0, 0),
        scale: new THREE.Vector3(1, 1, 1),
        thickness: 4,
        stiffness: 0.8,
        density: 0.9,
        blendRadius: 12,
        material: MaterialType.TPU
      },
      constraints: {
        minThickness: 2,
        maxThickness: 8,
        maxHeight: 12,
        allowedPositions: ['heel', 'arch'],
        requiredClearance: 1
      },
      clinicalIndications: [
        'Oversupination',
        'Varus alignment',
        'Lateral ankle instability',
        'Fifth metatarsal stress',
        'Rigid cavus foot'
      ]
    };
  }

  // Heel corrections

  private createHeelPad(): CorrectionTemplate {
    return {
      id: 'heel_pad',
      name: 'Heel Cushioning Pad',
      description: 'Soft cushioning pad for heel pain relief and shock absorption',
      category: CorrectionCategory.HEEL_CORRECTION,
      geometry: this.createHeelPadGeometry(),
      defaultParameters: {
        position: new THREE.Vector3(0, 0, 0.1),
        rotation: new THREE.Euler(0, 0, 0),
        scale: new THREE.Vector3(1, 1, 1),
        thickness: 6,
        stiffness: 0.3,
        density: 0.5,
        blendRadius: 8,
        material: MaterialType.MEMORY_FOAM
      },
      constraints: {
        minThickness: 3,
        maxThickness: 12,
        maxHeight: 15,
        allowedPositions: ['heel'],
        requiredClearance: 1
      },
      clinicalIndications: [
        'Heel pain',
        'Plantar fasciitis',
        'Heel spur',
        'Fat pad atrophy',
        'Calcaneal stress fracture'
      ]
    };
  }

  private createHeelCup(): CorrectionTemplate {
    return {
      id: 'heel_cup',
      name: 'Deep Heel Cup',
      description: 'Deep heel cup for improved heel containment and stability',
      category: CorrectionCategory.HEEL_CORRECTION,
      geometry: this.createHeelCupGeometry(),
      defaultParameters: {
        position: new THREE.Vector3(0, 0, 0.1),
        rotation: new THREE.Euler(0, 0, 0),
        scale: new THREE.Vector3(1, 1, 1),
        thickness: 8,
        stiffness: 0.7,
        density: 0.8,
        blendRadius: 6,
        material: MaterialType.TPU
      },
      constraints: {
        minThickness: 4,
        maxThickness: 15,
        maxHeight: 20,
        allowedPositions: ['heel'],
        requiredClearance: 2
      },
      clinicalIndications: [
        'Heel instability',
        'Calcaneal varus/valgus',
        'Posterior tibial tendon dysfunction',
        'Achilles tendonitis',
        'Heel fat pad displacement'
      ]
    };
  }

  // Forefoot corrections

  private createMetatarsalPad(): CorrectionTemplate {
    return {
      id: 'metatarsal_pad',
      name: 'Metatarsal Pad',
      description: 'Pad positioned proximal to metatarsal heads to redistribute pressure',
      category: CorrectionCategory.FOREFOOT_CORRECTION,
      geometry: this.createMetatarsalPadGeometry(),
      defaultParameters: {
        position: new THREE.Vector3(0, 0, 0.6),
        rotation: new THREE.Euler(0, 0, 0),
        scale: new THREE.Vector3(1, 1, 1),
        thickness: 4,
        stiffness: 0.6,
        density: 0.7,
        blendRadius: 5,
        material: MaterialType.EVA
      },
      constraints: {
        minThickness: 2,
        maxThickness: 8,
        maxHeight: 12,
        allowedPositions: ['forefoot'],
        requiredClearance: 1
      },
      clinicalIndications: [
        'Metatarsalgia',
        'Morton\'s neuroma',
        'Callus under metatarsal heads',
        'Transverse arch collapse',
        'Forefoot pain'
      ]
    };
  }

  private createToeSpring(): CorrectionTemplate {
    return {
      id: 'toe_spring',
      name: 'Toe Spring',
      description: 'Upward curve in toe area to assist with push-off phase',
      category: CorrectionCategory.FOREFOOT_CORRECTION,
      geometry: this.createToeSpringGeometry(),
      defaultParameters: {
        position: new THREE.Vector3(0, 0, 0.85),
        rotation: new THREE.Euler(0.1, 0, 0),
        scale: new THREE.Vector3(1, 1, 1),
        thickness: 3,
        stiffness: 0.4,
        density: 0.6,
        blendRadius: 8,
        material: MaterialType.EVA
      },
      constraints: {
        minThickness: 1,
        maxThickness: 6,
        maxHeight: 10,
        allowedPositions: ['forefoot'],
        requiredClearance: 1
      },
      clinicalIndications: [
        'Hallux rigidus',
        'Toe deformities',
        'Difficulty with push-off',
        'Forefoot arthritis',
        'Stiff big toe joint'
      ]
    };
  }

  // Proprioceptive elements

  private createSensoryDots(): CorrectionTemplate {
    return {
      id: 'sensory_dots',
      name: 'Sensory Stimulation Dots',
      description: 'Textured dots for proprioceptive feedback and balance improvement',
      category: CorrectionCategory.PROPRIOCEPTIVE,
      geometry: this.createSensoryDotsGeometry(),
      defaultParameters: {
        position: new THREE.Vector3(0, 0, 0.4),
        rotation: new THREE.Euler(0, 0, 0),
        scale: new THREE.Vector3(1, 1, 1),
        thickness: 2,
        stiffness: 0.8,
        density: 0.9,
        blendRadius: 2,
        material: MaterialType.TPU
      },
      constraints: {
        minThickness: 1,
        maxThickness: 4,
        maxHeight: 6,
        allowedPositions: ['arch', 'forefoot', 'heel'],
        requiredClearance: 0.5
      },
      clinicalIndications: [
        'Balance deficits',
        'Proprioceptive loss',
        'Neuropathy',
        'Post-stroke rehabilitation',
        'Elderly fall prevention'
      ]
    };
  }

  // Pressure relief corrections

  private createUlcerRelief(): CorrectionTemplate {
    return {
      id: 'ulcer_relief',
      name: 'Ulcer Relief Pad',
      description: 'Pressure relief pad with central cutout for wound protection',
      category: CorrectionCategory.PRESSURE_RELIEF,
      geometry: this.createUlcerReliefGeometry(),
      defaultParameters: {
        position: new THREE.Vector3(0, 0, 0.5),
        rotation: new THREE.Euler(0, 0, 0),
        scale: new THREE.Vector3(1, 1, 1),
        thickness: 8,
        stiffness: 0.2,
        density: 0.3,
        blendRadius: 6,
        material: MaterialType.MEMORY_FOAM
      },
      constraints: {
        minThickness: 4,
        maxThickness: 15,
        maxHeight: 20,
        allowedPositions: ['anywhere'],
        requiredClearance: 2
      },
      clinicalIndications: [
        'Diabetic ulcers',
        'Pressure wounds',
        'Callus prevention',
        'Post-surgical protection',
        'Wound healing support'
      ]
    };
  }

  // Geometry creation methods

  private createArchSupportGeometry(type: 'longitudinal' | 'transverse'): THREE.BufferGeometry {
    if (type === 'longitudinal') {
      // Create longitudinal arch support shape
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.1, 0, 0),
        new THREE.Vector3(-0.05, 0.008, 0.15),
        new THREE.Vector3(0, 0.012, 0.3),
        new THREE.Vector3(0.05, 0.008, 0.45),
        new THREE.Vector3(0.1, 0, 0.6)
      ]);

      const geometry = new THREE.TubeGeometry(curve, 20, 0.03, 8, false);
      return geometry;
    } else {
      // Create transverse arch support shape
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.08, 0, 0),
        new THREE.Vector3(-0.04, 0.006, 0),
        new THREE.Vector3(0, 0.008, 0),
        new THREE.Vector3(0.04, 0.006, 0),
        new THREE.Vector3(0.08, 0, 0)
      ]);

      const geometry = new THREE.TubeGeometry(curve, 15, 0.025, 6, false);
      return geometry;
    }
  }

  private createWedgeGeometry(side: 'medial' | 'lateral'): THREE.BufferGeometry {
    const geometry = new THREE.CylinderGeometry(0.06, 0.08, 0.008, 8);
    
    if (side === 'medial') {
      geometry.scale(0.8, 1, 1.5);
    } else {
      geometry.scale(0.8, 1, 1.5);
      geometry.rotateY(Math.PI);
    }
    
    return geometry;
  }

  private createHeelPadGeometry(): THREE.BufferGeometry {
    const shape = new THREE.Shape();
    
    // Create heel pad outline
    shape.ellipse(0, 0, 0.04, 0.06, 0, Math.PI * 2, false, 0);
    
    const extrudeSettings = {
      depth: 0.006,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.002,
      bevelThickness: 0.002
    };

    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }

  private createHeelCupGeometry(): THREE.BufferGeometry {
    const geometry = new THREE.SphereGeometry(0.05, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    geometry.scale(1, 0.5, 1.2);
    return geometry;
  }

  private createMetatarsalPadGeometry(): THREE.BufferGeometry {
    const shape = new THREE.Shape();
    
    // Create elongated oval for metatarsal pad
    shape.ellipse(0, 0, 0.08, 0.025, 0, Math.PI * 2, false, 0);
    
    const extrudeSettings = {
      depth: 0.004,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 2,
      bevelSize: 0.001,
      bevelThickness: 0.001
    };

    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }

  private createToeSpringGeometry(): THREE.BufferGeometry {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.06, 0, 0),
      new THREE.Vector3(-0.02, 0.002, 0),
      new THREE.Vector3(0.02, 0.004, 0),
      new THREE.Vector3(0.06, 0.008, 0)
    ]);

    return new THREE.TubeGeometry(curve, 12, 0.015, 6, false);
  }

  private createSensoryDotsGeometry(): THREE.BufferGeometry {
    const geometry = new THREE.BufferGeometry();
    const positions: number[] = [];
    const indices: number[] = [];
    
    // Create multiple small dots
    const dotPositions = [
      new THREE.Vector3(-0.02, 0, -0.01),
      new THREE.Vector3(0, 0, -0.01),
      new THREE.Vector3(0.02, 0, -0.01),
      new THREE.Vector3(-0.01, 0, 0.01),
      new THREE.Vector3(0.01, 0, 0.01)
    ];

    let vertexIndex = 0;
    
    for (const dotPos of dotPositions) {
      // Create small cylinder for each dot
      const dotGeometry = new THREE.CylinderGeometry(0.003, 0.003, 0.002, 6);
      dotGeometry.translate(dotPos.x, dotPos.y, dotPos.z);
      
      const dotPositions = dotGeometry.attributes.position.array as Float32Array;
      positions.push(...dotPositions);
      
      // Add indices
      if (dotGeometry.index) {
        const dotIndices = dotGeometry.index.array as number[];
        for (const index of dotIndices) {
          indices.push(index + vertexIndex);
        }
      }
      
      vertexIndex += dotPositions.length / 3;
    }
    
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    
    return geometry;
  }

  private createUlcerReliefGeometry(): THREE.BufferGeometry {
    // Create a ring-shaped geometry with center cutout
    const outerRadius = 0.04;
    const innerRadius = 0.015;
    const geometry = new THREE.RingGeometry(innerRadius, outerRadius, 12, 1);
    
    // Convert to 3D with thickness
    const shape = new THREE.Shape();
    shape.arc(0, 0, outerRadius, 0, Math.PI * 2);
    const hole = new THREE.Path();
    hole.arc(0, 0, innerRadius, 0, Math.PI * 2);
    shape.holes.push(hole);
    
    const extrudeSettings = {
      depth: 0.008,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.002,
      bevelThickness: 0.002
    };

    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }

  private createTexturedAreas(): CorrectionTemplate {
    return {
      id: 'textured_areas',
      name: 'Textured Surface Areas',
      description: 'Textured surface areas for enhanced grip and proprioceptive feedback',
      category: CorrectionCategory.PROPRIOCEPTIVE,
      geometry: this.createTexturedSurfaceGeometry(),
      defaultParameters: {
        position: new THREE.Vector3(0, 0, 0.3),
        rotation: new THREE.Euler(0, 0, 0),
        scale: new THREE.Vector3(1, 1, 1),
        thickness: 1,
        stiffness: 0.9,
        density: 0.8,
        blendRadius: 3,
        material: MaterialType.TPU
      },
      constraints: {
        minThickness: 0.5,
        maxThickness: 3,
        maxHeight: 5,
        allowedPositions: ['anywhere'],
        requiredClearance: 0.5
      },
      clinicalIndications: [
        'Poor balance',
        'Sensory neuropathy',
        'Proprioceptive deficits',
        'Slip prevention',
        'Enhanced feedback'
      ]
    };
  }

  private createBalanceElements(): CorrectionTemplate {
    return {
      id: 'balance_elements',
      name: 'Balance Enhancement Elements',
      description: 'Strategic elements designed to improve balance and proprioceptive awareness',
      category: CorrectionCategory.PROPRIOCEPTIVE,
      geometry: this.createBalanceElementsGeometry(),
      defaultParameters: {
        position: new THREE.Vector3(0, 0, 0.4),
        rotation: new THREE.Euler(0, 0, 0),
        scale: new THREE.Vector3(1, 1, 1),
        thickness: 3,
        stiffness: 0.6,
        density: 0.7,
        blendRadius: 4,
        material: MaterialType.EVA
      },
      constraints: {
        minThickness: 2,
        maxThickness: 6,
        maxHeight: 10,
        allowedPositions: ['arch', 'forefoot'],
        requiredClearance: 1
      },
      clinicalIndications: [
        'Balance disorders',
        'Fall risk',
        'Vestibular dysfunction',
        'Post-injury rehabilitation',
        'Athletic performance'
      ]
    };
  }

  private createHeelWedge(): CorrectionTemplate {
    return {
      id: 'heel_wedge',
      name: 'Heel Wedge',
      description: 'Angled heel wedge for postural correction and pain relief',
      category: CorrectionCategory.HEEL_CORRECTION,
      geometry: this.createHeelWedgeGeometry(),
      defaultParameters: {
        position: new THREE.Vector3(0, 0, 0.1),
        rotation: new THREE.Euler(0, 0, 0),
        scale: new THREE.Vector3(1, 1, 1),
        thickness: 6,
        stiffness: 0.7,
        density: 0.8,
        blendRadius: 8,
        material: MaterialType.TPU
      },
      constraints: {
        minThickness: 3,
        maxThickness: 12,
        maxHeight: 15,
        allowedPositions: ['heel'],
        requiredClearance: 1.5
      },
      clinicalIndications: [
        'Heel pain',
        'Achilles tendonitis',
        'Leg length discrepancy',
        'Postural correction',
        'Plantar fasciitis'
      ]
    };
  }

  private createAchillesRelief(): CorrectionTemplate {
    return {
      id: 'achilles_relief',
      name: 'Achilles Tendon Relief',
      description: 'Posterior heel relief to reduce pressure on Achilles tendon',
      category: CorrectionCategory.HEEL_CORRECTION,
      geometry: this.createAchillesReliefGeometry(),
      defaultParameters: {
        position: new THREE.Vector3(0, 0, 0.05),
        rotation: new THREE.Euler(0, 0, 0),
        scale: new THREE.Vector3(1, 1, 1),
        thickness: 4,
        stiffness: 0.3,
        density: 0.4,
        blendRadius: 6,
        material: MaterialType.MEMORY_FOAM
      },
      constraints: {
        minThickness: 2,
        maxThickness: 8,
        maxHeight: 12,
        allowedPositions: ['heel'],
        requiredClearance: 1
      },
      clinicalIndications: [
        'Achilles tendonitis',
        'Heel bursitis',
        'Retrocalcaneal bursitis',
        'Haglund\'s deformity',
        'Posterior heel pain'
      ]
    };
  }

  private createMortonExtension(): CorrectionTemplate {
    return {
      id: 'morton_extension',
      name: 'Morton\'s Extension',
      description: 'Rigid extension under first metatarsal for hallux rigidus',
      category: CorrectionCategory.FOREFOOT_CORRECTION,
      geometry: this.createMortonExtensionGeometry(),
      defaultParameters: {
        position: new THREE.Vector3(-0.02, 0, 0.75),
        rotation: new THREE.Euler(0, 0, 0),
        scale: new THREE.Vector3(1, 1, 1),
        thickness: 3,
        stiffness: 0.9,
        density: 0.95,
        blendRadius: 4,
        material: MaterialType.CARBON_FIBER
      },
      constraints: {
        minThickness: 2,
        maxThickness: 6,
        maxHeight: 8,
        allowedPositions: ['forefoot'],
        requiredClearance: 1
      },
      clinicalIndications: [
        'Hallux rigidus',
        'First MTP joint arthritis',
        'Turf toe',
        'Sesamoiditis',
        'First ray hypermobility'
      ]
    };
  }

  private createHalluxRelief(): CorrectionTemplate {
    return {
      id: 'hallux_relief',
      name: 'Hallux Valgus Relief',
      description: 'Relief pad for bunion and hallux valgus deformity',
      category: CorrectionCategory.FOREFOOT_CORRECTION,
      geometry: this.createHalluxReliefGeometry(),
      defaultParameters: {
        position: new THREE.Vector3(-0.03, 0, 0.8),
        rotation: new THREE.Euler(0, 0, 0),
        scale: new THREE.Vector3(1, 1, 1),
        thickness: 4,
        stiffness: 0.4,
        density: 0.5,
        blendRadius: 5,
        material: MaterialType.SILICONE
      },
      constraints: {
        minThickness: 2,
        maxThickness: 8,
        maxHeight: 12,
        allowedPositions: ['forefoot'],
        requiredClearance: 1
      },
      clinicalIndications: [
        'Hallux valgus (bunion)',
        'Bunionette',
        'Toe deformities',
        'Interdigital pressure',
        'Forefoot deformity'
      ]
    };
  }

  private createPlantarFasciitisRelief(): CorrectionTemplate {
    return {
      id: 'plantar_fasciitis_relief',
      name: 'Plantar Fasciitis Relief',
      description: 'Specialized relief for plantar fascia with arch support and heel cushioning',
      category: CorrectionCategory.PRESSURE_RELIEF,
      geometry: this.createPlantarFasciitisGeometry(),
      defaultParameters: {
        position: new THREE.Vector3(0, 0, 0.25),
        rotation: new THREE.Euler(0, 0, 0),
        scale: new THREE.Vector3(1, 1, 1),
        thickness: 8,
        stiffness: 0.5,
        density: 0.6,
        blendRadius: 10,
        material: MaterialType.EVA
      },
      constraints: {
        minThickness: 4,
        maxThickness: 15,
        maxHeight: 20,
        allowedPositions: ['arch', 'heel'],
        requiredClearance: 2
      },
      clinicalIndications: [
        'Plantar fasciitis',
        'Heel pain syndrome',
        'Arch strain',
        'Morning heel pain',
        'Fascial tears'
      ]
    };
  }

  private createNeuromaRelief(): CorrectionTemplate {
    return {
      id: 'neuroma_relief',
      name: 'Morton\'s Neuroma Relief',
      description: 'Pressure relief and metatarsal spread for neuroma pain',
      category: CorrectionCategory.PRESSURE_RELIEF,
      geometry: this.createNeuromaReliefGeometry(),
      defaultParameters: {
        position: new THREE.Vector3(0, 0, 0.65),
        rotation: new THREE.Euler(0, 0, 0),
        scale: new THREE.Vector3(1, 1, 1),
        thickness: 5,
        stiffness: 0.4,
        density: 0.5,
        blendRadius: 6,
        material: MaterialType.MEMORY_FOAM
      },
      constraints: {
        minThickness: 3,
        maxThickness: 10,
        maxHeight: 15,
        allowedPositions: ['forefoot'],
        requiredClearance: 1.5
      },
      clinicalIndications: [
        'Morton\'s neuroma',
        'Interdigital neuralgia',
        'Metatarsalgia',
        'Intermetatarsal bursitis',
        'Forefoot nerve entrapment'
      ]
    };
  }

  private createValgusCorrection(): CorrectionTemplate {
    return {
      id: 'valgus_correction',
      name: 'Valgus Correction',
      description: 'Correction element for valgus alignment issues',
      category: CorrectionCategory.ALIGNMENT,
      geometry: this.createValgusGeometry(),
      defaultParameters: {
        position: new THREE.Vector3(-0.15, 0, 0.3),
        rotation: new THREE.Euler(0, 0, 0),
        scale: new THREE.Vector3(1, 1, 1),
        thickness: 6,
        stiffness: 0.8,
        density: 0.9,
        blendRadius: 10,
        material: MaterialType.TPU
      },
      constraints: {
        minThickness: 3,
        maxThickness: 12,
        maxHeight: 18,
        allowedPositions: ['arch', 'heel'],
        requiredClearance: 2
      },
      clinicalIndications: [
        'Valgus foot deformity',
        'Pronation control',
        'Medial collapse',
        'PTTD (Posterior tibial tendon dysfunction)',
        'Adult acquired flatfoot'
      ]
    };
  }

  private createVarusCorrection(): CorrectionTemplate {
    return {
      id: 'varus_correction',
      name: 'Varus Correction',
      description: 'Correction element for varus alignment issues',
      category: CorrectionCategory.ALIGNMENT,
      geometry: this.createVarusGeometry(),
      defaultParameters: {
        position: new THREE.Vector3(0.15, 0, 0.3),
        rotation: new THREE.Euler(0, 0, 0),
        scale: new THREE.Vector3(1, 1, 1),
        thickness: 6,
        stiffness: 0.8,
        density: 0.9,
        blendRadius: 10,
        material: MaterialType.TPU
      },
      constraints: {
        minThickness: 3,
        maxThickness: 12,
        maxHeight: 18,
        allowedPositions: ['arch', 'heel'],
        requiredClearance: 2
      },
      clinicalIndications: [
        'Varus foot deformity',
        'Supination control',
        'Lateral instability',
        'Cavus foot correction',
        'Clubfoot residual deformity'
      ]
    };
  }

  private createRotationCorrection(): CorrectionTemplate {
    return {
      id: 'rotation_correction',
      name: 'Rotation Correction',
      description: 'Correction element for rotational alignment issues',
      category: CorrectionCategory.ALIGNMENT,
      geometry: this.createRotationGeometry(),
      defaultParameters: {
        position: new THREE.Vector3(0, 0, 0.4),
        rotation: new THREE.Euler(0, 0.1, 0),
        scale: new THREE.Vector3(1, 1, 1),
        thickness: 5,
        stiffness: 0.7,
        density: 0.8,
        blendRadius: 8,
        material: MaterialType.EVA
      },
      constraints: {
        minThickness: 3,
        maxThickness: 10,
        maxHeight: 15,
        allowedPositions: ['arch'],
        requiredClearance: 1.5
      },
      clinicalIndications: [
        'In-toeing',
        'Out-toeing',
        'Tibial torsion',
        'Femoral anteversion',
        'Rotational malalignment'
      ]
    };
  }

  // Additional geometry creation methods for new corrections

  private createTexturedSurfaceGeometry(): THREE.BufferGeometry {
    const geometry = new THREE.PlaneGeometry(0.06, 0.1, 10, 16);
    
    // Add texture by modifying vertex heights
    const positions = geometry.attributes.position.array as Float32Array;
    for (let i = 1; i < positions.length; i += 3) {
      positions[i] += Math.random() * 0.001; // Small random height variation
    }
    
    geometry.attributes.position.needsUpdate = true;
    geometry.computeVertexNormals();
    
    return geometry;
  }

  private createBalanceElementsGeometry(): THREE.BufferGeometry {
    const geometry = new THREE.BufferGeometry();
    const positions: number[] = [];
    const indices: number[] = [];
    
    // Create several small raised elements for balance
    const elementPositions = [
      new THREE.Vector3(-0.02, 0, -0.02),
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.02, 0, 0.02),
    ];
    
    let vertexIndex = 0;
    
    for (const pos of elementPositions) {
      const elementGeometry = new THREE.CylinderGeometry(0.008, 0.008, 0.003, 8);
      elementGeometry.translate(pos.x, pos.y, pos.z);
      
      const elemPositions = elementGeometry.attributes.position.array as Float32Array;
      positions.push(...elemPositions);
      
      if (elementGeometry.index) {
        const elemIndices = elementGeometry.index.array as number[];
        for (const index of elemIndices) {
          indices.push(index + vertexIndex);
        }
      }
      
      vertexIndex += elemPositions.length / 3;
    }
    
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    
    return geometry;
  }

  private createHeelWedgeGeometry(): THREE.BufferGeometry {
    const geometry = new THREE.CylinderGeometry(0.05, 0.06, 0.006, 12);
    geometry.scale(1, 1, 1.2);
    return geometry;
  }

  private createAchillesReliefGeometry(): THREE.BufferGeometry {
    const shape = new THREE.Shape();
    shape.ellipse(0, 0, 0.03, 0.04, 0, Math.PI * 2, false, 0);
    
    // Create a cutout at the back
    const hole = new THREE.Path();
    hole.ellipse(0, -0.02, 0.015, 0.02, 0, Math.PI * 2, false, 0);
    shape.holes.push(hole);
    
    const extrudeSettings = {
      depth: 0.004,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.001,
      bevelThickness: 0.001
    };
    
    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }

  private createMortonExtensionGeometry(): THREE.BufferGeometry {
    const shape = new THREE.Shape();
    shape.moveTo(-0.015, -0.03);
    shape.lineTo(0.015, -0.03);
    shape.lineTo(0.02, 0.03);
    shape.lineTo(-0.02, 0.03);
    shape.lineTo(-0.015, -0.03);
    
    const extrudeSettings = {
      depth: 0.003,
      bevelEnabled: false,
      steps: 1
    };
    
    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }

  private createHalluxReliefGeometry(): THREE.BufferGeometry {
    const shape = new THREE.Shape();
    shape.ellipse(0, 0, 0.02, 0.03, 0, Math.PI * 2, false, 0);
    
    // Create relief cutout
    const hole = new THREE.Path();
    hole.ellipse(0, 0, 0.01, 0.015, 0, Math.PI * 2, false, 0);
    shape.holes.push(hole);
    
    const extrudeSettings = {
      depth: 0.004,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 2,
      bevelSize: 0.002,
      bevelThickness: 0.002
    };
    
    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }

  private createPlantarFasciitisGeometry(): THREE.BufferGeometry {
    // Combine arch support with heel cushioning
    const archGeometry = this.createArchSupportGeometry('longitudinal');
    const heelGeometry = this.createHeelPadGeometry();
    
    heelGeometry.translate(0, 0, -0.15);
    
    // In a real implementation, you would merge these geometries
    return archGeometry; // Simplified for demo
  }

  private createNeuromaReliefGeometry(): THREE.BufferGeometry {
    const shape = new THREE.Shape();
    
    // Create a metatarsal pad with central relief
    shape.ellipse(0, 0, 0.06, 0.02, 0, Math.PI * 2, false, 0);
    
    // Add relief cutout between 3rd and 4th MT
    const hole = new THREE.Path();
    hole.ellipse(0.01, 0, 0.005, 0.008, 0, Math.PI * 2, false, 0);
    shape.holes.push(hole);
    
    const extrudeSettings = {
      depth: 0.005,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 2,
      bevelSize: 0.001,
      bevelThickness: 0.001
    };
    
    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }

  private createValgusGeometry(): THREE.BufferGeometry {
    const geometry = new THREE.ConeGeometry(0.04, 0.006, 8);
    geometry.rotateZ(Math.PI / 6); // Angle for valgus correction
    return geometry;
  }

  private createVarusGeometry(): THREE.BufferGeometry {
    const geometry = new THREE.ConeGeometry(0.04, 0.006, 8);
    geometry.rotateZ(-Math.PI / 6); // Angle for varus correction
    return geometry;
  }

  private createRotationGeometry(): THREE.BufferGeometry {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.04, 0, -0.02),
      new THREE.Vector3(-0.02, 0.003, 0),
      new THREE.Vector3(0.02, 0.003, 0),
      new THREE.Vector3(0.04, 0, 0.02)
    ]);
    
    return new THREE.TubeGeometry(curve, 16, 0.01, 6, false);
  }
}