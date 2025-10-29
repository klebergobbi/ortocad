import * as THREE from 'three';
import { FootModel3D, FootLandmarks, ValidationResult, GeometryAnalysis, PressureMap } from '../../types/orthopedic';

export class MeshProcessor {
  private mergeVerticesThreshold = 0.001;
  private smoothingIterations = 3;

  /**
   * Clean and optimize a 3D mesh
   */
  cleanMesh(geometry: THREE.BufferGeometry): THREE.BufferGeometry {
    const cleanedGeometry = geometry.clone();

    // Remove duplicate vertices
    cleanedGeometry.deleteAttribute('position');
    cleanedGeometry.setAttribute('position', this.removeDuplicateVertices(geometry.attributes.position as THREE.BufferAttribute));

    // Recalculate normals
    cleanedGeometry.computeVertexNormals();

    // Remove degenerate faces
    this.removeDegenerateFaces(cleanedGeometry);

    // Smooth surface
    this.smoothSurface(cleanedGeometry, this.smoothingIterations);

    // Ensure manifold mesh
    this.ensureManifold(cleanedGeometry);

    return cleanedGeometry;
  }

  /**
   * Automatically detect anatomical landmarks on a foot scan
   */
  detectLandmarks(geometry: THREE.BufferGeometry): FootLandmarks {
    const positions = geometry.attributes.position.array as Float32Array;
    const boundingBox = this.calculateBoundingBox(geometry);

    // Calculate foot orientation
    const footLength = boundingBox.max.z - boundingBox.min.z;
    const footWidth = boundingBox.max.x - boundingBox.min.x;

    // Detect heel point (posterior-most point)
    const heelPoint = this.findExtremumPoint(positions, 'min', 'z');

    // Detect toe point (anterior-most point)
    const toePoint = this.findExtremumPoint(positions, 'max', 'z');

    // Detect arch peak (highest point in arch region)
    const archPeak = this.detectArchPeak(positions, heelPoint, toePoint, boundingBox);

    // Detect metatarsal heads
    const metatarsalHeads = this.detectMetatarsalHeads(positions, toePoint, footLength);

    // Detect arch contours
    const medialArch = this.detectArchContour(positions, 'medial', boundingBox);
    const lateralArch = this.detectArchContour(positions, 'lateral', boundingBox);

    return {
      heelPoint,
      toePoint,
      archPeak,
      metatarsalHeads,
      medialLongitudinalArch: medialArch,
      lateralLongitudinalArch: lateralArch
    };
  }

  /**
   * Analyze geometry for biomechanical properties
   */
  analyzeGeometry(geometry: THREE.BufferGeometry): GeometryAnalysis {
    const volume = this.calculateVolume(geometry);
    const surfaceArea = this.calculateSurfaceArea(geometry);
    const archIndex = this.calculateArchIndex(geometry);
    const pressureDistribution = this.analyzePressureDistribution(geometry);
    const symmetryScore = this.calculateSymmetryScore(geometry);
    const qualityScore = this.assessMeshQuality(geometry);

    return {
      volume,
      surfaceArea,
      archIndex,
      pressureDistribution,
      symmetryScore,
      qualityScore,
      recommendations: this.generateRecommendations(archIndex, pressureDistribution, qualityScore)
    };
  }

  /**
   * Validate mesh integrity and quality
   */
  validateMesh(geometry: THREE.BufferGeometry): ValidationResult {
    const errors: Array<{code: string, message: string, severity: 'low' | 'medium' | 'high', location?: THREE.Vector3}> = [];
    const warnings: Array<{code: string, message: string, suggestion?: string}> = [];

    // Check for manifold mesh
    if (!this.isManifold(geometry)) {
      errors.push({
        code: 'NON_MANIFOLD',
        message: 'Mesh contains non-manifold edges or vertices',
        severity: 'high'
      });
    }

    // Check for holes
    const holes = this.detectHoles(geometry);
    if (holes.length > 0) {
      warnings.push({
        code: 'MESH_HOLES',
        message: `Found ${holes.length} holes in mesh`,
        suggestion: 'Consider filling holes or cleaning scan data'
      });
    }

    // Check vertex count
    const vertexCount = geometry.attributes.position.count;
    if (vertexCount > 100000) {
      warnings.push({
        code: 'HIGH_POLY_COUNT',
        message: `High polygon count: ${vertexCount} vertices`,
        suggestion: 'Consider decimating mesh for better performance'
      });
    }

    // Check for degenerate faces
    const degenerateFaces = this.countDegenerateFaces(geometry);
    if (degenerateFaces > 0) {
      errors.push({
        code: 'DEGENERATE_FACES',
        message: `Found ${degenerateFaces} degenerate faces`,
        severity: 'medium'
      });
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  // Private helper methods

  private removeDuplicateVertices(positionAttribute: THREE.BufferAttribute): THREE.BufferAttribute {
    const positions = positionAttribute.array as Float32Array;
    const uniqueVertices: number[] = [];
    const vertexMap = new Map<string, number>();
    let uniqueIndex = 0;

    for (let i = 0; i < positions.length; i += 3) {
      const x = Math.round(positions[i] / this.mergeVerticesThreshold) * this.mergeVerticesThreshold;
      const y = Math.round(positions[i + 1] / this.mergeVerticesThreshold) * this.mergeVerticesThreshold;
      const z = Math.round(positions[i + 2] / this.mergeVerticesThreshold) * this.mergeVerticesThreshold;
      
      const key = `${x},${y},${z}`;
      
      if (!vertexMap.has(key)) {
        vertexMap.set(key, uniqueIndex++);
        uniqueVertices.push(x, y, z);
      }
    }

    return new THREE.BufferAttribute(new Float32Array(uniqueVertices), 3);
  }

  private removeDegenerateFaces(geometry: THREE.BufferGeometry): void {
    const positions = geometry.attributes.position.array as Float32Array;
    const indices = geometry.index?.array;
    
    if (!indices) return;

    const validIndices: number[] = [];
    
    for (let i = 0; i < indices.length; i += 3) {
      const a = indices[i] * 3;
      const b = indices[i + 1] * 3;
      const c = indices[i + 2] * 3;

      // Check if vertices are not collinear
      const v1 = new THREE.Vector3(positions[a], positions[a + 1], positions[a + 2]);
      const v2 = new THREE.Vector3(positions[b], positions[b + 1], positions[b + 2]);
      const v3 = new THREE.Vector3(positions[c], positions[c + 1], positions[c + 2]);

      const cross = new THREE.Vector3()
        .crossVectors(v2.clone().sub(v1), v3.clone().sub(v1));
      
      if (cross.length() > 0.000001) { // Not degenerate
        validIndices.push(indices[i], indices[i + 1], indices[i + 2]);
      }
    }

    geometry.setIndex(validIndices);
  }

  private smoothSurface(geometry: THREE.BufferGeometry, iterations: number): void {
    for (let iter = 0; iter < iterations; iter++) {
      this.laplacianSmooth(geometry, 0.1);
    }
  }

  private laplacianSmooth(geometry: THREE.BufferGeometry, lambda: number): void {
    const positions = geometry.attributes.position;
    const posArray = positions.array as Float32Array;
    const newPositions = new Float32Array(posArray.length);

    // Build adjacency list
    const adjacency = this.buildAdjacencyList(geometry);

    // Apply Laplacian smoothing
    for (let i = 0; i < posArray.length / 3; i++) {
      const neighbors = adjacency.get(i) || [];
      
      if (neighbors.length === 0) {
        newPositions[i * 3] = posArray[i * 3];
        newPositions[i * 3 + 1] = posArray[i * 3 + 1];
        newPositions[i * 3 + 2] = posArray[i * 3 + 2];
        continue;
      }

      let avgX = 0, avgY = 0, avgZ = 0;
      
      for (const neighborIndex of neighbors) {
        avgX += posArray[neighborIndex * 3];
        avgY += posArray[neighborIndex * 3 + 1];
        avgZ += posArray[neighborIndex * 3 + 2];
      }

      avgX /= neighbors.length;
      avgY /= neighbors.length;
      avgZ /= neighbors.length;

      newPositions[i * 3] = posArray[i * 3] + lambda * (avgX - posArray[i * 3]);
      newPositions[i * 3 + 1] = posArray[i * 3 + 1] + lambda * (avgY - posArray[i * 3 + 1]);
      newPositions[i * 3 + 2] = posArray[i * 3 + 2] + lambda * (avgZ - posArray[i * 3 + 2]);
    }

    positions.array = newPositions;
    positions.needsUpdate = true;
  }

  private buildAdjacencyList(geometry: THREE.BufferGeometry): Map<number, Set<number>> {
    const adjacency = new Map<number, Set<number>>();
    const indices = geometry.index?.array;
    
    if (!indices) return adjacency;

    // Initialize adjacency list
    const vertexCount = geometry.attributes.position.count;
    for (let i = 0; i < vertexCount; i++) {
      adjacency.set(i, new Set<number>());
    }

    // Build adjacency from faces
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

  private ensureManifold(geometry: THREE.BufferGeometry): void {
    // Implementation for manifold correction
    // This is a complex operation that would involve edge-manifold detection and correction
    console.log('Manifold correction not fully implemented in this demo');
  }

  private calculateBoundingBox(geometry: THREE.BufferGeometry): THREE.Box3 {
    geometry.computeBoundingBox();
    return geometry.boundingBox!;
  }

  private findExtremumPoint(positions: Float32Array, type: 'min' | 'max', axis: 'x' | 'y' | 'z'): THREE.Vector3 {
    const axisIndex = axis === 'x' ? 0 : axis === 'y' ? 1 : 2;
    let extremumValue = type === 'min' ? Infinity : -Infinity;
    let extremumIndex = 0;

    for (let i = 0; i < positions.length; i += 3) {
      const value = positions[i + axisIndex];
      if ((type === 'min' && value < extremumValue) || (type === 'max' && value > extremumValue)) {
        extremumValue = value;
        extremumIndex = i;
      }
    }

    return new THREE.Vector3(
      positions[extremumIndex],
      positions[extremumIndex + 1],
      positions[extremumIndex + 2]
    );
  }

  private detectArchPeak(positions: Float32Array, heelPoint: THREE.Vector3, toePoint: THREE.Vector3, boundingBox: THREE.Box3): THREE.Vector3 {
    // Find highest point in the arch region (middle 50% of foot length)
    const archStart = heelPoint.z + (toePoint.z - heelPoint.z) * 0.25;
    const archEnd = heelPoint.z + (toePoint.z - heelPoint.z) * 0.75;
    const centerX = (boundingBox.max.x + boundingBox.min.x) / 2;

    let highestY = -Infinity;
    let archPeakIndex = 0;

    for (let i = 0; i < positions.length; i += 3) {
      const x = positions[i];
      const y = positions[i + 1];
      const z = positions[i + 2];

      // Check if point is in arch region
      if (z >= archStart && z <= archEnd && Math.abs(x - centerX) < (boundingBox.max.x - boundingBox.min.x) * 0.3) {
        if (y > highestY) {
          highestY = y;
          archPeakIndex = i;
        }
      }
    }

    return new THREE.Vector3(
      positions[archPeakIndex],
      positions[archPeakIndex + 1],
      positions[archPeakIndex + 2]
    );
  }

  private detectMetatarsalHeads(positions: Float32Array, toePoint: THREE.Vector3, footLength: number): THREE.Vector3[] {
    // Detect metatarsal heads in the forefoot region
    const metatarsalRegionStart = toePoint.z - footLength * 0.25;
    const metatarsalHeads: THREE.Vector3[] = [];

    // Simplified detection - in real implementation would use more sophisticated algorithm
    const mtPositions = [-0.02, -0.01, 0, 0.01, 0.02]; // Relative X positions for 5 MT heads
    
    for (const xOffset of mtPositions) {
      let bestCandidate = new THREE.Vector3();
      let bestY = -Infinity;

      for (let i = 0; i < positions.length; i += 3) {
        const x = positions[i];
        const y = positions[i + 1];
        const z = positions[i + 2];

        if (z >= metatarsalRegionStart && Math.abs(x - xOffset) < 0.005) {
          if (y > bestY) {
            bestY = y;
            bestCandidate.set(x, y, z);
          }
        }
      }

      if (bestY > -Infinity) {
        metatarsalHeads.push(bestCandidate);
      }
    }

    return metatarsalHeads;
  }

  private detectArchContour(positions: Float32Array, side: 'medial' | 'lateral', boundingBox: THREE.Box3): THREE.Vector3[] {
    const archContour: THREE.Vector3[] = [];
    const xThreshold = side === 'medial' ? boundingBox.min.x + (boundingBox.max.x - boundingBox.min.x) * 0.3 
                                        : boundingBox.max.x - (boundingBox.max.x - boundingBox.min.x) * 0.3;

    // Sample arch contour points
    const numSamples = 20;
    const zStart = boundingBox.min.z + (boundingBox.max.z - boundingBox.min.z) * 0.1;
    const zEnd = boundingBox.min.z + (boundingBox.max.z - boundingBox.min.z) * 0.9;

    for (let i = 0; i < numSamples; i++) {
      const z = zStart + (zEnd - zStart) * (i / (numSamples - 1));
      let bestPoint = new THREE.Vector3();
      let bestDistance = Infinity;

      for (let j = 0; j < positions.length; j += 3) {
        const x = positions[j];
        const y = positions[j + 1];
        const pz = positions[j + 2];

        if (Math.abs(pz - z) < 0.005) {
          const distance = Math.abs(x - xThreshold);
          if (distance < bestDistance && 
              ((side === 'medial' && x < xThreshold) || (side === 'lateral' && x > xThreshold))) {
            bestDistance = distance;
            bestPoint.set(x, y, pz);
          }
        }
      }

      if (bestDistance < Infinity) {
        archContour.push(bestPoint);
      }
    }

    return archContour;
  }

  private calculateVolume(geometry: THREE.BufferGeometry): number {
    // Use divergence theorem to calculate volume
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

      // Calculate signed volume of tetrahedron formed with origin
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

      // Calculate area of triangle
      const edge1 = v2.clone().sub(v1);
      const edge2 = v3.clone().sub(v1);
      const cross = edge1.cross(edge2);
      area += cross.length() / 2;
    }

    return area;
  }

  private calculateArchIndex(geometry: THREE.BufferGeometry): number {
    // Simplified arch index calculation
    // In practice, this would involve more sophisticated analysis
    const boundingBox = this.calculateBoundingBox(geometry);
    const landmarks = this.detectLandmarks(geometry);
    
    const footLength = boundingBox.max.z - boundingBox.min.z;
    const archHeight = landmarks.archPeak.y - boundingBox.min.y;
    const avgHeight = (boundingBox.max.y - boundingBox.min.y) * 0.3;
    
    return Math.min(1.0, archHeight / avgHeight);
  }

  private analyzePressureDistribution(geometry: THREE.BufferGeometry): PressureMap {
    // Simplified pressure analysis
    const resolution = { width: 128, height: 256 };
    const data = new Float32Array(resolution.width * resolution.height);
    
    // In real implementation, this would use FEA or pressure plate data
    // For now, generate synthetic pressure based on geometry
    const boundingBox = this.calculateBoundingBox(geometry);
    
    for (let i = 0; i < data.length; i++) {
      const x = (i % resolution.width) / resolution.width;
      const y = Math.floor(i / resolution.width) / resolution.height;
      
      // Synthetic pressure pattern (heel and forefoot higher pressure)
      let pressure = 0;
      if (y < 0.3 || y > 0.7) { // Heel and forefoot
        pressure = 0.7 + Math.random() * 0.3;
      } else { // Arch
        pressure = 0.1 + Math.random() * 0.2;
      }
      
      data[i] = pressure;
    }

    return {
      resolution,
      data,
      maxPressure: Math.max(...data),
      averagePressure: data.reduce((sum, val) => sum + val, 0) / data.length,
      hotspots: [] // Would be calculated from actual data
    };
  }

  private calculateSymmetryScore(geometry: THREE.BufferGeometry): number {
    // Simplified symmetry calculation
    return 0.85; // Placeholder
  }

  private assessMeshQuality(geometry: THREE.BufferGeometry): number {
    const validation = this.validateMesh(geometry);
    let score = 1.0;
    
    // Deduct points for errors and warnings
    score -= validation.errors.length * 0.2;
    score -= validation.warnings.length * 0.1;
    
    return Math.max(0, score);
  }

  private generateRecommendations(archIndex: number, pressureMap: PressureMap, qualityScore: number): any[] {
    const recommendations: any[] = [];

    if (archIndex < 0.3) {
      recommendations.push({
        type: 'correction',
        priority: 'high',
        description: 'Consider longitudinal arch support for flat foot',
        correctionId: 'longitudinal_arch_support'
      });
    }

    if (archIndex > 0.8) {
      recommendations.push({
        type: 'correction',
        priority: 'medium',
        description: 'Consider cushioning for high arch foot',
        correctionId: 'arch_cushioning'
      });
    }

    if (qualityScore < 0.7) {
      recommendations.push({
        type: 'design',
        priority: 'medium',
        description: 'Mesh quality could be improved - consider cleaning or re-scanning'
      });
    }

    return recommendations;
  }

  private isManifold(geometry: THREE.BufferGeometry): boolean {
    // Simplified manifold check
    // Real implementation would check edge-manifold property
    return this.countDegenerateFaces(geometry) === 0;
  }

  private detectHoles(geometry: THREE.BufferGeometry): any[] {
    // Simplified hole detection
    return []; // Placeholder
  }

  private countDegenerateFaces(geometry: THREE.BufferGeometry): number {
    const positions = geometry.attributes.position.array as Float32Array;
    const indices = geometry.index?.array;
    
    if (!indices) return 0;

    let degenerateCount = 0;
    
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
      
      if (cross.length() < 0.000001) {
        degenerateCount++;
      }
    }

    return degenerateCount;
  }
}