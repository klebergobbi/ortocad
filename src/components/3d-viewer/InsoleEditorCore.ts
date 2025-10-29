import * as THREE from 'three';
import { CorrectionTemplate, CorrectionParameters, BlendMode, InsoleLayer, InsoleDesign } from '../../types/orthopedic';

export class InsoleEditorCore {
  public scene: THREE.Scene;
  public camera: THREE.PerspectiveCamera;
  public renderer: THREE.WebGLRenderer;
  public controls: any; // OrbitControls will be set from React component
  
  private raycaster: THREE.Raycaster;
  private mouse: THREE.Vector2;
  private selectedObjects: THREE.Object3D[] = [];
  private transformMode: 'translate' | 'rotate' | 'scale' = 'translate';

  constructor() {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera();
    this.renderer = new THREE.WebGLRenderer();
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
  }

  /**
   * Initialize 3D environment with lighting and basic setup
   */
  initialize3DEnvironment(): void {
    // Scene setup
    this.scene.background = new THREE.Color(0xf0f0f0);
    this.scene.fog = new THREE.Fog(0xf0f0f0, 1, 5000);

    // Camera setup
    this.camera.fov = 45;
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.near = 0.01;
    this.camera.far = 1000;
    this.camera.position.set(0, 0.3, 0.5);

    // Renderer setup
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1;

    // Lighting setup
    this.setupLighting();

    // Ground plane
    this.createGroundPlane();
  }

  /**
   * Setup comprehensive lighting for foot/insole visualization
   */
  private setupLighting(): void {
    // Ambient light for overall illumination
    const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
    this.scene.add(ambientLight);

    // Main directional light (key light)
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(10, 10, 5);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.near = 0.1;
    directionalLight.shadow.camera.far = 50;
    directionalLight.shadow.camera.left = -10;
    directionalLight.shadow.camera.right = 10;
    directionalLight.shadow.camera.top = 10;
    directionalLight.shadow.camera.bottom = -10;
    this.scene.add(directionalLight);

    // Fill light from opposite side
    const fillLight = new THREE.DirectionalLight(0xffffff, 0.3);
    fillLight.position.set(-10, 5, -5);
    this.scene.add(fillLight);

    // Rim light for edge definition
    const rimLight = new THREE.DirectionalLight(0x8080ff, 0.2);
    rimLight.position.set(0, 10, -10);
    this.scene.add(rimLight);

    // Point lights for detail illumination
    const pointLight1 = new THREE.PointLight(0xffffff, 0.3, 2);
    pointLight1.position.set(0.5, 0.5, 0.5);
    this.scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xffffff, 0.3, 2);
    pointLight2.position.set(-0.5, 0.5, -0.5);
    this.scene.add(pointLight2);
  }

  /**
   * Create ground plane with grid for reference
   */
  private createGroundPlane(): void {
    const gridHelper = new THREE.GridHelper(2, 40, 0x444444, 0x888888);
    gridHelper.position.y = -0.01;
    this.scene.add(gridHelper);

    // Ground plane for shadows
    const planeGeometry = new THREE.PlaneGeometry(5, 5);
    const planeMaterial = new THREE.ShadowMaterial({ opacity: 0.2 });
    const plane = new THREE.Mesh(planeGeometry, planeMaterial);
    plane.rotation.x = -Math.PI / 2;
    plane.position.y = -0.005;
    plane.receiveShadow = true;
    this.scene.add(plane);
  }

  /**
   * Transform operations for 3D objects
   */
  transform = {
    translate: (object: THREE.Object3D, vector: THREE.Vector3): void => {
      object.position.add(vector);
    },

    rotate: (object: THREE.Object3D, euler: THREE.Euler): void => {
      object.rotation.x += euler.x;
      object.rotation.y += euler.y;
      object.rotation.z += euler.z;
    },

    scale: (object: THREE.Object3D, factor: THREE.Vector3): void => {
      object.scale.multiply(factor);
    },

    setPosition: (object: THREE.Object3D, position: THREE.Vector3): void => {
      object.position.copy(position);
    },

    setRotation: (object: THREE.Object3D, rotation: THREE.Euler): void => {
      object.rotation.copy(rotation);
    },

    setScale: (object: THREE.Object3D, scale: THREE.Vector3): void => {
      object.scale.copy(scale);
    }
  };

  /**
   * Selection system for objects in the scene
   */
  selectionSystem = {
    selectRegion: (geometry: THREE.BufferGeometry, region: SelectionRegion): VertexSelection => {
      const positions = geometry.attributes.position.array as Float32Array;
      const selectedIndices: number[] = [];

      for (let i = 0; i < positions.length; i += 3) {
        const vertex = new THREE.Vector3(
          positions[i],
          positions[i + 1],
          positions[i + 2]
        );

        if (this.isVertexInRegion(vertex, region)) {
          selectedIndices.push(i / 3);
        }
      }

      return {
        geometry,
        indices: selectedIndices,
        region
      };
    },

    modifyRegion: (selection: VertexSelection, modification: GeometryModification): void => {
      const positions = selection.geometry.attributes.position.array as Float32Array;

      for (const index of selection.indices) {
        const i = index * 3;
        
        switch (modification.type) {
          case 'elevate':
            positions[i + 1] += modification.value;
            break;
          case 'smooth':
            this.smoothVertex(positions, i, modification.value);
            break;
          case 'sculpt':
            this.sculptVertex(positions, i, modification);
            break;
        }
      }

      selection.geometry.attributes.position.needsUpdate = true;
      selection.geometry.computeVertexNormals();
    },

    previewChanges: (modifications: GeometryModification[]): void => {
      // Create preview wireframe or overlay
      // Implementation would show temporary changes
      console.log('Previewing changes:', modifications);
    },

    clearSelection: (): void => {
      this.selectedObjects = [];
      this.updateSelectionHighlight();
    }
  };

  /**
   * Layer management system
   */
  layerManager = {
    addLayer: (design: InsoleDesign, layer: InsoleLayer): InsoleDesign => {
      return {
        ...design,
        layers: [...design.layers, layer]
      };
    },

    removeLayer: (design: InsoleDesign, layerId: string): InsoleDesign => {
      return {
        ...design,
        layers: design.layers.filter(layer => layer.id !== layerId)
      };
    },

    mergeLayer: (design: InsoleDesign, sourceId: string, targetId: string): InsoleDesign => {
      const sourceLayer = design.layers.find(l => l.id === sourceId);
      const targetLayer = design.layers.find(l => l.id === targetId);

      if (!sourceLayer || !targetLayer) {
        throw new Error('Source or target layer not found');
      }

      // Perform boolean union operation
      const mergedGeometry = this.booleanOperations.union(
        targetLayer.geometry, 
        sourceLayer.geometry
      );

      const updatedLayers = design.layers
        .filter(l => l.id !== sourceId)
        .map(l => l.id === targetId ? { ...l, geometry: mergedGeometry } : l);

      return {
        ...design,
        layers: updatedLayers
      };
    },

    reorderLayers: (design: InsoleDesign, newOrder: string[]): InsoleDesign => {
      const reorderedLayers = newOrder.map(id => 
        design.layers.find(layer => layer.id === id)!
      ).filter(Boolean);

      return {
        ...design,
        layers: reorderedLayers
      };
    },

    toggleLayerVisibility: (design: InsoleDesign, layerId: string): InsoleDesign => {
      return {
        ...design,
        layers: design.layers.map(layer => 
          layer.id === layerId 
            ? { ...layer, visible: !layer.visible }
            : layer
        )
      };
    },

    setLayerOpacity: (design: InsoleDesign, layerId: string, opacity: number): InsoleDesign => {
      return {
        ...design,
        layers: design.layers.map(layer => 
          layer.id === layerId 
            ? { ...layer, opacity: Math.max(0, Math.min(1, opacity)) }
            : layer
        )
      };
    }
  };

  /**
   * Boolean operations for geometry manipulation
   */
  booleanOperations = {
    union: (geo1: THREE.BufferGeometry, geo2: THREE.BufferGeometry): THREE.BufferGeometry => {
      // Simplified boolean union - in production would use a proper CSG library
      const mergedGeometry = new THREE.BufferGeometry();
      
      // Combine vertices
      const positions1 = geo1.attributes.position.array as Float32Array;
      const positions2 = geo2.attributes.position.array as Float32Array;
      const combinedPositions = new Float32Array(positions1.length + positions2.length);
      combinedPositions.set(positions1, 0);
      combinedPositions.set(positions2, positions1.length);
      
      mergedGeometry.setAttribute('position', new THREE.BufferAttribute(combinedPositions, 3));
      mergedGeometry.computeVertexNormals();
      
      return mergedGeometry;
    },

    subtract: (base: THREE.BufferGeometry, cutter: THREE.BufferGeometry): THREE.BufferGeometry => {
      // Simplified subtraction - would need proper CSG implementation
      console.log('Boolean subtraction not fully implemented in demo');
      return base.clone();
    },

    intersect: (geo1: THREE.BufferGeometry, geo2: THREE.BufferGeometry): THREE.BufferGeometry => {
      // Simplified intersection - would need proper CSG implementation
      console.log('Boolean intersection not fully implemented in demo');
      return geo1.clone();
    }
  };

  /**
   * Apply correction template to insole design
   */
  applyCorrection(
    design: InsoleDesign,
    correction: CorrectionTemplate,
    parameters: CorrectionParameters,
    blendMode: BlendMode = BlendMode.ADD
  ): InsoleDesign {
    // Clone the correction geometry and apply parameters
    const correctionGeometry = correction.geometry.clone();
    
    // Apply transformations
    correctionGeometry.translate(
      parameters.position.x,
      parameters.position.y,
      parameters.position.z
    );
    
    correctionGeometry.rotateX(parameters.rotation.x);
    correctionGeometry.rotateY(parameters.rotation.y);
    correctionGeometry.rotateZ(parameters.rotation.z);
    
    correctionGeometry.scale(
      parameters.scale.x,
      parameters.scale.y,
      parameters.scale.z
    );

    // Create new layer for correction
    const correctionLayer: InsoleLayer = {
      id: `correction_${correction.id}_${Date.now()}`,
      name: correction.name,
      geometry: correctionGeometry,
      material: {
        density: parameters.density,
        hardness: parameters.stiffness * 100,
        elasticity: 1 - parameters.stiffness,
        durability: 0.8,
        breathability: 0.5,
        antibacterial: false
      },
      visible: true,
      locked: false,
      opacity: 1.0,
      blendMode
    };

    // Apply blending with existing geometry
    const blendedGeometry = this.blendGeometries(
      design.geometry,
      correctionGeometry,
      parameters.blendRadius,
      blendMode
    );

    return {
      ...design,
      geometry: blendedGeometry,
      layers: [...design.layers, correctionLayer]
    };
  }

  /**
   * Advanced geometry blending with smooth transitions
   */
  blendGeometries(
    base: THREE.BufferGeometry,
    addition: THREE.BufferGeometry,
    blendRadius: number,
    blendMode: BlendMode = BlendMode.ADD
  ): THREE.BufferGeometry {
    // Clone base geometry
    const blendedGeometry = base.clone();
    
    switch (blendMode) {
      case BlendMode.ADD:
        return this.booleanOperations.union(blendedGeometry, addition);
      
      case BlendMode.SUBTRACT:
        return this.booleanOperations.subtract(blendedGeometry, addition);
      
      case BlendMode.INTERSECT:
        return this.booleanOperations.intersect(blendedGeometry, addition);
      
      case BlendMode.MULTIPLY:
        // Multiply blend mode - complex implementation needed
        return this.multiplyBlend(blendedGeometry, addition, blendRadius);
      
      default:
        return blendedGeometry;
    }
  }

  /**
   * Validation system for corrections and modifications
   */
  validateCorrection(
    insole: THREE.BufferGeometry,
    correction: CorrectionTemplate,
    parameters: CorrectionParameters
  ): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Check thickness constraints
    if (parameters.thickness < correction.constraints.minThickness) {
      errors.push(`Thickness ${parameters.thickness}mm is below minimum ${correction.constraints.minThickness}mm`);
    }
    
    if (parameters.thickness > correction.constraints.maxThickness) {
      errors.push(`Thickness ${parameters.thickness}mm exceeds maximum ${correction.constraints.maxThickness}mm`);
    }

    // Check position constraints
    const allowedPositions = correction.constraints.allowedPositions;
    if (!allowedPositions.includes('anywhere')) {
      const position = this.categorizeFootPosition(parameters.position);
      if (!allowedPositions.includes(position)) {
        errors.push(`Position ${position} not allowed for this correction`);
      }
    }

    // Check clearance requirements
    if (this.checkClearance(insole, parameters, correction.constraints.requiredClearance) < correction.constraints.requiredClearance) {
      errors.push(`Insufficient clearance for correction placement`);
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Measurement and analysis tools
   */
  measurements = {
    distance: (point1: THREE.Vector3, point2: THREE.Vector3): number => {
      return point1.distanceTo(point2);
    },

    angle: (point1: THREE.Vector3, vertex: THREE.Vector3, point2: THREE.Vector3): number => {
      const vector1 = point1.clone().sub(vertex).normalize();
      const vector2 = point2.clone().sub(vertex).normalize();
      return vector1.angleTo(vector2);
    },

    volume: (geometry: THREE.BufferGeometry): number => {
      // Calculate volume using divergence theorem
      const positions = geometry.attributes.position.array as Float32Array;
      const indices = geometry.index?.array;
      
      if (!indices) return 0;

      let volume = 0;
      
      for (let i = 0; i < indices.length; i += 3) {
        const a = indices[i] * 3;
        const b = indices[i + 1] * 3;
        const c = indices[i + 2] * 3;

        const v1 = new THREE.Vector3(positions[a], positions[a + 1], positions[a + 2]);
        const v2 = new THREE.Vector3(positions[b], positions[b + 1], positions[b + 2]);
        const v3 = new THREE.Vector3(positions[c], positions[c + 1], positions[c + 2]);

        volume += v1.dot(v2.clone().cross(v3)) / 6;
      }

      return Math.abs(volume);
    },

    surfaceArea: (geometry: THREE.BufferGeometry): number => {
      const positions = geometry.attributes.position.array as Float32Array;
      const indices = geometry.index?.array;
      
      if (!indices) return 0;

      let area = 0;
      
      for (let i = 0; i < indices.length; i += 3) {
        const a = indices[i] * 3;
        const b = indices[i + 1] * 3;
        const c = indices[i + 2] * 3;

        const v1 = new THREE.Vector3(positions[a], positions[a + 1], positions[a + 2]);
        const v2 = new THREE.Vector3(positions[b], positions[b + 1], positions[b + 2]);
        const v3 = new THREE.Vector3(positions[c], positions[c + 1], positions[c + 2]);

        const edge1 = v2.clone().sub(v1);
        const edge2 = v3.clone().sub(v1);
        const cross = edge1.cross(edge2);
        area += cross.length() / 2;
      }

      return area;
    }
  };

  // Private helper methods

  private isVertexInRegion(vertex: THREE.Vector3, region: SelectionRegion): boolean {
    switch (region.type) {
      case 'box':
        return vertex.x >= region.min.x && vertex.x <= region.max.x &&
               vertex.y >= region.min.y && vertex.y <= region.max.y &&
               vertex.z >= region.min.z && vertex.z <= region.max.z;
      
      case 'sphere':
        return vertex.distanceTo(region.center) <= region.radius;
      
      case 'cylinder':
        const distanceFromAxis = Math.sqrt(
          Math.pow(vertex.x - region.center.x, 2) + 
          Math.pow(vertex.z - region.center.z, 2)
        );
        return distanceFromAxis <= region.radius &&
               vertex.y >= region.center.y - region.height / 2 &&
               vertex.y <= region.center.y + region.height / 2;
      
      default:
        return false;
    }
  }

  private smoothVertex(positions: Float32Array, index: number, strength: number): void {
    // Simplified smoothing - would need proper mesh topology information
    const smoothingFactor = strength * 0.1;
    positions[index + 1] *= (1 - smoothingFactor);
  }

  private sculptVertex(positions: Float32Array, index: number, modification: GeometryModification): void {
    // Simplified sculpting operation
    const sculptStrength = modification.value * 0.01;
    positions[index + 1] += sculptStrength;
  }

  private updateSelectionHighlight(): void {
    // Update visual feedback for selected objects
    // Implementation would add/remove highlight materials
  }

  private multiplyBlend(
    base: THREE.BufferGeometry, 
    addition: THREE.BufferGeometry, 
    blendRadius: number
  ): THREE.BufferGeometry {
    // Complex multiply blend operation
    return base.clone();
  }

  private categorizeFootPosition(position: THREE.Vector3): 'heel' | 'arch' | 'forefoot' {
    if (position.z < 0.3) return 'heel';
    if (position.z > 0.7) return 'forefoot';
    return 'arch';
  }

  private checkClearance(
    insole: THREE.BufferGeometry, 
    parameters: CorrectionParameters, 
    requiredClearance: number
  ): number {
    // Simplified clearance check
    return requiredClearance;
  }

  /**
   * Cleanup resources
   */
  dispose(): void {
    this.renderer.dispose();
    this.scene.clear();
  }
}

// Supporting interfaces for the editor core

interface SelectionRegion {
  type: 'box' | 'sphere' | 'cylinder';
  min?: THREE.Vector3;
  max?: THREE.Vector3;
  center: THREE.Vector3;
  radius?: number;
  height?: number;
}

interface VertexSelection {
  geometry: THREE.BufferGeometry;
  indices: number[];
  region: SelectionRegion;
}

interface GeometryModification {
  type: 'elevate' | 'smooth' | 'sculpt' | 'indent';
  value: number;
  falloff?: number;
  brushSize?: number;
}