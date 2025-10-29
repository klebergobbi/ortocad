import * as THREE from 'three';
import { GCodeConfig, MachiningStrategy, Toolpath, MaterialType, RoughingStrategy, FinishingStrategy } from '../../types/orthopedic';

/**
 * Advanced G-Code generator optimized for insole manufacturing
 */
export class GCodeGenerator {
  private machineConfig: GCodeConfig;
  private currentPosition: THREE.Vector3 = new THREE.Vector3();
  private currentFeedRate: number = 1000;
  private currentSpindleSpeed: number = 12000;
  private safeHeight: number = 0.005;

  constructor(config: GCodeConfig) {
    this.machineConfig = config;
    this.safeHeight = config.safeHeight;
  }

  /**
   * Generate complete G-Code for insole manufacturing
   */
  generateGCode(
    geometry: THREE.BufferGeometry,
    strategy: MachiningStrategy,
    material: MaterialType
  ): string {
    const gcode: string[] = [];

    // Header and initialization
    gcode.push(...this.generateHeader());

    // Material-specific setup
    gcode.push(...this.generateMaterialSetup(material));

    // Generate toolpaths
    const toolpaths = this.generateToolpaths(geometry, strategy);

    // Optimize toolpaths for efficiency
    const optimizedToolpaths = this.optimizeToolpaths(toolpaths);

    // Convert toolpaths to G-Code
    gcode.push(...this.toolpathsToGCode(optimizedToolpaths, strategy));

    // Footer and cleanup
    gcode.push(...this.generateFooter());

    return gcode.join('\n');
  }

  /**
   * Generate optimized toolpaths for geometry
   */
  generateToolpaths(geometry: THREE.BufferGeometry, strategy: MachiningStrategy): Toolpath[] {
    const toolpaths: Toolpath[] = [];

    // Analysis phase
    const geometryAnalysis = this.analyzeGeometry(geometry);
    const machiningRegions = this.identifyMachiningRegions(geometryAnalysis);

    // Roughing operations
    if (strategy.roughingStrategy) {
      toolpaths.push(...this.generateRoughingToolpaths(geometry, strategy));
    }

    // Semi-finishing operations
    toolpaths.push(...this.generateSemiFinishingToolpaths(geometry, strategy));

    // Finishing operations
    if (strategy.finishingStrategy) {
      toolpaths.push(...this.generateFinishingToolpaths(geometry, strategy));
    }

    // Cleanup and detail operations
    toolpaths.push(...this.generateDetailToolpaths(geometry, strategy, machiningRegions));

    return toolpaths;
  }

  /**
   * Generate roughing toolpaths for material removal
   */
  private generateRoughingToolpaths(
    geometry: THREE.BufferGeometry,
    strategy: MachiningStrategy
  ): Toolpath[] {
    const toolpaths: Toolpath[] = [];
    const roughingStrategy = strategy.roughingStrategy!;
    const bounds = this.getBounds(geometry);

    switch (roughingStrategy.type) {
      case 'parallel':
        toolpaths.push(...this.generateParallelRoughing(geometry, bounds, roughingStrategy, strategy));
        break;
      case 'contour':
        toolpaths.push(...this.generateContourRoughing(geometry, bounds, roughingStrategy, strategy));
        break;
      case 'spiral':
        toolpaths.push(...this.generateSpiralRoughing(geometry, bounds, roughingStrategy, strategy));
        break;
    }

    return toolpaths;
  }

  /**
   * Generate parallel roughing toolpaths
   */
  private generateParallelRoughing(
    geometry: THREE.BufferGeometry,
    bounds: THREE.Box3,
    roughing: RoughingStrategy,
    strategy: MachiningStrategy
  ): Toolpath[] {
    const toolpaths: Toolpath[] = [];
    const stepover = roughing.stepover;
    const stepdown = roughing.stepdown;

    // Calculate Z levels
    const topZ = bounds.max.y;
    const bottomZ = bounds.min.y + roughing.stock; // Leave stock for finishing
    const zLevels: number[] = [];

    for (let z = topZ; z >= bottomZ; z -= stepdown) {
      zLevels.push(Math.max(z, bottomZ));
    }

    // Generate toolpaths for each Z level
    for (const zLevel of zLevels) {
      const levelToolpaths = this.generateParallelPassesAtLevel(
        geometry,
        bounds,
        zLevel,
        stepover,
        strategy.feedRate,
        strategy.spindleSpeed,
        'X' // Primary direction
      );
      toolpaths.push(...levelToolpaths);

      // Perpendicular passes for better surface finish
      const perpendicularPasses = this.generateParallelPassesAtLevel(
        geometry,
        bounds,
        zLevel,
        stepover * 1.5, // Larger stepover for perpendicular passes
        strategy.feedRate * 0.8,
        strategy.spindleSpeed,
        'Z' // Perpendicular direction
      );
      toolpaths.push(...perpendicularPasses);
    }

    return toolpaths;
  }

  /**
   * Generate parallel passes at a specific Z level
   */
  private generateParallelPassesAtLevel(
    geometry: THREE.BufferGeometry,
    bounds: THREE.Box3,
    zLevel: number,
    stepover: number,
    feedRate: number,
    spindleSpeed: number,
    direction: 'X' | 'Z'
  ): Toolpath[] {
    const toolpaths: Toolpath[] = [];
    const positions = geometry.attributes.position.array as Float32Array;

    let start: number, end: number, step: number;
    let fixedAxis: 'x' | 'z', variableAxis: 'x' | 'z';

    if (direction === 'X') {
      start = bounds.min.z;
      end = bounds.max.z;
      step = stepover;
      fixedAxis = 'z';
      variableAxis = 'x';
    } else {
      start = bounds.min.x;
      end = bounds.max.x;
      step = stepover;
      fixedAxis = 'x';
      variableAxis = 'z';
    }

    let passDirection = 1; // Alternating direction for conventional/climb milling

    for (let pos = start; pos <= end; pos += step) {
      const passPoints = this.getPassPoints(geometry, pos, zLevel, fixedAxis, variableAxis, bounds);
      
      if (passPoints.length > 0) {
        // Sort points based on direction
        passPoints.sort((a, b) => {
          const coord = variableAxis === 'x' ? 'x' : 'z';
          return passDirection > 0 ? a[coord] - b[coord] : b[coord] - a[coord];
        });

        // Create toolpath
        const toolpath: Toolpath = {
          id: `roughing_pass_${direction}_${pos.toFixed(3)}`,
          type: 'linear',
          points: passPoints,
          feedRate: feedRate,
          spindleSpeed: spindleSpeed,
          coolant: true
        };

        toolpaths.push(toolpath);
        passDirection *= -1; // Alternate direction
      }
    }

    return toolpaths;
  }

  /**
   * Generate contour roughing toolpaths
   */
  private generateContourRoughing(
    geometry: THREE.BufferGeometry,
    bounds: THREE.Box3,
    roughing: RoughingStrategy,
    strategy: MachiningStrategy
  ): Toolpath[] {
    const toolpaths: Toolpath[] = [];
    const stepdown = roughing.stepdown;
    const stock = roughing.stock;

    // Generate Z levels
    const zLevels: number[] = [];
    for (let z = bounds.max.y; z >= bounds.min.y + stock; z -= stepdown) {
      zLevels.push(Math.max(z, bounds.min.y + stock));
    }

    // Generate contours at each level
    for (const zLevel of zLevels) {
      const contours = this.generateContoursAtLevel(geometry, zLevel, strategy);
      
      // Offset contours inward for roughing
      const offsetDistance = strategy.toolDiameter / 2 + roughing.stepover;
      const roughingContours = contours.map(contour => 
        this.offsetContour(contour, -offsetDistance)
      ).filter(contour => contour.length > 0);

      // Convert contours to toolpaths
      roughingContours.forEach((contour, index) => {
        const toolpath: Toolpath = {
          id: `roughing_contour_${zLevel.toFixed(3)}_${index}`,
          type: 'linear',
          points: contour,
          feedRate: strategy.feedRate,
          spindleSpeed: strategy.spindleSpeed,
          coolant: true
        };
        toolpaths.push(toolpath);
      });
    }

    return toolpaths;
  }

  /**
   * Generate spiral roughing toolpaths
   */
  private generateSpiralRoughing(
    geometry: THREE.BufferGeometry,
    bounds: THREE.Box3,
    roughing: RoughingStrategy,
    strategy: MachiningStrategy
  ): Toolpath[] {
    const toolpaths: Toolpath[] = [];
    const center = bounds.getCenter(new THREE.Vector3());
    const maxRadius = Math.max(bounds.getSize(new THREE.Vector3()).x, bounds.getSize(new THREE.Vector3()).z) / 2;
    const stepdown = roughing.stepdown;
    const stepover = roughing.stepover;

    // Generate Z levels
    const zLevels: number[] = [];
    for (let z = bounds.max.y; z >= bounds.min.y + roughing.stock; z -= stepdown) {
      zLevels.push(Math.max(z, bounds.min.y + roughing.stock));
    }

    // Generate spiral for each Z level
    for (const zLevel of zLevels) {
      const spiralPoints: THREE.Vector3[] = [];
      const angularStep = Math.PI / 180; // 1 degree steps
      let radius = stepover;

      while (radius <= maxRadius) {
        for (let angle = 0; angle < Math.PI * 2; angle += angularStep) {
          const x = center.x + radius * Math.cos(angle);
          const z = center.z + radius * Math.sin(angle);
          const y = this.getSurfaceHeightAt(geometry, x, z);

          if (y >= zLevel) {
            spiralPoints.push(new THREE.Vector3(x, zLevel, z));
          }
        }
        radius += stepover;
      }

      if (spiralPoints.length > 0) {
        const toolpath: Toolpath = {
          id: `spiral_roughing_${zLevel.toFixed(3)}`,
          type: 'linear',
          points: spiralPoints,
          feedRate: strategy.feedRate,
          spindleSpeed: strategy.spindleSpeed,
          coolant: true
        };
        toolpaths.push(toolpath);
      }
    }

    return toolpaths;
  }

  /**
   * Generate semi-finishing toolpaths
   */
  private generateSemiFinishingToolpaths(
    geometry: THREE.BufferGeometry,
    strategy: MachiningStrategy
  ): Toolpath[] {
    const toolpaths: Toolpath[] = [];
    const bounds = this.getBounds(geometry);

    // Semi-finishing with smaller stepover than roughing
    const semiStepover = strategy.stepover * 0.6;
    const semiStepdown = strategy.stepdown * 0.5;

    // Generate semi-finishing passes
    const zLevels: number[] = [];
    for (let z = bounds.max.y; z >= bounds.min.y; z -= semiStepdown) {
      zLevels.push(Math.max(z, bounds.min.y));
    }

    for (const zLevel of zLevels) {
      const semiFinishPasses = this.generateParallelPassesAtLevel(
        geometry,
        bounds,
        zLevel,
        semiStepover,
        strategy.feedRate * 0.8, // Slower for better surface finish
        strategy.spindleSpeed,
        'X'
      );
      toolpaths.push(...semiFinishPasses);
    }

    return toolpaths;
  }

  /**
   * Generate finishing toolpaths
   */
  private generateFinishingToolpaths(
    geometry: THREE.BufferGeometry,
    strategy: MachiningStrategy
  ): Toolpath[] {
    const toolpaths: Toolpath[] = [];
    const finishing = strategy.finishingStrategy!;
    const bounds = this.getBounds(geometry);

    switch (finishing.type) {
      case 'parallel':
        toolpaths.push(...this.generateParallelFinishing(geometry, bounds, finishing, strategy));
        break;
      case 'contour':
        toolpaths.push(...this.generateContourFinishing(geometry, bounds, finishing, strategy));
        break;
      case 'radial':
        toolpaths.push(...this.generateRadialFinishing(geometry, bounds, finishing, strategy));
        break;
      case '3d_offset':
        toolpaths.push(...this.generate3DOffsetFinishing(geometry, bounds, finishing, strategy));
        break;
    }

    return toolpaths;
  }

  /**
   * Generate parallel finishing toolpaths
   */
  private generateParallelFinishing(
    geometry: THREE.BufferGeometry,
    bounds: THREE.Box3,
    finishing: FinishingStrategy,
    strategy: MachiningStrategy
  ): Toolpath[] {
    const toolpaths: Toolpath[] = [];
    const stepover = finishing.stepover;

    // Fine Z steps for finishing
    const zLevels: number[] = [];
    for (let z = bounds.max.y; z >= bounds.min.y; z -= finishing.stepdown) {
      zLevels.push(Math.max(z, bounds.min.y));
    }

    for (const zLevel of zLevels) {
      // X direction passes
      const xPasses = this.generateParallelPassesAtLevel(
        geometry,
        bounds,
        zLevel,
        stepover,
        strategy.feedRate * 0.6, // Slower for finishing
        strategy.spindleSpeed * 0.8, // Lower RPM for finish
        'X'
      );
      toolpaths.push(...xPasses);

      // Z direction passes for cross-hatch pattern
      const zPasses = this.generateParallelPassesAtLevel(
        geometry,
        bounds,
        zLevel,
        stepover,
        strategy.feedRate * 0.6,
        strategy.spindleSpeed * 0.8,
        'Z'
      );
      toolpaths.push(...zPasses);
    }

    return toolpaths;
  }

  /**
   * Generate contour finishing toolpaths
   */
  private generateContourFinishing(
    geometry: THREE.BufferGeometry,
    bounds: THREE.Box3,
    finishing: FinishingStrategy,
    strategy: MachiningStrategy
  ): Toolpath[] {
    const toolpaths: Toolpath[] = [];
    const stepdown = finishing.stepdown;

    // Generate fine Z levels for contour finishing
    const zLevels: number[] = [];
    for (let z = bounds.max.y; z >= bounds.min.y; z -= stepdown) {
      zLevels.push(Math.max(z, bounds.min.y));
    }

    for (const zLevel of zLevels) {
      const contours = this.generateContoursAtLevel(geometry, zLevel, strategy);
      
      contours.forEach((contour, index) => {
        if (contour.length > 3) { // Valid contour
          const toolpath: Toolpath = {
            id: `finish_contour_${zLevel.toFixed(3)}_${index}`,
            type: 'linear',
            points: contour,
            feedRate: strategy.feedRate * 0.5, // Very slow for smooth finish
            spindleSpeed: strategy.spindleSpeed * 0.9,
            coolant: false // No coolant for fine finish
          };
          toolpaths.push(toolpath);
        }
      });
    }

    return toolpaths;
  }

  /**
   * Generate radial finishing toolpaths
   */
  private generateRadialFinishing(
    geometry: THREE.BufferGeometry,
    bounds: THREE.Box3,
    finishing: FinishingStrategy,
    strategy: MachiningStrategy
  ): Toolpath[] {
    const toolpaths: Toolpath[] = [];
    const center = bounds.getCenter(new THREE.Vector3());
    const maxRadius = Math.max(bounds.getSize(new THREE.Vector3()).x, bounds.getSize(new THREE.Vector3()).z) / 2;
    const radialStep = finishing.stepover;
    const angularStep = Math.PI / 90; // 2 degree steps

    for (let radius = radialStep; radius <= maxRadius; radius += radialStep) {
      const radialPoints: THREE.Vector3[] = [];
      
      for (let angle = 0; angle < Math.PI * 2; angle += angularStep) {
        const x = center.x + radius * Math.cos(angle);
        const z = center.z + radius * Math.sin(angle);
        const y = this.getSurfaceHeightAt(geometry, x, z);

        if (this.isPointInsideGeometry(new THREE.Vector3(x, y, z), geometry)) {
          radialPoints.push(new THREE.Vector3(x, y, z));
        }
      }

      if (radialPoints.length > 0) {
        const toolpath: Toolpath = {
          id: `radial_finish_${radius.toFixed(3)}`,
          type: 'linear',
          points: radialPoints,
          feedRate: strategy.feedRate * 0.4,
          spindleSpeed: strategy.spindleSpeed,
          coolant: false
        };
        toolpaths.push(toolpath);
      }
    }

    return toolpaths;
  }

  /**
   * Generate 3D offset finishing toolpaths
   */
  private generate3DOffsetFinishing(
    geometry: THREE.BufferGeometry,
    bounds: THREE.Box3,
    finishing: FinishingStrategy,
    strategy: MachiningStrategy
  ): Toolpath[] {
    const toolpaths: Toolpath[] = [];
    
    // This would implement true 3D surface following
    // For now, we'll use a combination of parallel and contour
    const parallelPasses = this.generateParallelFinishing(geometry, bounds, finishing, strategy);
    const contourPasses = this.generateContourFinishing(geometry, bounds, finishing, strategy);
    
    toolpaths.push(...parallelPasses);
    toolpaths.push(...contourPasses);

    return toolpaths;
  }

  /**
   * Generate detail toolpaths for complex areas
   */
  private generateDetailToolpaths(
    geometry: THREE.BufferGeometry,
    strategy: MachiningStrategy,
    regions: MachiningRegion[]
  ): Toolpath[] {
    const toolpaths: Toolpath[] = [];

    // Generate detail toolpaths for identified complex regions
    for (const region of regions) {
      switch (region.type) {
        case 'arch_detail':
          toolpaths.push(...this.generateArchDetailToolpaths(region, strategy));
          break;
        case 'heel_detail':
          toolpaths.push(...this.generateHeelDetailToolpaths(region, strategy));
          break;
        case 'edge_detail':
          toolpaths.push(...this.generateEdgeDetailToolpaths(region, strategy));
          break;
      }
    }

    return toolpaths;
  }

  /**
   * Optimize toolpaths for manufacturing efficiency
   */
  optimizeToolpaths(toolpaths: Toolpath[]): Toolpath[] {
    let optimized = [...toolpaths];

    // Sort by Z height (top to bottom)
    optimized = this.sortByZHeight(optimized);

    // Optimize travel moves
    optimized = this.optimizeTravelMoves(optimized);

    // Merge compatible toolpaths
    optimized = this.mergeCompatibleToolpaths(optimized);

    // Add transition moves
    optimized = this.addTransitionMoves(optimized);

    return optimized;
  }

  /**
   * Convert toolpaths to G-Code
   */
  private toolpathsToGCode(toolpaths: Toolpath[], strategy: MachiningStrategy): string[] {
    const gcode: string[] = [];
    let currentZ = this.safeHeight;

    for (const toolpath of toolpaths) {
      gcode.push(`; Toolpath: ${toolpath.id}`);
      
      // Set spindle speed
      if (toolpath.spindleSpeed !== this.currentSpindleSpeed) {
        gcode.push(`S${toolpath.spindleSpeed} M3`);
        this.currentSpindleSpeed = toolpath.spindleSpeed;
      }

      // Set feedrate
      if (toolpath.feedRate !== this.currentFeedRate) {
        gcode.push(`F${toolpath.feedRate}`);
        this.currentFeedRate = toolpath.feedRate;
      }

      // Coolant control
      if (toolpath.coolant) {
        gcode.push('M8 ; Coolant on');
      } else {
        gcode.push('M9 ; Coolant off');
      }

      // Move to first point at safe height
      if (toolpath.points.length > 0) {
        const firstPoint = toolpath.points[0];
        gcode.push(`G0 X${firstPoint.x.toFixed(4)} Z${firstPoint.z.toFixed(4)} ; Rapid to start`);
        
        // Plunge to working depth
        gcode.push(`G1 Y${firstPoint.y.toFixed(4)} ; Plunge`);

        // Execute toolpath
        for (let i = 1; i < toolpath.points.length; i++) {
          const point = toolpath.points[i];
          gcode.push(`G1 X${point.x.toFixed(4)} Y${point.y.toFixed(4)} Z${point.z.toFixed(4)}`);
        }

        // Retract to safe height
        gcode.push(`G0 Y${this.safeHeight.toFixed(4)} ; Retract`);
      }

      gcode.push(''); // Empty line for readability
    }

    return gcode;
  }

  /**
   * Generate G-Code header
   */
  private generateHeader(): string[] {
    return [
      '; Generated by OrthoFoot 3D CAM System',
      `; Date: ${new Date().toISOString()}`,
      `; Units: ${this.machineConfig.units}`,
      `; Machine: ${this.machineConfig.machineType}`,
      ';',
      'G21 ; Metric units',
      'G90 ; Absolute positioning',
      'G94 ; Feed rate per minute',
      'G17 ; XY plane selection',
      'G40 ; Cancel tool radius compensation',
      'G49 ; Cancel tool length compensation',
      'G80 ; Cancel canned cycles',
      '',
      '; Machine setup',
      `G0 X${this.machineConfig.homePosition.x} Y${this.machineConfig.homePosition.y} Z${this.machineConfig.homePosition.z}`,
      'M3 S12000 ; Spindle on, 12000 RPM',
      'G4 P2 ; Wait 2 seconds for spindle to reach speed',
      ''
    ];
  }

  /**
   * Generate material-specific setup
   */
  private generateMaterialSetup(material: MaterialType): string[] {
    const setup: string[] = [];
    
    switch (material) {
      case MaterialType.EVA:
        setup.push('; EVA Foam setup');
        setup.push('S8000 ; Lower RPM for foam');
        setup.push('F1200 ; Moderate feed rate');
        break;
      case MaterialType.TPU:
        setup.push('; TPU setup');
        setup.push('S6000 ; Low RPM for flexible material');
        setup.push('F800 ; Slow feed rate');
        break;
      case MaterialType.CORK:
        setup.push('; Cork setup');
        setup.push('S10000 ; Medium RPM');
        setup.push('F1500 ; Standard feed rate');
        break;
      case MaterialType.CARBON_FIBER:
        setup.push('; Carbon fiber setup');
        setup.push('S15000 ; High RPM');
        setup.push('F600 ; Slow feed rate');
        setup.push('M8 ; Coolant on');
        break;
      default:
        setup.push('; Default material setup');
        setup.push('S12000');
        setup.push('F1000');
    }
    
    setup.push('');
    return setup;
  }

  /**
   * Generate G-Code footer
   */
  private generateFooter(): string[] {
    return [
      '',
      '; End of program',
      'M5 ; Spindle stop',
      'M9 ; Coolant off',
      `G0 X${this.machineConfig.homePosition.x} Y${this.machineConfig.homePosition.y} Z${this.machineConfig.homePosition.z} ; Return home`,
      'M30 ; Program end',
      ''
    ];
  }

  // Helper methods

  private analyzeGeometry(geometry: THREE.BufferGeometry): GeometryAnalysis {
    const bounds = this.getBounds(geometry);
    const complexity = this.calculateComplexity(geometry);
    
    return {
      bounds,
      complexity,
      volume: this.calculateVolume(geometry),
      surfaceArea: this.calculateSurfaceArea(geometry),
      aspectRatio: bounds.getSize(new THREE.Vector3()).x / bounds.getSize(new THREE.Vector3()).z
    };
  }

  private identifyMachiningRegions(analysis: GeometryAnalysis): MachiningRegion[] {
    const regions: MachiningRegion[] = [];
    
    // Identify arch region
    regions.push({
      type: 'arch_detail',
      bounds: new THREE.Box3(
        new THREE.Vector3(analysis.bounds.min.x, analysis.bounds.min.y, analysis.bounds.min.z + 0.2),
        new THREE.Vector3(analysis.bounds.max.x, analysis.bounds.max.y, analysis.bounds.max.z - 0.2)
      ),
      complexity: 'high',
      requiredTolerance: 0.1
    });

    // Identify heel region
    regions.push({
      type: 'heel_detail',
      bounds: new THREE.Box3(
        new THREE.Vector3(analysis.bounds.min.x, analysis.bounds.min.y, analysis.bounds.min.z),
        new THREE.Vector3(analysis.bounds.max.x, analysis.bounds.max.y, analysis.bounds.min.z + 0.3)
      ),
      complexity: 'medium',
      requiredTolerance: 0.2
    });

    return regions;
  }

  private getBounds(geometry: THREE.BufferGeometry): THREE.Box3 {
    geometry.computeBoundingBox();
    return geometry.boundingBox!.clone();
  }

  private calculateComplexity(geometry: THREE.BufferGeometry): number {
    // Simplified complexity calculation based on vertex count and surface variation
    const vertexCount = geometry.attributes.position.count;
    return Math.min(1.0, vertexCount / 10000);
  }

  private calculateVolume(geometry: THREE.BufferGeometry): number {
    // Volume calculation using divergence theorem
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
  }

  private calculateSurfaceArea(geometry: THREE.BufferGeometry): number {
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

  private getPassPoints(
    geometry: THREE.BufferGeometry,
    fixedPos: number,
    zLevel: number,
    fixedAxis: 'x' | 'z',
    variableAxis: 'x' | 'z',
    bounds: THREE.Box3
  ): THREE.Vector3[] {
    const points: THREE.Vector3[] = [];
    const tolerance = 0.001;
    
    const start = variableAxis === 'x' ? bounds.min.x : bounds.min.z;
    const end = variableAxis === 'x' ? bounds.max.x : bounds.max.z;
    const step = 0.001; // 1mm resolution
    
    for (let pos = start; pos <= end; pos += step) {
      const x = fixedAxis === 'x' ? fixedPos : pos;
      const z = fixedAxis === 'z' ? fixedPos : pos;
      const surfaceHeight = this.getSurfaceHeightAt(geometry, x, z);
      
      if (surfaceHeight >= zLevel - tolerance) {
        points.push(new THREE.Vector3(x, zLevel, z));
      }
    }
    
    return points;
  }

  private getSurfaceHeightAt(geometry: THREE.BufferGeometry, x: number, z: number): number {
    const positions = geometry.attributes.position.array as Float32Array;
    let maxHeight = 0;
    const tolerance = 0.005;
    
    for (let i = 0; i < positions.length; i += 3) {
      const vx = positions[i];
      const vy = positions[i + 1];
      const vz = positions[i + 2];
      
      if (Math.abs(vx - x) < tolerance && Math.abs(vz - z) < tolerance) {
        maxHeight = Math.max(maxHeight, vy);
      }
    }
    
    return maxHeight;
  }

  private generateContoursAtLevel(
    geometry: THREE.BufferGeometry,
    zLevel: number,
    strategy: MachiningStrategy
  ): THREE.Vector3[][] {
    // Simplified contour generation - in production would use proper contouring algorithm
    const contours: THREE.Vector3[][] = [];
    const bounds = this.getBounds(geometry);
    const center = bounds.getCenter(new THREE.Vector3());
    const radius = Math.min(bounds.getSize(new THREE.Vector3()).x, bounds.getSize(new THREE.Vector3()).z) / 2;
    
    // Generate circular contour as example
    const contour: THREE.Vector3[] = [];
    const steps = 64;
    
    for (let i = 0; i <= steps; i++) {
      const angle = (i / steps) * Math.PI * 2;
      const x = center.x + radius * Math.cos(angle);
      const z = center.z + radius * Math.sin(angle);
      const y = this.getSurfaceHeightAt(geometry, x, z);
      
      if (y >= zLevel) {
        contour.push(new THREE.Vector3(x, zLevel, z));
      }
    }
    
    if (contour.length > 3) {
      contours.push(contour);
    }
    
    return contours;
  }

  private offsetContour(contour: THREE.Vector3[], distance: number): THREE.Vector3[] {
    // Simplified contour offsetting - in production would use proper offset algorithm
    const offset: THREE.Vector3[] = [];
    const center = new THREE.Vector3();
    
    // Calculate centroid
    for (const point of contour) {
      center.add(point);
    }
    center.divideScalar(contour.length);
    
    // Offset points toward/away from center
    for (const point of contour) {
      const direction = point.clone().sub(center).normalize();
      const offsetPoint = point.clone().add(direction.multiplyScalar(distance));
      offset.push(offsetPoint);
    }
    
    return offset;
  }

  private isPointInsideGeometry(point: THREE.Vector3, geometry: THREE.BufferGeometry): boolean {
    // Simplified inside test
    const bounds = this.getBounds(geometry);
    return bounds.containsPoint(point);
  }

  private generateArchDetailToolpaths(region: MachiningRegion, strategy: MachiningStrategy): Toolpath[] {
    // Generate specialized arch toolpaths
    return [];
  }

  private generateHeelDetailToolpaths(region: MachiningRegion, strategy: MachiningStrategy): Toolpath[] {
    // Generate specialized heel toolpaths
    return [];
  }

  private generateEdgeDetailToolpaths(region: MachiningRegion, strategy: MachiningStrategy): Toolpath[] {
    // Generate edge cleanup toolpaths
    return [];
  }

  private sortByZHeight(toolpaths: Toolpath[]): Toolpath[] {
    return toolpaths.sort((a, b) => {
      const avgZA = a.points.reduce((sum, p) => sum + p.y, 0) / a.points.length;
      const avgZB = b.points.reduce((sum, p) => sum + p.y, 0) / b.points.length;
      return avgZB - avgZA; // Descending order (top to bottom)
    });
  }

  private optimizeTravelMoves(toolpaths: Toolpath[]): Toolpath[] {
    // Minimize travel distance between toolpaths
    return toolpaths;
  }

  private mergeCompatibleToolpaths(toolpaths: Toolpath[]): Toolpath[] {
    // Merge toolpaths with same parameters
    return toolpaths;
  }

  private addTransitionMoves(toolpaths: Toolpath[]): Toolpath[] {
    // Add safe transition moves between toolpaths
    return toolpaths;
  }
}

// Supporting interfaces

interface GeometryAnalysis {
  bounds: THREE.Box3;
  complexity: number;
  volume: number;
  surfaceArea: number;
  aspectRatio: number;
}

interface MachiningRegion {
  type: 'arch_detail' | 'heel_detail' | 'edge_detail' | 'general';
  bounds: THREE.Box3;
  complexity: 'low' | 'medium' | 'high';
  requiredTolerance: number;
}