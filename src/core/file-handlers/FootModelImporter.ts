import * as THREE from 'three';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { PLYLoader } from 'three/examples/jsm/loaders/PLYLoader.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import { FootModel3D, ValidationResult, ModelMetadata, BoundingBox } from '../../types/orthopedic';
import { MeshProcessor } from '../mesh-processing/MeshProcessor';

export class FootModelImporter {
  private stlLoader = new STLLoader();
  private plyLoader = new PLYLoader();
  private objLoader = new OBJLoader();
  private meshProcessor = new MeshProcessor();

  /**
   * Import a 3D foot model from file
   */
  async importModel(filePath: string, patientId?: string): Promise<FootModel3D> {
    try {
      const fileExtension = this.getFileExtension(filePath).toLowerCase();
      const fileName = this.getFileName(filePath);
      
      let geometry: THREE.BufferGeometry;
      
      switch (fileExtension) {
        case 'stl':
          geometry = await this.loadSTL(filePath);
          break;
        case 'ply':
          geometry = await this.loadPLY(filePath);
          break;
        case 'obj':
          geometry = await this.loadOBJ(filePath);
          break;
        default:
          throw new Error(`Unsupported file format: ${fileExtension}`);
      }

      // Clean and process the mesh
      const cleanedGeometry = this.meshProcessor.cleanMesh(geometry);
      
      // Detect landmarks
      const landmarks = this.meshProcessor.detectLandmarks(cleanedGeometry);
      
      // Calculate bounding box
      const boundingBox = this.calculateBoundingBox(cleanedGeometry);
      
      // Create metadata
      const metadata: ModelMetadata = {
        fileName,
        fileSize: await this.getFileSize(filePath),
        importDate: new Date(),
        patientId,
        footSide: this.detectFootSide(cleanedGeometry, landmarks),
        quality: this.assessScanQuality(cleanedGeometry)
      };

      const footModel: FootModel3D = {
        id: this.generateModelId(),
        vertices: cleanedGeometry.attributes.position.array as Float32Array,
        faces: this.extractFaces(cleanedGeometry),
        normals: cleanedGeometry.attributes.normal.array as Float32Array,
        boundingBox,
        landmarks,
        metadata
      };

      return footModel;
    } catch (error) {
      throw new Error(`Failed to import model: ${error}`);
    }
  }

  /**
   * Validate imported model
   */
  validateModel(model: FootModel3D): ValidationResult {
    const geometry = this.footModelToBufferGeometry(model);
    return this.meshProcessor.validateMesh(geometry);
  }

  /**
   * Load STL file
   */
  private async loadSTL(filePath: string): Promise<THREE.BufferGeometry> {
    return new Promise((resolve, reject) => {
      this.stlLoader.load(
        filePath,
        (geometry) => {
          // STL files don't have vertex colors or normals by default
          if (!geometry.attributes.normal) {
            geometry.computeVertexNormals();
          }
          resolve(geometry);
        },
        (progress) => {
          console.log('Loading progress:', (progress.loaded / progress.total) * 100 + '%');
        },
        (error) => {
          reject(new Error(`STL loading error: ${error}`));
        }
      );
    });
  }

  /**
   * Load PLY file
   */
  private async loadPLY(filePath: string): Promise<THREE.BufferGeometry> {
    return new Promise((resolve, reject) => {
      this.plyLoader.load(
        filePath,
        (geometry) => {
          if (!geometry.attributes.normal) {
            geometry.computeVertexNormals();
          }
          resolve(geometry);
        },
        (progress) => {
          console.log('Loading progress:', (progress.loaded / progress.total) * 100 + '%');
        },
        (error) => {
          reject(new Error(`PLY loading error: ${error}`));
        }
      );
    });
  }

  /**
   * Load OBJ file
   */
  private async loadOBJ(filePath: string): Promise<THREE.BufferGeometry> {
    return new Promise((resolve, reject) => {
      this.objLoader.load(
        filePath,
        (object) => {
          // OBJ files can contain multiple objects, take the first mesh
          const mesh = object.children.find(child => child instanceof THREE.Mesh) as THREE.Mesh;
          if (!mesh) {
            reject(new Error('No mesh found in OBJ file'));
            return;
          }
          
          const geometry = mesh.geometry as THREE.BufferGeometry;
          if (!geometry.attributes.normal) {
            geometry.computeVertexNormals();
          }
          resolve(geometry);
        },
        (progress) => {
          console.log('Loading progress:', (progress.loaded / progress.total) * 100 + '%');
        },
        (error) => {
          reject(new Error(`OBJ loading error: ${error}`));
        }
      );
    });
  }

  /**
   * Calculate bounding box from geometry
   */
  private calculateBoundingBox(geometry: THREE.BufferGeometry): BoundingBox {
    geometry.computeBoundingBox();
    const box = geometry.boundingBox!;
    
    return {
      min: box.min.clone(),
      max: box.max.clone(),
      center: box.getCenter(new THREE.Vector3()),
      dimensions: box.getSize(new THREE.Vector3())
    };
  }

  /**
   * Detect which foot (left or right) based on geometry analysis
   */
  private detectFootSide(geometry: THREE.BufferGeometry, landmarks: any): 'left' | 'right' {
    // Analyze the foot shape to determine if it's left or right
    // This is based on the arch position relative to the foot center
    
    const boundingBox = this.calculateBoundingBox(geometry);
    const footCenter = boundingBox.center;
    const archPeak = landmarks.archPeak;
    
    // If arch peak is to the left of center (negative X), it's likely a right foot
    // If arch peak is to the right of center (positive X), it's likely a left foot
    const archOffset = archPeak.x - footCenter.x;
    
    return archOffset < 0 ? 'right' : 'left';
  }

  /**
   * Assess the quality of the scan
   */
  private assessScanQuality(geometry: THREE.BufferGeometry): 'low' | 'medium' | 'high' {
    const validation = this.meshProcessor.validateMesh(geometry);
    const vertexCount = geometry.attributes.position.count;
    const faceCount = geometry.index ? geometry.index.count / 3 : 0;
    
    let qualityScore = 1.0;
    
    // Deduct for errors and warnings
    qualityScore -= validation.errors.length * 0.3;
    qualityScore -= validation.warnings.length * 0.1;
    
    // Consider vertex density
    if (vertexCount < 1000) {
      qualityScore -= 0.3; // Too low resolution
    } else if (vertexCount > 50000) {
      qualityScore -= 0.1; // Very high resolution (good but might be noisy)
    }
    
    // Consider face-to-vertex ratio
    const ratio = faceCount / vertexCount;
    if (ratio < 1.5 || ratio > 2.5) {
      qualityScore -= 0.2; // Unusual topology
    }
    
    if (qualityScore >= 0.8) return 'high';
    if (qualityScore >= 0.5) return 'medium';
    return 'low';
  }

  /**
   * Extract face indices from geometry
   */
  private extractFaces(geometry: THREE.BufferGeometry): Uint32Array {
    if (geometry.index) {
      return geometry.index.array as Uint32Array;
    }
    
    // If no index, create sequential indices
    const vertexCount = geometry.attributes.position.count;
    const faces = new Uint32Array(vertexCount);
    for (let i = 0; i < vertexCount; i++) {
      faces[i] = i;
    }
    return faces;
  }

  /**
   * Convert FootModel3D back to BufferGeometry for processing
   */
  private footModelToBufferGeometry(model: FootModel3D): THREE.BufferGeometry {
    const geometry = new THREE.BufferGeometry();
    
    geometry.setAttribute('position', new THREE.BufferAttribute(model.vertices, 3));
    geometry.setAttribute('normal', new THREE.BufferAttribute(model.normals, 3));
    geometry.setIndex(new THREE.BufferAttribute(model.faces, 1));
    
    return geometry;
  }

  /**
   * Get file extension from path
   */
  private getFileExtension(filePath: string): string {
    return filePath.split('.').pop() || '';
  }

  /**
   * Get file name from path
   */
  private getFileName(filePath: string): string {
    return filePath.split(/[\\/]/).pop() || '';
  }

  /**
   * Get file size (placeholder - in real implementation would use fs.stat)
   */
  private async getFileSize(filePath: string): Promise<number> {
    // In a real implementation, this would use Node.js fs module
    return 0; // Placeholder
  }

  /**
   * Generate unique model ID
   */
  private generateModelId(): string {
    return `foot_model_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Support for common foot scanning devices
   */
  getSupportedFormats(): string[] {
    return ['stl', 'ply', 'obj'];
  }

  /**
   * Get recommended import settings for different scanner types
   */
  getImportSettings(scannerType?: string): any {
    const defaultSettings = {
      autoClean: true,
      detectLandmarks: true,
      validateGeometry: true,
      smoothingIterations: 2
    };

    switch (scannerType?.toLowerCase()) {
      case 'structure_sensor':
        return {
          ...defaultSettings,
          smoothingIterations: 3,
          decimationTarget: 10000
        };
      
      case 'kinect':
        return {
          ...defaultSettings,
          smoothingIterations: 4,
          noiseReduction: true,
          decimationTarget: 8000
        };
      
      case 'photogrammetry':
        return {
          ...defaultSettings,
          smoothingIterations: 1,
          preserveDetails: true
        };
      
      default:
        return defaultSettings;
    }
  }

  /**
   * Batch import multiple models
   */
  async importMultipleModels(filePaths: string[], patientId?: string): Promise<FootModel3D[]> {
    const models: FootModel3D[] = [];
    
    for (const filePath of filePaths) {
      try {
        const model = await this.importModel(filePath, patientId);
        models.push(model);
      } catch (error) {
        console.error(`Failed to import ${filePath}:`, error);
        // Continue with other files
      }
    }
    
    return models;
  }

  /**
   * Export model to different format (for backup or sharing)
   */
  async exportModel(model: FootModel3D, outputPath: string, format: 'stl' | 'ply' | 'obj'): Promise<void> {
    const geometry = this.footModelToBufferGeometry(model);
    
    switch (format) {
      case 'stl':
        await this.exportSTL(geometry, outputPath);
        break;
      case 'ply':
        await this.exportPLY(geometry, outputPath);
        break;
      case 'obj':
        await this.exportOBJ(geometry, outputPath);
        break;
    }
  }

  private async exportSTL(geometry: THREE.BufferGeometry, outputPath: string): Promise<void> {
    // Implementation would use THREE.js STL exporter
    console.log('STL export not implemented in demo');
  }

  private async exportPLY(geometry: THREE.BufferGeometry, outputPath: string): Promise<void> {
    // Implementation would use THREE.js PLY exporter
    console.log('PLY export not implemented in demo');
  }

  private async exportOBJ(geometry: THREE.BufferGeometry, outputPath: string): Promise<void> {
    // Implementation would use THREE.js OBJ exporter
    console.log('OBJ export not implemented in demo');
  }
}