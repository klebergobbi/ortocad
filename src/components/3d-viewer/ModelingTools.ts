import * as THREE from 'three';
import { CorrectionParameters, FootLandmarks } from '../../types/orthopedic';

/**
 * Specialized modeling tools for insole design
 */
export class ModelingTools {
  private sculptBrush: SculptBrush;
  private measurementTool: MeasurementTool;

  constructor() {
    this.sculptBrush = new SculptBrush();
    this.measurementTool = new MeasurementTool();
  }

  /**
   * Longitudinal arch adjustment tools
   */
  longitudinalArchTool = {
    adjustHeight: (
      geometry: THREE.BufferGeometry, 
      landmarks: FootLandmarks, 
      amount: number
    ): THREE.BufferGeometry => {
      const modifiedGeometry = geometry.clone();
      const positions = modifiedGeometry.attributes.position.array as Float32Array;
      
      // Define arch region based on landmarks
      const archStart = landmarks.heelPoint.z + 0.1;
      const archEnd = landmarks.toePoint.z - 0.2;
      const archCenter = landmarks.archPeak;

      for (let i = 0; i < positions.length; i += 3) {
        const x = positions[i];
        const y = positions[i + 1];
        const z = positions[i + 2];

        // Check if vertex is in arch region
        if (z >= archStart && z <= archEnd) {
          // Calculate distance from arch center for falloff
          const distanceFromArch = Math.sqrt(
            Math.pow(x - archCenter.x, 2) + 
            Math.pow(z - archCenter.z, 2)
          );
          
          // Apply arch height adjustment with smooth falloff
          const maxDistance = 0.04;
          if (distanceFromArch <= maxDistance) {
            const falloff = Math.cos((distanceFromArch / maxDistance) * Math.PI / 2);
            positions[i + 1] += amount * falloff;
          }
        }
      }

      modifiedGeometry.attributes.position.needsUpdate = true;
      modifiedGeometry.computeVertexNormals();
      return modifiedGeometry;
    },

    adjustCurvature: (
      geometry: THREE.BufferGeometry, 
      landmarks: FootLandmarks, 
      curvature: number
    ): THREE.BufferGeometry => {
      const modifiedGeometry = geometry.clone();
      const positions = modifiedGeometry.attributes.position.array as Float32Array;
      
      const archPoints = landmarks.medialLongitudinalArch;
      
      for (let i = 0; i < positions.length; i += 3) {
        const vertex = new THREE.Vector3(positions[i], positions[i + 1], positions[i + 2]);
        
        // Find closest arch point
        let closestDistance = Infinity;
        let closestIndex = 0;
        
        archPoints.forEach((point, index) => {
          const distance = vertex.distanceTo(point);
          if (distance < closestDistance) {
            closestDistance = distance;
            closestIndex = index;
          }
        });

        // Apply curvature based on position along arch
        if (closestDistance < 0.02) {
          const t = closestIndex / (archPoints.length - 1);
          const curveFactor = Math.sin(t * Math.PI) * curvature;
          positions[i + 1] += curveFactor * 0.005;
        }
      }

      modifiedGeometry.attributes.position.needsUpdate = true;
      modifiedGeometry.computeVertexNormals();
      return modifiedGeometry;
    },

    addSupport: (
      geometry: THREE.BufferGeometry, 
      landmarks: FootLandmarks, 
      supportType: ArchSupportType
    ): THREE.BufferGeometry => {
      const modifiedGeometry = geometry.clone();
      
      switch (supportType) {
        case ArchSupportType.LOW:
          return this.longitudinalArchTool.adjustHeight(modifiedGeometry, landmarks, 0.003);
        case ArchSupportType.MEDIUM:
          return this.longitudinalArchTool.adjustHeight(modifiedGeometry, landmarks, 0.006);
        case ArchSupportType.HIGH:
          return this.longitudinalArchTool.adjustHeight(modifiedGeometry, landmarks, 0.012);
        case ArchSupportType.MAXIMUM:
          return this.longitudinalArchTool.adjustHeight(modifiedGeometry, landmarks, 0.020);
        default:
          return modifiedGeometry;
      }
    }
  };

  /**
   * Heel adjustment tools
   */
  heelTool = {
    adjustCup: (
      geometry: THREE.BufferGeometry, 
      landmarks: FootLandmarks, 
      depth: number
    ): THREE.BufferGeometry => {
      const modifiedGeometry = geometry.clone();
      const positions = modifiedGeometry.attributes.position.array as Float32Array;
      
      const heelCenter = landmarks.heelPoint;
      const heelRadius = 0.03;

      for (let i = 0; i < positions.length; i += 3) {
        const x = positions[i];
        const y = positions[i + 1];
        const z = positions[i + 2];

        // Calculate distance from heel center
        const distanceFromHeel = Math.sqrt(
          Math.pow(x - heelCenter.x, 2) + 
          Math.pow(z - heelCenter.z, 2)
        );

        // Create heel cup depression
        if (distanceFromHeel <= heelRadius && z <= heelCenter.z + 0.02) {
          const cupFactor = 1 - (distanceFromHeel / heelRadius);
          const cupDepth = depth * cupFactor * cupFactor; // Squared falloff for smooth cup
          positions[i + 1] -= cupDepth;
        }
      }

      modifiedGeometry.attributes.position.needsUpdate = true;
      modifiedGeometry.computeVertexNormals();
      return modifiedGeometry;
    },

    addCushioning: (
      geometry: THREE.BufferGeometry, 
      landmarks: FootLandmarks, 
      thickness: number
    ): THREE.BufferGeometry => {
      const modifiedGeometry = geometry.clone();
      const positions = modifiedGeometry.attributes.position.array as Float32Array;
      
      const heelCenter = landmarks.heelPoint;
      const cushionRadius = 0.04;

      for (let i = 0; i < positions.length; i += 3) {
        const x = positions[i];
        const y = positions[i + 1];
        const z = positions[i + 2];

        const distanceFromHeel = Math.sqrt(
          Math.pow(x - heelCenter.x, 2) + 
          Math.pow(z - heelCenter.z, 2)
        );

        // Add heel cushioning
        if (distanceFromHeel <= cushionRadius && z <= heelCenter.z + 0.03) {
          const cushionFactor = Math.cos((distanceFromHeel / cushionRadius) * Math.PI / 2);
          positions[i + 1] += thickness * cushionFactor;
        }
      }

      modifiedGeometry.attributes.position.needsUpdate = true;
      modifiedGeometry.computeVertexNormals();
      return modifiedGeometry;
    },

    correctAlignment: (
      geometry: THREE.BufferGeometry, 
      landmarks: FootLandmarks, 
      angle: number
    ): THREE.BufferGeometry => {
      const modifiedGeometry = geometry.clone();
      const positions = modifiedGeometry.attributes.position.array as Float32Array;
      
      const heelCenter = landmarks.heelPoint;
      const correctionRadius = 0.05;

      // Create wedge effect for heel alignment
      for (let i = 0; i < positions.length; i += 3) {
        const x = positions[i];
        const y = positions[i + 1];
        const z = positions[i + 2];

        const distanceFromHeel = Math.sqrt(
          Math.pow(x - heelCenter.x, 2) + 
          Math.pow(z - heelCenter.z, 2)
        );

        if (distanceFromHeel <= correctionRadius && z <= heelCenter.z + 0.04) {
          // Apply wedge correction based on angle and position
          const wedgeHeight = Math.tan(angle) * Math.abs(x - heelCenter.x);
          const falloff = 1 - (distanceFromHeel / correctionRadius);
          positions[i + 1] += wedgeHeight * falloff;
        }
      }

      modifiedGeometry.attributes.position.needsUpdate = true;
      modifiedGeometry.computeVertexNormals();
      return modifiedGeometry;
    }
  };

  /**
   * Forefoot adjustment tools
   */
  foreFootTool = {
    adjustMetatarsalSupport: (
      geometry: THREE.BufferGeometry, 
      positions: THREE.Vector3[]
    ): THREE.BufferGeometry => {
      const modifiedGeometry = geometry.clone();
      const vertices = modifiedGeometry.attributes.position.array as Float32Array;
      
      positions.forEach((mtPosition, index) => {
        const supportRadius = 0.015;
        const supportHeight = 0.004;

        for (let i = 0; i < vertices.length; i += 3) {
          const x = vertices[i];
          const y = vertices[i + 1];
          const z = vertices[i + 2];

          const distanceFromMT = Math.sqrt(
            Math.pow(x - mtPosition.x, 2) + 
            Math.pow(z - mtPosition.z, 2)
          );

          if (distanceFromMT <= supportRadius) {
            const supportFactor = Math.cos((distanceFromMT / supportRadius) * Math.PI / 2);
            vertices[i + 1] += supportHeight * supportFactor;
          }
        }
      });

      modifiedGeometry.attributes.position.needsUpdate = true;
      modifiedGeometry.computeVertexNormals();
      return modifiedGeometry;
    },

    addToeSpring: (
      geometry: THREE.BufferGeometry, 
      landmarks: FootLandmarks, 
      angle: number
    ): THREE.BufferGeometry => {
      const modifiedGeometry = geometry.clone();
      const positions = modifiedGeometry.attributes.position.array as Float32Array;
      
      const toeRegionStart = landmarks.toePoint.z - 0.05;
      const springAngle = Math.min(Math.max(angle, 0), Math.PI / 6); // Limit angle

      for (let i = 0; i < positions.length; i += 3) {
        const x = positions[i];
        const y = positions[i + 1];
        const z = positions[i + 2];

        // Apply toe spring to forefoot region
        if (z >= toeRegionStart) {
          const distanceFromToe = z - toeRegionStart;
          const springHeight = Math.tan(springAngle) * distanceFromToe;
          
          // Apply with lateral falloff
          const lateralDistance = Math.abs(x);
          const lateralFalloff = Math.max(0, 1 - (lateralDistance / 0.04));
          
          positions[i + 1] += springHeight * lateralFalloff;
        }
      }

      modifiedGeometry.attributes.position.needsUpdate = true;
      modifiedGeometry.computeVertexNormals();
      return modifiedGeometry;
    },

    relievePressure: (
      geometry: THREE.BufferGeometry, 
      areas: PressureArea[]
    ): THREE.BufferGeometry => {
      const modifiedGeometry = geometry.clone();
      const positions = modifiedGeometry.attributes.position.array as Float32Array;
      
      areas.forEach(area => {
        const reliefDepth = area.intensity * 0.003; // Scale relief based on pressure
        
        for (let i = 0; i < positions.length; i += 3) {
          const x = positions[i];
          const y = positions[i + 1];
          const z = positions[i + 2];

          const distanceFromCenter = Math.sqrt(
            Math.pow(x - area.center.x, 2) + 
            Math.pow(z - area.center.z, 2)
          );

          if (distanceFromCenter <= area.radius) {
            const reliefFactor = 1 - (distanceFromCenter / area.radius);
            positions[i + 1] -= reliefDepth * reliefFactor;
          }
        }
      });

      modifiedGeometry.attributes.position.needsUpdate = true;
      modifiedGeometry.computeVertexNormals();
      return modifiedGeometry;
    }
  };

  /**
   * Advanced sculpting tools
   */
  sculptingTools = {
    brush: (
      geometry: THREE.BufferGeometry,
      center: THREE.Vector3,
      radius: number,
      strength: number,
      mode: SculptMode
    ): THREE.BufferGeometry => {
      return this.sculptBrush.apply(geometry, center, radius, strength, mode);
    },

    smooth: (
      geometry: THREE.BufferGeometry,
      center: THREE.Vector3,
      radius: number,
      iterations: number = 3
    ): THREE.BufferGeometry => {
      let modifiedGeometry = geometry.clone();
      
      for (let iter = 0; iter < iterations; iter++) {
        modifiedGeometry = this.sculptBrush.smooth(modifiedGeometry, center, radius);
      }
      
      return modifiedGeometry;
    },

    flatten: (
      geometry: THREE.BufferGeometry,
      center: THREE.Vector3,
      normal: THREE.Vector3,
      radius: number
    ): THREE.BufferGeometry => {
      const modifiedGeometry = geometry.clone();
      const positions = modifiedGeometry.attributes.position.array as Float32Array;
      
      const plane = new THREE.Plane(normal.clone().normalize(), -normal.dot(center));
      
      for (let i = 0; i < positions.length; i += 3) {
        const vertex = new THREE.Vector3(positions[i], positions[i + 1], positions[i + 2]);
        const distanceFromCenter = vertex.distanceTo(center);
        
        if (distanceFromCenter <= radius) {
          const projectedPoint = plane.projectPoint(vertex, new THREE.Vector3());
          const falloff = 1 - (distanceFromCenter / radius);
          
          vertex.lerp(projectedPoint, falloff);
          positions[i] = vertex.x;
          positions[i + 1] = vertex.y;
          positions[i + 2] = vertex.z;
        }
      }

      modifiedGeometry.attributes.position.needsUpdate = true;
      modifiedGeometry.computeVertexNormals();
      return modifiedGeometry;
    }
  };

  /**
   * Measurement and analysis tools
   */
  measurementTools = {
    distance: (point1: THREE.Vector3, point2: THREE.Vector3): number => {
      return this.measurementTool.distance(point1, point2);
    },

    angle: (point1: THREE.Vector3, vertex: THREE.Vector3, point2: THREE.Vector3): number => {
      return this.measurementTool.angle(point1, vertex, point2);
    },

    profile: (geometry: THREE.BufferGeometry, plane: THREE.Plane): THREE.Vector3[] => {
      return this.measurementTool.getProfile(geometry, plane);
    },

    curvature: (geometry: THREE.BufferGeometry, point: THREE.Vector3): number => {
      return this.measurementTool.getCurvature(geometry, point);
    }
  };

  /**
   * Texture and surface treatment tools
   */
  surfaceTools = {
    addTexture: (
      geometry: THREE.BufferGeometry,
      pattern: TexturePattern,
      intensity: number
    ): THREE.BufferGeometry => {
      const modifiedGeometry = geometry.clone();
      const positions = modifiedGeometry.attributes.position.array as Float32Array;
      
      for (let i = 0; i < positions.length; i += 3) {
        const x = positions[i];
        const y = positions[i + 1];
        const z = positions[i + 2];

        let displacement = 0;
        
        switch (pattern) {
          case TexturePattern.DOTS:
            displacement = this.dotPattern(x, z, intensity);
            break;
          case TexturePattern.WAVES:
            displacement = this.wavePattern(x, z, intensity);
            break;
          case TexturePattern.GRID:
            displacement = this.gridPattern(x, z, intensity);
            break;
          case TexturePattern.NOISE:
            displacement = this.noisePattern(x, z, intensity);
            break;
        }
        
        positions[i + 1] += displacement;
      }

      modifiedGeometry.attributes.position.needsUpdate = true;
      modifiedGeometry.computeVertexNormals();
      return modifiedGeometry;
    },

    createGrip: (
      geometry: THREE.BufferGeometry,
      areas: THREE.Vector3[],
      depth: number
    ): THREE.BufferGeometry => {
      const modifiedGeometry = geometry.clone();
      const positions = modifiedGeometry.attributes.position.array as Float32Array;
      
      areas.forEach(area => {
        // Create grip pattern around each specified area
        const gripRadius = 0.02;
        const gripSpacing = 0.005;
        
        for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 6) {
          const gripX = area.x + Math.cos(angle) * gripRadius;
          const gripZ = area.z + Math.sin(angle) * gripRadius;
          
          for (let i = 0; i < positions.length; i += 3) {
            const x = positions[i];
            const z = positions[i + 2];
            
            const distanceFromGrip = Math.sqrt(
              Math.pow(x - gripX, 2) + Math.pow(z - gripZ, 2)
            );
            
            if (distanceFromGrip <= gripSpacing) {
              positions[i + 1] += depth * (1 - distanceFromGrip / gripSpacing);
            }
          }
        }
      });

      modifiedGeometry.attributes.position.needsUpdate = true;
      modifiedGeometry.computeVertexNormals();
      return modifiedGeometry;
    }
  };

  // Private helper methods for texture patterns

  private dotPattern(x: number, z: number, intensity: number): number {
    const frequency = 20;
    const dotX = Math.sin(x * frequency) * Math.sin(x * frequency);
    const dotZ = Math.sin(z * frequency) * Math.sin(z * frequency);
    return dotX * dotZ * intensity * 0.001;
  }

  private wavePattern(x: number, z: number, intensity: number): number {
    const frequency = 15;
    return Math.sin(x * frequency) * Math.sin(z * frequency) * intensity * 0.0005;
  }

  private gridPattern(x: number, z: number, intensity: number): number {
    const frequency = 30;
    const gridX = Math.abs(Math.sin(x * frequency)) > 0.8 ? 1 : 0;
    const gridZ = Math.abs(Math.sin(z * frequency)) > 0.8 ? 1 : 0;
    return Math.max(gridX, gridZ) * intensity * 0.001;
  }

  private noisePattern(x: number, z: number, intensity: number): number {
    // Simplified noise - in production would use proper noise function
    const seed = x * 12.9898 + z * 78.233;
    const noise = Math.sin(seed) * 43758.5453;
    return (noise - Math.floor(noise)) * intensity * 0.0005;
  }
}

// Sculpt brush implementation
class SculptBrush {
  apply(
    geometry: THREE.BufferGeometry,
    center: THREE.Vector3,
    radius: number,
    strength: number,
    mode: SculptMode
  ): THREE.BufferGeometry {
    const modifiedGeometry = geometry.clone();
    const positions = modifiedGeometry.attributes.position.array as Float32Array;
    
    for (let i = 0; i < positions.length; i += 3) {
      const vertex = new THREE.Vector3(positions[i], positions[i + 1], positions[i + 2]);
      const distanceFromCenter = vertex.distanceTo(center);
      
      if (distanceFromCenter <= radius) {
        const falloff = 1 - (distanceFromCenter / radius);
        const effect = strength * falloff;
        
        switch (mode) {
          case SculptMode.RAISE:
            positions[i + 1] += effect;
            break;
          case SculptMode.LOWER:
            positions[i + 1] -= effect;
            break;
          case SculptMode.PINCH:
            const direction = center.clone().sub(vertex).normalize();
            positions[i] += direction.x * effect * 0.5;
            positions[i + 2] += direction.z * effect * 0.5;
            break;
          case SculptMode.INFLATE:
            const normal = this.estimateNormal(geometry, i / 3);
            positions[i] += normal.x * effect;
            positions[i + 1] += normal.y * effect;
            positions[i + 2] += normal.z * effect;
            break;
        }
      }
    }

    modifiedGeometry.attributes.position.needsUpdate = true;
    modifiedGeometry.computeVertexNormals();
    return modifiedGeometry;
  }

  smooth(
    geometry: THREE.BufferGeometry,
    center: THREE.Vector3,
    radius: number
  ): THREE.BufferGeometry {
    const modifiedGeometry = geometry.clone();
    const positions = modifiedGeometry.attributes.position.array as Float32Array;
    const newPositions = new Float32Array(positions.length);
    newPositions.set(positions);
    
    // Build adjacency list for smoothing
    const adjacency = this.buildAdjacencyList(geometry);
    
    for (let i = 0; i < positions.length; i += 3) {
      const vertex = new THREE.Vector3(positions[i], positions[i + 1], positions[i + 2]);
      const distanceFromCenter = vertex.distanceTo(center);
      
      if (distanceFromCenter <= radius) {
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
          
          const falloff = 1 - (distanceFromCenter / radius);
          const smoothingFactor = 0.5 * falloff;
          
          newPositions[i] = positions[i] + (avgX - positions[i]) * smoothingFactor;
          newPositions[i + 1] = positions[i + 1] + (avgY - positions[i + 1]) * smoothingFactor;
          newPositions[i + 2] = positions[i + 2] + (avgZ - positions[i + 2]) * smoothingFactor;
        }
      }
    }
    
    modifiedGeometry.setAttribute('position', new THREE.BufferAttribute(newPositions, 3));
    modifiedGeometry.computeVertexNormals();
    return modifiedGeometry;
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

  private estimateNormal(geometry: THREE.BufferGeometry, vertexIndex: number): THREE.Vector3 {
    const normals = geometry.attributes.normal?.array as Float32Array;
    
    if (normals && vertexIndex * 3 + 2 < normals.length) {
      return new THREE.Vector3(
        normals[vertexIndex * 3],
        normals[vertexIndex * 3 + 1],
        normals[vertexIndex * 3 + 2]
      );
    }
    
    return new THREE.Vector3(0, 1, 0); // Default upward normal
  }
}

// Measurement tool implementation
class MeasurementTool {
  distance(point1: THREE.Vector3, point2: THREE.Vector3): number {
    return point1.distanceTo(point2);
  }

  angle(point1: THREE.Vector3, vertex: THREE.Vector3, point2: THREE.Vector3): number {
    const vector1 = point1.clone().sub(vertex).normalize();
    const vector2 = point2.clone().sub(vertex).normalize();
    return vector1.angleTo(vector2);
  }

  getProfile(geometry: THREE.BufferGeometry, plane: THREE.Plane): THREE.Vector3[] {
    const positions = geometry.attributes.position.array as Float32Array;
    const profile: THREE.Vector3[] = [];
    const tolerance = 0.001;
    
    for (let i = 0; i < positions.length; i += 3) {
      const vertex = new THREE.Vector3(positions[i], positions[i + 1], positions[i + 2]);
      const distanceToPlane = Math.abs(plane.distanceToPoint(vertex));
      
      if (distanceToPlane <= tolerance) {
        profile.push(vertex.clone());
      }
    }
    
    // Sort profile points for ordered curve
    profile.sort((a, b) => {
      const aProjected = plane.projectPoint(a, new THREE.Vector3());
      const bProjected = plane.projectPoint(b, new THREE.Vector3());
      return aProjected.x - bProjected.x;
    });
    
    return profile;
  }

  getCurvature(geometry: THREE.BufferGeometry, point: THREE.Vector3): number {
    // Simplified curvature calculation
    // In production would use proper differential geometry methods
    return 0.5; // Placeholder
  }
}

// Supporting enums and types

export enum ArchSupportType {
  NONE = 'none',
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  MAXIMUM = 'maximum'
}

export enum SculptMode {
  RAISE = 'raise',
  LOWER = 'lower',
  PINCH = 'pinch',
  INFLATE = 'inflate',
  SMOOTH = 'smooth'
}

export enum TexturePattern {
  DOTS = 'dots',
  WAVES = 'waves',
  GRID = 'grid',
  NOISE = 'noise'
}

interface PressureArea {
  center: THREE.Vector3;
  radius: number;
  intensity: number;
}