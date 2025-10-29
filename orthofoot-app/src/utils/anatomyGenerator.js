import * as THREE from 'three';
import { FOOT_DIMENSIONS, ANATOMY_CURVES } from './geometryUtils.js';

// Advanced anatomy generation for realistic foot models
export class AnatomyGenerator {
  constructor() {
    this.footDimensions = { ...FOOT_DIMENSIONS };
    this.anatomyCurves = { ...ANATOMY_CURVES };
  }

  // Generate detailed anatomical features
  generateAnatomicalFeatures() {
    const features = {
      medialArch: this.generateMedialArch(),
      lateralArch: this.generateLateralArch(),
      metatarsalPads: this.generateMetatarsalPads(),
      heelCup: this.generateHeelCup(),
      toeBox: this.generateToeBox()
    };

    return features;
  }

  // Generate medial longitudinal arch
  generateMedialArch() {
    const { length, archHeight } = this.footDimensions;
    const points = [];
    
    // Create arch curve from heel to midfoot
    const startX = length * 0.1;  // 10% from heel
    const endX = length * 0.7;    // 70% toward toes
    const segments = 20;
    
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const x = startX + (endX - startX) * t;
      
      // Arch height follows a parabolic curve
      const archFactor = Math.sin(t * Math.PI);
      const y = -2; // Medial side offset
      const z = archHeight * archFactor;
      
      points.push(new THREE.Vector3(x, y, z));
    }
    
    return {
      curve: new THREE.CatmullRomCurve3(points),
      height: archHeight,
      position: 'medial'
    };
  }

  // Generate lateral longitudinal arch
  generateLateralArch() {
    const { length } = this.footDimensions;
    const lateralHeight = this.footDimensions.archHeight * 0.3; // Lower than medial
    const points = [];
    
    const startX = length * 0.2;
    const endX = length * 0.6;
    const segments = 15;
    
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const x = startX + (endX - startX) * t;
      const y = 3; // Lateral side offset
      const z = lateralHeight * Math.sin(t * Math.PI) * 0.5;
      
      points.push(new THREE.Vector3(x, y, z));
    }
    
    return {
      curve: new THREE.CatmullRomCurve3(points),
      height: lateralHeight,
      position: 'lateral'
    };
  }

  // Generate metatarsal pad areas
  generateMetatarsalPads() {
    const { length, width } = this.footDimensions;
    const pads = [];
    
    // Five metatarsal heads
    const metPositions = [
      { x: length * 0.75, y: -width * 0.3, radius: 0.8 },  // 1st met
      { x: length * 0.8, y: -width * 0.15, radius: 0.9 },  // 2nd met
      { x: length * 0.82, y: 0, radius: 0.8 },             // 3rd met
      { x: length * 0.8, y: width * 0.15, radius: 0.7 },   // 4th met
      { x: length * 0.75, y: width * 0.3, radius: 0.6 }    // 5th met
    ];
    
    metPositions.forEach((pos, index) => {
      pads.push({
        position: new THREE.Vector3(pos.x, pos.y, 0.3),
        radius: pos.radius,
        height: 0.5,
        index: index + 1
      });
    });
    
    return pads;
  }

  // Generate heel cup geometry
  generateHeelCup() {
    const { heelWidth } = this.footDimensions;
    const points = [];
    const segments = 24;
    
    // Create circular heel cup
    for (let i = 0; i <= segments; i++) {
      const angle = (i / segments) * Math.PI * 2;
      const radius = heelWidth / 2;
      const x = 0; // At heel
      const y = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius * 0.3; // Shallow cup
      
      points.push(new THREE.Vector3(x, y, z));
    }
    
    return {
      curve: new THREE.CatmullRomCurve3(points),
      depth: 0.5,
      width: heelWidth
    };
  }

  // Generate toe box area
  generateToeBox() {
    const { length, toesWidth } = this.footDimensions;
    const toePositions = [];
    
    // Five toe positions
    const toeSpacing = toesWidth / 5;
    const startY = -toesWidth / 2;
    
    for (let i = 0; i < 5; i++) {
      const y = startY + (i * toeSpacing) + (toeSpacing / 2);
      const x = length * (0.95 + i * 0.01); // Varying toe lengths
      const radius = 0.8 - (i * 0.1); // Decreasing toe sizes
      
      toePositions.push({
        position: new THREE.Vector3(x, y, 0.2),
        radius: radius,
        index: i + 1
      });
    }
    
    return {
      toes: toePositions,
      width: toesWidth,
      length: length * 0.2
    };
  }

  // Generate pressure distribution map
  generatePressureMap() {
    const { length, width } = this.footDimensions;
    const pressurePoints = [];
    
    // High pressure areas: heel, metatarsal heads, and big toe
    const highPressureAreas = [
      { x: 0, y: 0, pressure: 0.9, radius: 3 },              // Heel
      { x: length * 0.75, y: -width * 0.3, pressure: 0.8, radius: 2 }, // 1st met
      { x: length * 0.8, y: -width * 0.15, pressure: 0.85, radius: 2 }, // 2nd met
      { x: length * 0.95, y: -width * 0.3, pressure: 0.7, radius: 1.5 } // Big toe
    ];
    
    // Medium pressure areas: midfoot and other metatarsals
    const mediumPressureAreas = [
      { x: length * 0.4, y: -width * 0.2, pressure: 0.4, radius: 2 },   // Midfoot
      { x: length * 0.82, y: 0, pressure: 0.6, radius: 1.5 },           // 3rd met
      { x: length * 0.8, y: width * 0.15, pressure: 0.5, radius: 1.5 }  // 4th met
    ];
    
    return {
      high: highPressureAreas,
      medium: mediumPressureAreas,
      maxPressure: 1.0
    };
  }

  // Apply anatomical corrections to base geometry
  applyAnatomicalCorrections(geometry, corrections = {}) {
    const positions = geometry.attributes.position;
    const { length, width, archHeight } = this.footDimensions;
    
    // Apply corrections based on foot type
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);
      const z = positions.getZ(i);
      
      let newZ = z;
      
      // Medial arch correction
      if (corrections.medialArchSupport) {
        const medialDistance = Math.abs(y + width * 0.2);
        if (medialDistance < 2) {
          const normalizedX = x / length;
          const archSupport = corrections.medialArchSupport * 
                            Math.sin(normalizedX * Math.PI) * 
                            Math.exp(-medialDistance);
          newZ += archSupport;
        }
      }
      
      // Metatarsal pad corrections
      if (corrections.metatarsalSupport) {
        const metZone = (x > length * 0.7) && (x < length * 0.85);
        if (metZone) {
          newZ += corrections.metatarsalSupport * 0.3;
        }
      }
      
      // Heel cup correction
      if (corrections.heelCup && x < length * 0.2) {
        const heelDistance = Math.sqrt(y * y + z * z);
        if (heelDistance < 3) {
          const cupDepth = corrections.heelCup * Math.exp(-heelDistance / 2);
          newZ -= cupDepth * 0.2;
        }
      }
      
      positions.setZ(i, newZ);
    }
    
    positions.needsUpdate = true;
    geometry.computeVertexNormals();
  }

  // Generate custom insole based on foot scan data
  generateCustomInsole(scanData, parameters = {}) {
    const {
      archSupport = 1.0,
      metatarsalPadding = 0.5,
      heelCushioning = 0.8,
      toeRoomAdjustment = 0.0
    } = parameters;
    
    // Process scan data to extract key measurements
    const measurements = this.extractMeasurements(scanData);
    
    // Adjust foot dimensions based on scan
    this.footDimensions = {
      ...this.footDimensions,
      ...measurements
    };
    
    // Generate base geometry
    const baseGeometry = this.generateBaseInsole();
    
    // Apply custom corrections
    this.applyAnatomicalCorrections(baseGeometry, {
      medialArchSupport: archSupport,
      metatarsalSupport: metatarsalPadding,
      heelCup: heelCushioning
    });
    
    return baseGeometry;
  }

  // Extract measurements from 3D scan data
  extractMeasurements(scanData) {
    // This would typically process point cloud or mesh data
    // For demonstration, return default values
    return {
      length: this.footDimensions.length,
      width: this.footDimensions.width,
      archHeight: this.footDimensions.archHeight
    };
  }

  // Generate base insole geometry
  generateBaseInsole() {
    const { length, width, thickness } = this.footDimensions;
    
    // Create a more detailed foot shape
    const shape = new THREE.Shape();
    
    // Start at heel center
    shape.moveTo(0, 0);
    
    // Heel curve
    shape.quadraticCurveTo(-1, width * 0.3, 2, width * 0.4);
    
    // Lateral border
    shape.lineTo(length * 0.3, width * 0.45);
    shape.quadraticCurveTo(length * 0.6, width * 0.4, length * 0.8, width * 0.35);
    
    // Toe area
    shape.quadraticCurveTo(length * 0.95, width * 0.1, length, 0);
    
    // Medial border (return path)
    shape.quadraticCurveTo(length * 0.95, -width * 0.1, length * 0.8, -width * 0.35);
    shape.quadraticCurveTo(length * 0.6, -width * 0.4, length * 0.3, -width * 0.45);
    shape.lineTo(2, -width * 0.4);
    shape.quadraticCurveTo(-1, -width * 0.3, 0, 0);
    
    // Extrude the shape
    const extrudeSettings = {
      depth: thickness,
      bevelEnabled: true,
      bevelThickness: 0.1,
      bevelSize: 0.1,
      bevelSegments: 5
    };
    
    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }

  // Update foot dimensions
  updateDimensions(newDimensions) {
    this.footDimensions = { ...this.footDimensions, ...newDimensions };
  }

  // Get current foot dimensions
  getDimensions() {
    return { ...this.footDimensions };
  }
}