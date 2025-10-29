import * as THREE from 'three';

export interface FlyFeetInsoleParams {
  length: number;
  width: number;
  archHeight?: number;
  thickness?: number;
  archPosition?: number;
}

export class FlyFeetInsoleGeometry {
  private params: FlyFeetInsoleParams;
  private geometry: THREE.BufferGeometry;
  private textureCanvas: HTMLCanvasElement;
  
  constructor(params: FlyFeetInsoleParams) {
    this.params = {
      length: params.length || 280,
      width: params.width || 95,
      archHeight: params.archHeight || 12,
      thickness: params.thickness || 5,
      archPosition: params.archPosition || 0.4
    };
    this.geometry = new THREE.BufferGeometry();
    this.textureCanvas = document.createElement('canvas');
    this.generateGeometry();
  }
  
  private generateGeometry(): void {
    const { length, width, thickness } = this.params;
    
    // Create anatomical insole outline with smoother, more elongated shape
    const shape = new THREE.Shape();
    
    // Heel section - narrower and more rounded
    const heelWidth = width * 0.75;
    const heelRadius = heelWidth * 0.45;
    
    // Start at heel center bottom
    shape.moveTo(0, -length / 2);
    
    // Right heel curve
    shape.bezierCurveTo(
      heelRadius * 0.8, -length / 2 + heelRadius * 0.3,
      heelRadius, -length / 2 + heelRadius * 0.8,
      heelRadius, -length / 2 + heelRadius * 1.2
    );
    
    // Lateral arch - gentle concave curve
    const archStartY = -length / 2 + heelRadius * 1.2;
    const archMidY = -length * 0.1;
    const archEndY = length * 0.15;
    const lateralArchWidth = width * 0.85;
    
    shape.bezierCurveTo(
      lateralArchWidth * 0.9, archStartY + (archMidY - archStartY) * 0.3,
      lateralArchWidth * 0.85, archMidY,
      lateralArchWidth * 0.9, archEndY
    );
    
    // Metatarsal area - widest part
    const metaY = length * 0.3;
    const maxWidth = width;
    
    shape.bezierCurveTo(
      maxWidth * 0.95, archEndY + (metaY - archEndY) * 0.5,
      maxWidth, metaY - 10,
      maxWidth, metaY
    );
    
    // Toe area - gradual taper
    const toeY = length / 2;
    const toeWidth = width * 0.7;
    
    shape.bezierCurveTo(
      maxWidth, metaY + 20,
      toeWidth * 0.9, toeY - 25,
      0, toeY
    );
    
    // Left side - mirror with slight arch variation
    shape.bezierCurveTo(
      -toeWidth * 0.9, toeY - 25,
      -maxWidth, metaY + 20,
      -maxWidth, metaY
    );
    
    // Metatarsal to arch (medial side - more pronounced arch)
    const medialArchWidth = width * 0.65;
    
    shape.bezierCurveTo(
      -maxWidth * 0.95, metaY - 10,
      -medialArchWidth * 0.8, archEndY + (metaY - archEndY) * 0.5,
      -medialArchWidth * 0.7, archEndY
    );
    
    // Medial arch - more pronounced concave
    shape.bezierCurveTo(
      -medialArchWidth * 0.6, archMidY,
      -medialArchWidth * 0.7, archStartY + (archMidY - archStartY) * 0.3,
      -heelRadius, archStartY
    );
    
    // Complete heel curve
    shape.bezierCurveTo(
      -heelRadius, -length / 2 + heelRadius * 0.8,
      -heelRadius * 0.8, -length / 2 + heelRadius * 0.3,
      0, -length / 2
    );
    
    // Extrude with minimal thickness
    const extrudeSettings = {
      steps: 1,
      depth: thickness,
      bevelEnabled: true,
      bevelThickness: 0.5,
      bevelSize: 0.5,
      bevelSegments: 8,
      curveSegments: 32
    };
    
    const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    
    // Apply subtle anatomical curves to the top surface
    this.applyAnatomicalCurves(geometry);
    
    // Add texture pattern
    this.applyTexturePattern(geometry);
    
    this.geometry = geometry;
  }
  
  private applyAnatomicalCurves(geometry: THREE.BufferGeometry): void {
    const positions = geometry.attributes.position;
    const array = positions.array as Float32Array;
    const { length, width, archHeight, archPosition } = this.params;
    
    for (let i = 0; i < array.length; i += 3) {
      const x = array[i];
      const y = array[i + 1];
      const z = array[i + 2];
      
      // Only modify top surface vertices
      if (z > this.params.thickness! * 0.8) {
        // Arch elevation - subtle curve
        const archCenter = -length / 2 + length * archPosition!;
        const archInfluence = Math.exp(-Math.pow((y - archCenter) / (length * 0.2), 2));
        const medialInfluence = Math.exp(-Math.pow((x + width * 0.3) / (width * 0.2), 2));
        
        // Heel cup - slight depression
        const heelCenter = -length / 2 + 30;
        const heelInfluence = Math.exp(-Math.pow((y - heelCenter) / 30, 2));
        const heelDepression = heelInfluence * 2;
        
        // Metatarsal area - slight elevation
        const metaCenter = length * 0.3;
        const metaInfluence = Math.exp(-Math.pow((y - metaCenter) / 40, 2));
        const metaElevation = metaInfluence * 1.5;
        
        // Apply modifications
        array[i + 2] = z + (archInfluence * medialInfluence * archHeight!) - heelDepression + metaElevation;
      }
    }
    
    positions.needsUpdate = true;
    geometry.computeVertexNormals();
  }
  
  private applyTexturePattern(geometry: THREE.BufferGeometry): void {
    // Add UV coordinates for texture mapping
    const uvs = [];
    const positions = geometry.attributes.position;
    const count = positions.count;
    
    for (let i = 0; i < count; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);
      
      // Normalize to UV space
      const u = (x + this.params.width) / (this.params.width * 2);
      const v = (y + this.params.length / 2) / this.params.length;
      
      uvs.push(u, v);
    }
    
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  }
  
  public getGeometry(): THREE.BufferGeometry {
    return this.geometry;
  }
  
  public createTexture(): THREE.Texture {
    const canvas = this.textureCanvas;
    canvas.width = 1024;
    canvas.height = 2048;
    const ctx = canvas.getContext('2d')!;
    
    // Blue gradient background
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#40E0D0'); // Turquoise at toe
    gradient.addColorStop(0.5, '#1E90FF'); // Medium blue at arch
    gradient.addColorStop(1, '#000080'); // Navy at heel
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Add texture pattern - small relief dots
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    const dotSize = 3;
    const spacing = 20;
    
    // Forefoot area - denser pattern
    for (let x = spacing; x < canvas.width - spacing; x += spacing) {
      for (let y = spacing; y < canvas.height * 0.4; y += spacing) {
        ctx.beginPath();
        ctx.arc(x + (y % 2) * spacing / 2, y, dotSize, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    
    // Midfoot area - hexagonal pattern
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1;
    const hexSize = 15;
    
    for (let x = hexSize; x < canvas.width - hexSize; x += hexSize * 3) {
      for (let y = canvas.height * 0.4; y < canvas.height * 0.7; y += hexSize * 2.6) {
        this.drawHexagon(ctx, x + (Math.floor(y / (hexSize * 2.6)) % 2) * hexSize * 1.5, y, hexSize);
      }
    }
    
    // Add ventilation holes
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    const holePositions = [
      { x: canvas.width * 0.3, y: canvas.height * 0.25 },
      { x: canvas.width * 0.7, y: canvas.height * 0.25 },
      { x: canvas.width * 0.2, y: canvas.height * 0.6 },
      { x: canvas.width * 0.8, y: canvas.height * 0.6 },
      { x: canvas.width * 0.5, y: canvas.height * 0.45 }
    ];
    
    holePositions.forEach(pos => {
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 8, 0, Math.PI * 2);
      ctx.fill();
    });
    
    // Add logo and text
    this.addGraphics(ctx);
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    
    return texture;
  }
  
  private drawHexagon(ctx: CanvasRenderingContext2D, x: number, y: number, size: number): void {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 3) * i;
      const px = x + size * Math.cos(angle);
      const py = y + size * Math.sin(angle);
      if (i === 0) {
        ctx.moveTo(px, py);
      } else {
        ctx.lineTo(px, py);
      }
    }
    ctx.closePath();
    ctx.stroke();
  }
  
  private addGraphics(ctx: CanvasRenderingContext2D): void {
    // Logo circle (yellow/green) in arch area
    const logoX = ctx.canvas.width * 0.75;
    const logoY = ctx.canvas.height * 0.5;
    const logoRadius = 40;
    
    // Outer circle - yellow
    ctx.fillStyle = '#FFD700';
    ctx.beginPath();
    ctx.arc(logoX, logoY, logoRadius, 0, Math.PI * 2);
    ctx.fill();
    
    // Inner circle - green
    ctx.fillStyle = '#32CD32';
    ctx.beginPath();
    ctx.arc(logoX, logoY, logoRadius * 0.7, 0, Math.PI * 2);
    ctx.fill();
    
    // "Fly Feet" text - cursive white
    ctx.save();
    ctx.font = 'italic bold 48px Georgia';
    ctx.fillStyle = 'white';
    ctx.textAlign = 'center';
    ctx.fillText('Fly Feet', ctx.canvas.width * 0.5, ctx.canvas.height * 0.35);
    ctx.restore();
    
    // "PREMIUM NUVEM" text - vertical orientation
    ctx.save();
    ctx.translate(ctx.canvas.width * 0.15, ctx.canvas.height * 0.6);
    ctx.rotate(-Math.PI / 2);
    ctx.font = 'bold 36px Arial';
    ctx.fillStyle = '#FFD700';
    ctx.textAlign = 'center';
    ctx.fillText('PREMIUM NUVEM', 0, 0);
    ctx.restore();
    
    // Small decorative circle
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(ctx.canvas.width * 0.85, ctx.canvas.height * 0.8, 15, 0, Math.PI * 2);
    ctx.fill();
  }
  
  public createMaterial(): THREE.Material {
    const texture = this.createTexture();
    
    return new THREE.MeshPhysicalMaterial({
      map: texture,
      roughness: 0.7,
      metalness: 0.1,
      clearcoat: 0.3,
      clearcoatRoughness: 0.2,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.95
    });
  }
}