/**
 * Processador de imagens para plantigrafia
 * Remove artefatos marrons e melhora a qualidade da imagem
 */

export interface ProcessingOptions {
  removeBackground: boolean;
  enhanceContrast: boolean;
  smoothEdges: boolean;
  colorCorrection: boolean;
  threshold: number;
}

export class ImageProcessor {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  constructor() {
    this.canvas = document.createElement('canvas');
    const ctx = this.canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas context not available');
    this.ctx = ctx;
  }

  /**
   * Processa automaticamente uma imagem para remover artefatos marrons
   */
  public async processImageForBrownRemoval(image: HTMLImageElement | File): Promise<Blob> {
    return this.processPlantarImage(image, {
      removeBackground: false,
      enhanceContrast: false,
      smoothEdges: false,
      colorCorrection: true, // Apenas remoção de marrom
      threshold: 128
    });
  }
  
  /**
   * Processa uma imagem de plantigrafia
   */
  public async processPlantarImage(
    image: HTMLImageElement | File,
    options: ProcessingOptions = {
      removeBackground: true,
      enhanceContrast: true,
      smoothEdges: true,
      colorCorrection: true,
      threshold: 128
    }
  ): Promise<Blob> {
    // Carregar imagem se for arquivo
    const img = await this.loadImage(image);
    
    // Configurar canvas
    this.canvas.width = img.width;
    this.canvas.height = img.height;
    
    // Desenhar imagem original
    this.ctx.drawImage(img, 0, 0);
    
    // Obter dados da imagem
    let imageData = this.ctx.getImageData(0, 0, img.width, img.height);
    
    // Aplicar processamentos
    if (options.colorCorrection) {
      imageData = this.removeBrownArtifacts(imageData);
    }
    
    if (options.removeBackground) {
      imageData = this.removeBackground(imageData, options.threshold);
    }
    
    if (options.enhanceContrast) {
      imageData = this.enhanceContrast(imageData);
    }
    
    if (options.smoothEdges) {
      imageData = this.applyMedianFilter(imageData);
      imageData = this.applyMorphologicalOperations(imageData);
    }
    
    // Aplicar dados processados
    this.ctx.putImageData(imageData, 0, 0);
    
    // Retornar como blob
    return new Promise((resolve) => {
      this.canvas.toBlob((blob) => {
        resolve(blob || new Blob());
      }, 'image/png');
    });
  }

  /**
   * Remove artefatos marrons da imagem
   */
  private removeBrownArtifacts(imageData: ImageData): ImageData {
    const data = imageData.data;
    const result = new ImageData(
      new Uint8ClampedArray(data),
      imageData.width,
      imageData.height
    );

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const a = data[i + 3];
      
      // Deteção melhorada de tons marrons
      const isBrown = this.isBrownColor(r, g, b) || this.isAdvancedBrownDetection(r, g, b);
      
      if (isBrown) {
        // Usar luminância ponderada em vez de média simples
        const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
        
        // Aplicar correção de contraste para evitar imagem muito escura
        const correctedValue = Math.min(255, luminance * 1.2);
        
        result.data[i] = correctedValue;
        result.data[i + 1] = correctedValue;
        result.data[i + 2] = correctedValue;
        result.data[i + 3] = a; // Manter alpha original
      }
    }

    return result;
  }

  /**
   * Detecta se uma cor é marrom (método HSL)
   */
  private isBrownColor(r: number, g: number, b: number): boolean {
    // Converter para HSL para melhor detecção
    const hsl = this.rgbToHsl(r, g, b);
    const h = hsl[0];
    const s = hsl[1];
    const l = hsl[2];
    
    // Expandir faixa de detecção para tons marrons mais diversos
    return (h >= 15 && h <= 50 && s > 0.15 && s < 0.8 && l > 0.15 && l < 0.75);
  }
  
  /**
   * Deteção avançada de marrons usando RGB direto
   */
  private isAdvancedBrownDetection(r: number, g: number, b: number): boolean {
    // Detectar pixels marrons pelos critérios RGB especificados
    const basicBrownRange = (
      r > 100 && r < 200 && 
      g > 50 && g < 150 && 
      b > 20 && b < 100
    );
    
    // Detectar variações de marrom (sepia, óxido, etc.)
    const sepiaDetection = (
      r > g && g > b && 
      r - g > 20 && g - b > 15 && 
      r > 80 && r < 220
    );
    
    // Detectar tons amarronzados escuros
    const darkBrownDetection = (
      r > 60 && r < 140 &&
      g > 40 && g < 120 &&
      b > 10 && b < 80 &&
      r > g && g > b
    );
    
    return basicBrownRange || sepiaDetection || darkBrownDetection;
  }

  /**
   * Remove o fundo da imagem
   */
  private removeBackground(imageData: ImageData, threshold: number): ImageData {
    const data = imageData.data;
    const result = new ImageData(
      new Uint8ClampedArray(data),
      imageData.width,
      imageData.height
    );

    // Aplicar threshold adaptativo
    const adaptiveThreshold = this.calculateAdaptiveThreshold(imageData);

    for (let i = 0; i < data.length; i += 4) {
      const gray = (data[i] + data[i + 1] + data[i + 2]) / 3;
      
      if (gray > adaptiveThreshold) {
        // Tornar transparente (fundo)
        result.data[i + 3] = 0;
      }
    }

    return result;
  }

  /**
   * Calcula threshold adaptativo usando método de Otsu
   */
  private calculateAdaptiveThreshold(imageData: ImageData): number {
    const histogram = new Array(256).fill(0);
    const data = imageData.data;
    
    // Construir histograma
    for (let i = 0; i < data.length; i += 4) {
      const gray = Math.floor((data[i] + data[i + 1] + data[i + 2]) / 3);
      histogram[gray]++;
    }
    
    // Método de Otsu
    const total = data.length / 4;
    let sum = 0;
    for (let i = 0; i < 256; i++) {
      sum += i * histogram[i];
    }
    
    let sumB = 0;
    let wB = 0;
    let wF = 0;
    let maxVariance = 0;
    let threshold = 0;
    
    for (let i = 0; i < 256; i++) {
      wB += histogram[i];
      if (wB === 0) continue;
      
      wF = total - wB;
      if (wF === 0) break;
      
      sumB += i * histogram[i];
      
      const mB = sumB / wB;
      const mF = (sum - sumB) / wF;
      
      const variance = wB * wF * (mB - mF) * (mB - mF);
      
      if (variance > maxVariance) {
        maxVariance = variance;
        threshold = i;
      }
    }
    
    return threshold;
  }

  /**
   * Melhora o contraste da imagem
   */
  private enhanceContrast(imageData: ImageData): ImageData {
    const data = imageData.data;
    const result = new ImageData(
      new Uint8ClampedArray(data),
      imageData.width,
      imageData.height
    );

    // Encontrar min e max
    let min = 255;
    let max = 0;
    
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] === 0) continue; // Ignorar pixels transparentes
      
      const gray = (data[i] + data[i + 1] + data[i + 2]) / 3;
      min = Math.min(min, gray);
      max = Math.max(max, gray);
    }
    
    // Aplicar stretching
    const range = max - min;
    if (range > 0) {
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] === 0) continue;
        
        result.data[i] = ((data[i] - min) / range) * 255;
        result.data[i + 1] = ((data[i + 1] - min) / range) * 255;
        result.data[i + 2] = ((data[i + 2] - min) / range) * 255;
      }
    }

    return result;
  }

  /**
   * Aplica filtro mediana para suavizar
   */
  private applyMedianFilter(imageData: ImageData, size: number = 3): ImageData {
    const data = imageData.data;
    const width = imageData.width;
    const height = imageData.height;
    const result = new ImageData(width, height);
    const offset = Math.floor(size / 2);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const neighbors: number[][] = [[], [], [], []]; // R, G, B, A
        
        // Coletar vizinhos
        for (let dy = -offset; dy <= offset; dy++) {
          for (let dx = -offset; dx <= offset; dx++) {
            const nx = x + dx;
            const ny = y + dy;
            
            if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
              const idx = (ny * width + nx) * 4;
              neighbors[0].push(data[idx]);
              neighbors[1].push(data[idx + 1]);
              neighbors[2].push(data[idx + 2]);
              neighbors[3].push(data[idx + 3]);
            }
          }
        }
        
        // Calcular mediana
        const idx = (y * width + x) * 4;
        result.data[idx] = this.median(neighbors[0]);
        result.data[idx + 1] = this.median(neighbors[1]);
        result.data[idx + 2] = this.median(neighbors[2]);
        result.data[idx + 3] = this.median(neighbors[3]);
      }
    }

    return result;
  }

  /**
   * Operações morfológicas para melhorar contornos
   */
  private applyMorphologicalOperations(imageData: ImageData): ImageData {
    // Erosão seguida de dilatação (abertura)
    let result = this.erode(imageData);
    result = this.dilate(result);
    
    return result;
  }

  /**
   * Operação de erosão
   */
  private erode(imageData: ImageData): ImageData {
    const data = imageData.data;
    const width = imageData.width;
    const height = imageData.height;
    const result = new ImageData(width, height);

    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const idx = (y * width + x) * 4;
        let minAlpha = 255;
        
        // Verificar vizinhos
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const nidx = ((y + dy) * width + (x + dx)) * 4;
            minAlpha = Math.min(minAlpha, data[nidx + 3]);
          }
        }
        
        result.data[idx] = data[idx];
        result.data[idx + 1] = data[idx + 1];
        result.data[idx + 2] = data[idx + 2];
        result.data[idx + 3] = minAlpha;
      }
    }

    return result;
  }

  /**
   * Operação de dilatação
   */
  private dilate(imageData: ImageData): ImageData {
    const data = imageData.data;
    const width = imageData.width;
    const height = imageData.height;
    const result = new ImageData(width, height);

    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const idx = (y * width + x) * 4;
        let maxAlpha = 0;
        
        // Verificar vizinhos
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const nidx = ((y + dy) * width + (x + dx)) * 4;
            maxAlpha = Math.max(maxAlpha, data[nidx + 3]);
          }
        }
        
        result.data[idx] = data[idx];
        result.data[idx + 1] = data[idx + 1];
        result.data[idx + 2] = data[idx + 2];
        result.data[idx + 3] = maxAlpha;
      }
    }

    return result;
  }

  /**
   * Calcula a mediana de um array
   */
  private median(values: number[]): number {
    values.sort((a, b) => a - b);
    const mid = Math.floor(values.length / 2);
    return values.length % 2 ? values[mid] : (values[mid - 1] + values[mid]) / 2;
  }

  /**
   * Converte RGB para HSL
   */
  private rgbToHsl(r: number, g: number, b: number): [number, number, number] {
    r /= 255;
    g /= 255;
    b /= 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;

    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      
      switch (max) {
        case r:
          h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
          break;
        case g:
          h = ((b - r) / d + 2) / 6;
          break;
        case b:
          h = ((r - g) / d + 4) / 6;
          break;
      }
    }

    return [h * 360, s, l];
  }

  /**
   * Carrega uma imagem
   */
  private async loadImage(source: HTMLImageElement | File): Promise<HTMLImageElement> {
    if (source instanceof HTMLImageElement) {
      return source;
    }

    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(source);
      
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Failed to load image'));
      };
      
      img.src = url;
    });
  }

  /**
   * Extrai contorno do pé
   */
  public async extractFootContour(imageData: ImageData): Promise<{ x: number; y: number }[]> {
    // Encontrar borda usando detecção de contorno
    const edges = this.detectEdges(imageData);
    
    // Extrair pontos do contorno
    const contourPoints: { x: number; y: number }[] = [];
    const width = imageData.width;
    const height = imageData.height;
    
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;
        if (edges.data[idx] > 128) {
          contourPoints.push({ x, y });
        }
      }
    }
    
    // Simplificar contorno usando Douglas-Peucker
    return this.simplifyContour(contourPoints, 2);
  }

  /**
   * Detecta bordas usando Sobel
   */
  private detectEdges(imageData: ImageData): ImageData {
    const width = imageData.width;
    const height = imageData.height;
    const result = new ImageData(width, height);
    
    const sobelX = [
      [-1, 0, 1],
      [-2, 0, 2],
      [-1, 0, 1]
    ];
    
    const sobelY = [
      [-1, -2, -1],
      [0, 0, 0],
      [1, 2, 1]
    ];
    
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        let gx = 0;
        let gy = 0;
        
        // Aplicar kernel Sobel
        for (let ky = -1; ky <= 1; ky++) {
          for (let kx = -1; kx <= 1; kx++) {
            const idx = ((y + ky) * width + (x + kx)) * 4;
            const gray = (imageData.data[idx] + imageData.data[idx + 1] + imageData.data[idx + 2]) / 3;
            
            gx += gray * sobelX[ky + 1][kx + 1];
            gy += gray * sobelY[ky + 1][kx + 1];
          }
        }
        
        const magnitude = Math.sqrt(gx * gx + gy * gy);
        const idx = (y * width + x) * 4;
        
        result.data[idx] = magnitude;
        result.data[idx + 1] = magnitude;
        result.data[idx + 2] = magnitude;
        result.data[idx + 3] = 255;
      }
    }
    
    return result;
  }

  /**
   * Simplifica contorno usando Douglas-Peucker
   */
  private simplifyContour(points: { x: number; y: number }[], tolerance: number): { x: number; y: number }[] {
    if (points.length <= 2) return points;
    
    // Encontrar ponto mais distante
    let maxDist = 0;
    let maxIdx = 0;
    
    const start = points[0];
    const end = points[points.length - 1];
    
    for (let i = 1; i < points.length - 1; i++) {
      const dist = this.pointToLineDistance(points[i], start, end);
      if (dist > maxDist) {
        maxDist = dist;
        maxIdx = i;
      }
    }
    
    // Se a distância máxima é maior que a tolerância, dividir
    if (maxDist > tolerance) {
      const left = this.simplifyContour(points.slice(0, maxIdx + 1), tolerance);
      const right = this.simplifyContour(points.slice(maxIdx), tolerance);
      
      return [...left.slice(0, -1), ...right];
    }
    
    return [start, end];
  }

  /**
   * Calcula distância de ponto para linha
   */
  private pointToLineDistance(
    point: { x: number; y: number },
    lineStart: { x: number; y: number },
    lineEnd: { x: number; y: number }
  ): number {
    const A = point.x - lineStart.x;
    const B = point.y - lineStart.y;
    const C = lineEnd.x - lineStart.x;
    const D = lineEnd.y - lineStart.y;
    
    const dot = A * C + B * D;
    const lenSq = C * C + D * D;
    let param = -1;
    
    if (lenSq !== 0) {
      param = dot / lenSq;
    }
    
    let xx, yy;
    
    if (param < 0) {
      xx = lineStart.x;
      yy = lineStart.y;
    } else if (param > 1) {
      xx = lineEnd.x;
      yy = lineEnd.y;
    } else {
      xx = lineStart.x + param * C;
      yy = lineStart.y + param * D;
    }
    
    const dx = point.x - xx;
    const dy = point.y - yy;
    
    return Math.sqrt(dx * dx + dy * dy);
  }
}