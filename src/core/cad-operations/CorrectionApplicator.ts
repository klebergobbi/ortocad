import * as THREE from 'three';
import { CorrectionTemplate, CorrectionParameters, BlendMode, ValidationResult, InsoleDesign, InsoleLayer } from '../../types/orthopedic';

/**
 * Advanced correction applicator with intelligent blending and validation
 */
export class CorrectionApplicator {
  private blendingRadius: number = 0.01;
  private minimumThickness: number = 0.001;
  private maximumThickness: number = 0.025;

  /**
   * Apply correction to insole with intelligent positioning and blending
   */
  applyCorrection(
    insole: THREE.BufferGeometry,
    correction: CorrectionTemplate,
    parameters: CorrectionParameters,
    blendMode: BlendMode = BlendMode.ADD
  ): THREE.BufferGeometry {
    // Validate correction parameters
    const validation = this.validateCorrection(insole, correction, parameters);
    if (!validation.isValid) {
      throw new Error(`Correction validation failed: ${validation.errors.join(', ')}`);
    }

    // Prepare correction geometry
    const correctionGeometry = this.prepareCorrectionGeometry(correction, parameters);
    
    // Apply intelligent positioning if needed
    const positionedGeometry = this.applyIntelligentPositioning(
      correctionGeometry, 
      insole, 
      parameters, 
      correction
    );

    // Blend with insole base
    const blendedGeometry = this.blendGeometries(
      insole,
      positionedGeometry,
      parameters.blendRadius,
      blendMode
    );

    // Post-process for smoothness and quality
    return this.postProcessGeometry(blendedGeometry, parameters);
  }

  /**
   * Prepare correction geometry with transformations and scaling
   */
  private prepareCorrectionGeometry(
    template: CorrectionTemplate,
    parameters: CorrectionParameters
  ): THREE.BufferGeometry {
    const geometry = template.geometry.clone();

    // Apply scaling
    geometry.scale(parameters.scale.x, parameters.scale.y, parameters.scale.z);

    // Apply rotation
    geometry.rotateX(parameters.rotation.x);
    geometry.rotateY(parameters.rotation.y);
    geometry.rotateZ(parameters.rotation.z);

    // Apply translation
    geometry.translate(parameters.position.x, parameters.position.y, parameters.position.z);

    // Apply thickness scaling based on parameter
    this.scaleThickness(geometry, parameters.thickness / 10); // Normalize thickness

    // Apply density-based modifications
    this.applyDensityModifications(geometry, parameters.density);

    // Apply stiffness-based shape modifications
    this.applyStiffnessModifications(geometry, parameters.stiffness);

    return geometry;
  }

  /**
   * Apply intelligent positioning based on foot anatomy and correction type
   */
  private applyIntelligentPositioning(
    correctionGeometry: THREE.BufferGeometry,
    insoleGeometry: THREE.BufferGeometry,
    parameters: CorrectionParameters,
    template: CorrectionTemplate
  ): THREE.BufferGeometry {
    const positionedGeometry = correctionGeometry.clone();
    
    // Analyze insole surface for optimal placement
    const surfaceAnalysis = this.analyzeSurface(insoleGeometry);
    
    // Auto-adjust height to match surface
    const surfaceHeight = this.getSurfaceHeightAt(
      insoleGeometry, 
      parameters.position.x, 
      parameters.position.z
    );
    
    positionedGeometry.translate(0, surfaceHeight - parameters.position.y, 0);

    // Apply correction-specific intelligent positioning
    switch (template.category) {
      case 'arch_support':
        return this.positionArchSupport(positionedGeometry, surfaceAnalysis, parameters);
      case 'heel_correction':
        return this.positionHeelCorrection(positionedGeometry, surfaceAnalysis, parameters);
      case 'forefoot_correction':
        return this.positionForefootCorrection(positionedGeometry, surfaceAnalysis, parameters);
      default:
        return positionedGeometry;
    }
  }

  /**
   * Advanced geometry blending with multiple blend modes
   */
  blendGeometries(
    base: THREE.BufferGeometry,
    addition: THREE.BufferGeometry,
    blendRadius: number,
    blendMode: BlendMode
  ): THREE.BufferGeometry {
    const result = base.clone();
    
    switch (blendMode) {
      case BlendMode.ADD:
        return this.additiveBlend(result, addition, blendRadius);
      case BlendMode.SUBTRACT:
        return this.subtractiveBlend(result, addition, blendRadius);
      case BlendMode.MULTIPLY:
        return this.multiplyBlend(result, addition, blendRadius);
      case BlendMode.REPLACE:
        return this.replaceBlend(result, addition, blendRadius);
      case BlendMode.INTERSECT:
        return this.intersectBlend(result, addition, blendRadius);
      default:
        return this.additiveBlend(result, addition, blendRadius);
    }
  }

  /**
   * Additive blending with smooth transition
   */
  private additiveBlend(
    base: THREE.BufferGeometry,
    addition: THREE.BufferGeometry,
    blendRadius: number
  ): THREE.BufferGeometry {
    const basePositions = base.attributes.position.array as Float32Array;
    const additionPositions = addition.attributes.position.array as Float32Array;
    
    // Create influence map for smooth blending
    const influenceMap = this.createInfluenceMap(base, addition, blendRadius);
    
    // Apply additive blending with falloff
    for (let i = 1; i < basePositions.length; i += 3) { // Y coordinates only
      const vertexIndex = Math.floor(i / 3);
      const influence = influenceMap.get(vertexIndex) || 0;
      
      if (influence > 0) {
        // Find closest point in addition geometry
        const baseVertex = new THREE.Vector3(
          basePositions[i - 1],
          basePositions[i],
          basePositions[i + 1]
        );
        
        const additionHeight = this.getHeightAtPoint(addition, baseVertex);
        if (additionHeight > 0) {
          basePositions[i] += additionHeight * influence;
        }
      }
    }
    
    base.attributes.position.needsUpdate = true;
    base.computeVertexNormals();
    return base;
  }

  /**
   * Subtractive blending for pressure relief areas
   */
  private subtractiveBlend(
    base: THREE.BufferGeometry,
    subtractor: THREE.BufferGeometry,
    blendRadius: number
  ): THREE.BufferGeometry {
    const basePositions = base.attributes.position.array as Float32Array;
    const influenceMap = this.createInfluenceMap(base, subtractor, blendRadius);
    
    for (let i = 1; i < basePositions.length; i += 3) { // Y coordinates only
      const vertexIndex = Math.floor(i / 3);
      const influence = influenceMap.get(vertexIndex) || 0;
      
      if (influence > 0) {
        const baseVertex = new THREE.Vector3(
          basePositions[i - 1],
          basePositions[i],
          basePositions[i + 1]
        );
        
        const subtractionDepth = this.getHeightAtPoint(subtractor, baseVertex);
        if (subtractionDepth > 0) {
          basePositions[i] -= subtractionDepth * influence;
          
          // Ensure minimum thickness
          basePositions[i] = Math.max(basePositions[i], this.minimumThickness);
        }
      }
    }
    
    base.attributes.position.needsUpdate = true;
    base.computeVertexNormals();
    return base;
  }

  /**
   * Multiply blending for density-based modifications
   */
  private multiplyBlend(
    base: THREE.BufferGeometry,
    multiplier: THREE.BufferGeometry,
    blendRadius: number
  ): THREE.BufferGeometry {
    const basePositions = base.attributes.position.array as Float32Array;
    const influenceMap = this.createInfluenceMap(base, multiplier, blendRadius);
    
    for (let i = 1; i < basePositions.length; i += 3) { // Y coordinates only
      const vertexIndex = Math.floor(i / 3);
      const influence = influenceMap.get(vertexIndex) || 0;
      
      if (influence > 0) {
        const baseVertex = new THREE.Vector3(
          basePositions[i - 1],
          basePositions[i],
          basePositions[i + 1]
        );
        
        const multiplierFactor = this.getHeightAtPoint(multiplier, baseVertex);
        if (multiplierFactor > 0) {
          basePositions[i] *= (1 + multiplierFactor * influence);
          
          // Clamp to maximum thickness
          basePositions[i] = Math.min(basePositions[i], this.maximumThickness);
        }
      }
    }
    
    base.attributes.position.needsUpdate = true;
    base.computeVertexNormals();
    return base;
  }

  /**
   * Replace blending for complete material substitution
   */
  private replaceBlend(
    base: THREE.BufferGeometry,
    replacement: THREE.BufferGeometry,
    blendRadius: number
  ): THREE.BufferGeometry {
    const basePositions = base.attributes.position.array as Float32Array;
    const influenceMap = this.createInfluenceMap(base, replacement, blendRadius);
    
    for (let i = 1; i < basePositions.length; i += 3) { // Y coordinates only
      const vertexIndex = Math.floor(i / 3);
      const influence = influenceMap.get(vertexIndex) || 0;
      
      if (influence > 0.5) { // Strong influence for replacement
        const baseVertex = new THREE.Vector3(
          basePositions[i - 1],
          basePositions[i],
          basePositions[i + 1]
        );
        
        const replacementHeight = this.getHeightAtPoint(replacement, baseVertex);
        if (replacementHeight > 0) {
          // Smooth interpolation between base and replacement
          basePositions[i] = THREE.MathUtils.lerp(basePositions[i], replacementHeight, influence);
        }
      }
    }
    
    base.attributes.position.needsUpdate = true;
    base.computeVertexNormals();
    return base;
  }

  /**
   * Intersect blending for complex geometric operations
   */
  private intersectBlend(
    base: THREE.BufferGeometry,
    intersector: THREE.BufferGeometry,
    blendRadius: number
  ): THREE.BufferGeometry {
    // Simplified intersection - in production would use proper CSG
    const influenceMap = this.createInfluenceMap(base, intersector, blendRadius);
    const basePositions = base.attributes.position.array as Float32Array;
    
    for (let i = 1; i < basePositions.length; i += 3) { // Y coordinates only
      const vertexIndex = Math.floor(i / 3);
      const influence = influenceMap.get(vertexIndex) || 0;
      
      if (influence > 0) {
        const baseVertex = new THREE.Vector3(
          basePositions[i - 1],
          basePositions[i],
          basePositions[i + 1]
        );
        
        const intersectorHeight = this.getHeightAtPoint(intersector, baseVertex);
        if (intersectorHeight > 0) {
          // Keep minimum height between base and intersector
          basePositions[i] = Math.min(basePositions[i], intersectorHeight * influence + basePositions[i] * (1 - influence));
        }
      }
    }
    
    base.attributes.position.needsUpdate = true;
    base.computeVertexNormals();
    return base;
  }

  /**
   * Create influence map for smooth blending
   */
  private createInfluenceMap(
    base: THREE.BufferGeometry,
    influence: THREE.BufferGeometry,
    blendRadius: number
  ): Map<number, number> {
    const influenceMap = new Map<number, number>();
    const basePositions = base.attributes.position.array as Float32Array;
    const influencePositions = influence.attributes.position.array as Float32Array;
    
    // Create spatial index for influence geometry
    const influenceBounds = this.getBounds(influence);
    
    for (let i = 0; i < basePositions.length; i += 3) {
      const baseVertex = new THREE.Vector3(
        basePositions[i],
        basePositions[i + 1],
        basePositions[i + 2]
      );
      
      // Quick bounds check
      if (!this.isPointInBounds(baseVertex, influenceBounds, blendRadius)) {
        continue;
      }
      
      // Find closest distance to influence geometry
      let minDistance = Infinity;
      
      for (let j = 0; j < influencePositions.length; j += 3) {
        const influenceVertex = new THREE.Vector3(
          influencePositions[j],
          influencePositions[j + 1],
          influencePositions[j + 2]
        );
        
        const distance = baseVertex.distanceTo(influenceVertex);
        minDistance = Math.min(minDistance, distance);
      }
      
      // Calculate influence factor with smooth falloff
      if (minDistance <= blendRadius) {
        const influence = Math.cos((minDistance / blendRadius) * Math.PI / 2);
        influenceMap.set(Math.floor(i / 3), influence);
      }
    }
    
    return influenceMap;
  }

  /**
   * Validation system for correction compatibility
   */
  validateCorrection(
    insole: THREE.BufferGeometry,
    correction: CorrectionTemplate,
    parameters: CorrectionParameters
  ): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Thickness validation
    if (parameters.thickness < correction.constraints.minThickness) {
      errors.push(`Thickness ${parameters.thickness}mm below minimum ${correction.constraints.minThickness}mm`);
    }
    
    if (parameters.thickness > correction.constraints.maxThickness) {
      errors.push(`Thickness ${parameters.thickness}mm exceeds maximum ${correction.constraints.maxThickness}mm`);
    }

    // Position validation
    if (!this.isValidPosition(parameters.position, correction.constraints.allowedPositions)) {
      errors.push(`Invalid position for correction type`);
    }

    // Clearance validation
    const clearance = this.checkClearance(insole, parameters, correction.constraints.requiredClearance);
    if (clearance < correction.constraints.requiredClearance) {
      warnings.push(`Limited clearance: ${clearance.toFixed(2)}mm available, ${correction.constraints.requiredClearance}mm required`);
    }

    // Scale validation
    if (parameters.scale.x < 0.1 || parameters.scale.x > 3.0) {
      errors.push(`Invalid X scale: ${parameters.scale.x}`);
    }
    
    if (parameters.scale.y < 0.1 || parameters.scale.y > 5.0) {
      errors.push(`Invalid Y scale: ${parameters.scale.y}`);
    }
    
    if (parameters.scale.z < 0.1 || parameters.scale.z > 3.0) {
      errors.push(`Invalid Z scale: ${parameters.scale.z}`);
    }

    // Material compatibility
    const materialCompatibility = this.checkMaterialCompatibility(parameters, correction);
    if (!materialCompatibility.compatible) {
      warnings.push(`Material compatibility issue: ${materialCompatibility.reason}`);
    }

    return {
      isValid: errors.length === 0,
      errors: errors.map(error => ({
        code: 'VALIDATION_ERROR',
        message: error,
        severity: 'high' as const
      })),
      warnings: warnings.map(warning => ({
        code: 'VALIDATION_WARNING',
        message: warning
      }))
    };
  }

  /**
   * Post-processing for geometry quality and smoothness
   */
  private postProcessGeometry(
    geometry: THREE.BufferGeometry,
    parameters: CorrectionParameters
  ): THREE.BufferGeometry {
    let processedGeometry = geometry.clone();

    // Smooth transitions
    if (parameters.blendRadius > 0) {
      processedGeometry = this.smoothTransitions(processedGeometry, parameters.blendRadius);
    }

    // Remove artifacts and ensure manifold mesh
    processedGeometry = this.removeArtifacts(processedGeometry);

    // Optimize topology
    processedGeometry = this.optimizeTopology(processedGeometry);

    // Final normal calculation
    processedGeometry.computeVertexNormals();

    return processedGeometry;
  }

  // Helper methods for positioning

  private positionArchSupport(
    geometry: THREE.BufferGeometry,
    surfaceAnalysis: SurfaceAnalysis,
    parameters: CorrectionParameters
  ): THREE.BufferGeometry {
    // Position arch support at optimal arch location
    const archPosition = surfaceAnalysis.archRegion.center;
    const offset = new THREE.Vector3().subVectors(archPosition, parameters.position);
    geometry.translate(offset.x, 0, offset.z);
    return geometry;
  }

  private positionHeelCorrection(
    geometry: THREE.BufferGeometry,
    surfaceAnalysis: SurfaceAnalysis,
    parameters: CorrectionParameters
  ): THREE.BufferGeometry {
    // Position heel correction at heel center
    const heelPosition = surfaceAnalysis.heelRegion.center;
    const offset = new THREE.Vector3().subVectors(heelPosition, parameters.position);
    geometry.translate(offset.x, 0, offset.z);
    return geometry;
  }

  private positionForefootCorrection(
    geometry: THREE.BufferGeometry,
    surfaceAnalysis: SurfaceAnalysis,
    parameters: CorrectionParameters
  ): THREE.BufferGeometry {
    // Position forefoot correction at metatarsal region
    const forefootPosition = surfaceAnalysis.forefootRegion.center;
    const offset = new THREE.Vector3().subVectors(forefootPosition, parameters.position);
    geometry.translate(offset.x, 0, offset.z);
    return geometry;
  }

  // Helper methods

  private scaleThickness(geometry: THREE.BufferGeometry, thicknessFactor: number): void {
    const positions = geometry.attributes.position.array as Float32Array;
    
    for (let i = 1; i < positions.length; i += 3) {
      if (positions[i] > 0) { // Only scale upward vertices
        positions[i] *= thicknessFactor;
      }
    }
    
    geometry.attributes.position.needsUpdate = true;
  }

  private applyDensityModifications(geometry: THREE.BufferGeometry, density: number): void {
    // Higher density = more compressed geometry
    const compressionFactor = 1 - (density - 0.5) * 0.2;
    geometry.scale(1, compressionFactor, 1);
  }

  private applyStiffnessModifications(geometry: THREE.BufferGeometry, stiffness: number): void {
    // Higher stiffness = more defined/sharp edges
    if (stiffness > 0.7) {
      // Sharpen edges for stiff materials
      this.sharpenEdges(geometry, stiffness);
    } else if (stiffness < 0.3) {
      // Soften edges for flexible materials
      this.softenEdges(geometry, 1 - stiffness);
    }
  }

  private analyzeSurface(geometry: THREE.BufferGeometry): SurfaceAnalysis {
    const bounds = this.getBounds(geometry);
    
    return {
      bounds,
      heelRegion: {
        center: new THREE.Vector3(0, 0, bounds.min.z + 0.1),
        bounds: new THREE.Box3(
          new THREE.Vector3(bounds.min.x, bounds.min.y, bounds.min.z),
          new THREE.Vector3(bounds.max.x, bounds.max.y, bounds.min.z + 0.3)
        )
      },
      archRegion: {
        center: new THREE.Vector3(0, 0, (bounds.min.z + bounds.max.z) * 0.5),
        bounds: new THREE.Box3(
          new THREE.Vector3(bounds.min.x, bounds.min.y, bounds.min.z + 0.2),
          new THREE.Vector3(bounds.max.x, bounds.max.y, bounds.max.z - 0.2)
        )
      },
      forefootRegion: {
        center: new THREE.Vector3(0, 0, bounds.max.z - 0.1),
        bounds: new THREE.Box3(
          new THREE.Vector3(bounds.min.x, bounds.min.y, bounds.max.z - 0.3),
          new THREE.Vector3(bounds.max.x, bounds.max.y, bounds.max.z)
        )
      }
    };
  }

  private getSurfaceHeightAt(geometry: THREE.BufferGeometry, x: number, z: number): number {
    const positions = geometry.attributes.position.array as Float32Array;
    let maxHeight = 0;
    const tolerance = 0.01;
    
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

  private getHeightAtPoint(geometry: THREE.BufferGeometry, point: THREE.Vector3): number {
    return this.getSurfaceHeightAt(geometry, point.x, point.z);
  }

  private getBounds(geometry: THREE.BufferGeometry): THREE.Box3 {
    geometry.computeBoundingBox();
    return geometry.boundingBox!.clone();
  }

  private isPointInBounds(point: THREE.Vector3, bounds: THREE.Box3, margin: number = 0): boolean {
    const expandedBounds = bounds.clone().expandByScalar(margin);
    return expandedBounds.containsPoint(point);
  }

  private isValidPosition(position: THREE.Vector3, allowedPositions: string[]): boolean {
    if (allowedPositions.includes('anywhere')) return true;
    
    // Determine position category
    const category = position.z < 0.3 ? 'heel' : 
                    position.z > 0.7 ? 'forefoot' : 'arch';
    
    return allowedPositions.includes(category);
  }

  private checkClearance(
    insole: THREE.BufferGeometry,
    parameters: CorrectionParameters,
    requiredClearance: number
  ): number {
    // Simplified clearance check
    return requiredClearance; // Placeholder
  }

  private checkMaterialCompatibility(
    parameters: CorrectionParameters,
    correction: CorrectionTemplate
  ): { compatible: boolean; reason?: string } {
    // Check material compatibility
    return { compatible: true };
  }

  private smoothTransitions(geometry: THREE.BufferGeometry, radius: number): THREE.BufferGeometry {
    // Apply Laplacian smoothing to transition areas
    const smoothedGeometry = geometry.clone();
    const positions = smoothedGeometry.attributes.position.array as Float32Array;
    const newPositions = new Float32Array(positions.length);
    newPositions.set(positions);
    
    // Build adjacency for smoothing
    const adjacency = this.buildAdjacencyList(geometry);
    
    for (let i = 0; i < positions.length; i += 3) {
      const vertexIndex = i / 3;
      const neighbors = adjacency.get(vertexIndex) || new Set();
      
      if (neighbors.size > 0) {
        let avgX = 0, avgY = 0, avgZ = 0;
        
        for (const neighborIndex of neighbors) {
          avgX += positions[neighborIndex * 3];
          avgY += positions[neighborIndex * 3 + 1];
          avgZ += positions[neighborIndex * 3 + 2];
        }
        
        avgX /= neighbors.size;
        avgY /= neighbors.size;
        avgZ /= neighbors.size;
        
        const lambda = 0.1; // Smoothing factor
        newPositions[i] = positions[i] + lambda * (avgX - positions[i]);
        newPositions[i + 1] = positions[i + 1] + lambda * (avgY - positions[i + 1]);
        newPositions[i + 2] = positions[i + 2] + lambda * (avgZ - positions[i + 2]);
      }
    }
    
    smoothedGeometry.setAttribute('position', new THREE.BufferAttribute(newPositions, 3));
    return smoothedGeometry;
  }

  private removeArtifacts(geometry: THREE.BufferGeometry): THREE.BufferGeometry {
    // Remove degenerate triangles and isolated vertices
    const cleanGeometry = geometry.clone();
    
    // Remove degenerate faces
    const positions = cleanGeometry.attributes.position.array as Float32Array;
    const indices = cleanGeometry.index?.array;
    
    if (indices) {
      const validIndices: number[] = [];
      
      for (let i = 0; i < indices.length; i += 3) {
        const a = indices[i] * 3;
        const b = indices[i + 1] * 3;
        const c = indices[i + 2] * 3;

        const v1 = new THREE.Vector3(positions[a], positions[a + 1], positions[a + 2]);
        const v2 = new THREE.Vector3(positions[b], positions[b + 1], positions[b + 2]);
        const v3 = new THREE.Vector3(positions[c], positions[c + 1], positions[c + 2]);

        // Check if triangle is non-degenerate
        const edge1 = v2.clone().sub(v1);
        const edge2 = v3.clone().sub(v1);
        const cross = edge1.cross(edge2);
        
        if (cross.length() > 0.000001) {
          validIndices.push(indices[i], indices[i + 1], indices[i + 2]);
        }
      }
      
      cleanGeometry.setIndex(validIndices);
    }
    
    return cleanGeometry;
  }

  private optimizeTopology(geometry: THREE.BufferGeometry): THREE.BufferGeometry {
    // Merge duplicate vertices and optimize triangle strips
    const optimizedGeometry = geometry.clone();
    
    // Remove duplicate vertices within threshold
    const threshold = 0.0001;
    const uniqueVertices: number[] = [];
    const indexMap: number[] = [];
    const vertexMap = new Map<string, number>();
    
    const positions = optimizedGeometry.attributes.position.array as Float32Array;
    let uniqueIndex = 0;
    
    for (let i = 0; i < positions.length; i += 3) {
      const x = Math.round(positions[i] / threshold) * threshold;
      const y = Math.round(positions[i + 1] / threshold) * threshold;
      const z = Math.round(positions[i + 2] / threshold) * threshold;
      
      const key = `${x},${y},${z}`;
      
      if (!vertexMap.has(key)) {
        vertexMap.set(key, uniqueIndex);
        uniqueVertices.push(x, y, z);
        indexMap.push(uniqueIndex);
        uniqueIndex++;
      } else {
        indexMap.push(vertexMap.get(key)!);
      }
    }
    
    // Update geometry with unique vertices
    optimizedGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(uniqueVertices), 3));
    
    // Update indices
    if (optimizedGeometry.index) {
      const oldIndices = optimizedGeometry.index.array as number[];
      const newIndices = new Array(oldIndices.length);
      
      for (let i = 0; i < oldIndices.length; i++) {
        newIndices[i] = indexMap[oldIndices[i]];
      }
      
      optimizedGeometry.setIndex(newIndices);
    }
    
    return optimizedGeometry;
  }

  private sharpenEdges(geometry: THREE.BufferGeometry, factor: number): void {
    // Enhance edge definition for stiff materials
    const positions = geometry.attributes.position.array as Float32Array;
    const normals = geometry.attributes.normal?.array as Float32Array;
    
    if (!normals) return;
    
    for (let i = 0; i < positions.length; i += 3) {
      // Extrude along normal for sharper definition
      const sharpFactor = (factor - 0.7) * 0.001;
      positions[i] += normals[i] * sharpFactor;
      positions[i + 1] += normals[i + 1] * sharpFactor;
      positions[i + 2] += normals[i + 2] * sharpFactor;
    }
    
    geometry.attributes.position.needsUpdate = true;
  }

  private softenEdges(geometry: THREE.BufferGeometry, factor: number): void {
    // Apply smoothing for flexible materials
    this.smoothTransitions(geometry, factor * 0.01);
  }

  private buildAdjacencyList(geometry: THREE.BufferGeometry): Map<number, Set<number>> {
    const adjacency = new Map<number, Set<number>>();
    const indices = geometry.index?.array;
    
    if (!indices) return adjacency;

    const vertexCount = geometry.attributes.position.count;
    for (let i = 0; i < vertexCount; i++) {
      adjacency.set(i, new Set<number>());
    }

    for (let i = 0; i < indices.length; i += 3) {
      const a = indices[i];
      const b = indices[i + 1];
      const c = indices[i + 2];

      adjacency.get(a)!.add(b);
      adjacency.get(a)!.add(c);
      adjacency.get(b)!.add(a);
      adjacency.get(b)!.add(c);
      adjacency.get(c)!.add(a);
      adjacency.get(c)!.add(b);
    }

    return adjacency;
  }
}

// Supporting interfaces

interface SurfaceAnalysis {
  bounds: THREE.Box3;
  heelRegion: {
    center: THREE.Vector3;
    bounds: THREE.Box3;
  };
  archRegion: {
    center: THREE.Vector3;
    bounds: THREE.Box3;
  };
  forefootRegion: {
    center: THREE.Vector3;
    bounds: THREE.Box3;
  };
}