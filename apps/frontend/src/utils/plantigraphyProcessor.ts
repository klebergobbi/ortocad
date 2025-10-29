interface ProcessingOptions {
  threshold?: number;          // 0-255, padrão 128
  removeNoise?: boolean;       // Remove pequenos artefatos
  contrastBoost?: number;      // 0-2, padrão 1
  invertColors?: boolean;      // Inverte preto/branco
  autoDetectFoot?: boolean;    // Detecção automática do contorno
}

export class PlantigraphyProcessor {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  
  constructor() {
    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d')!;
  }
  
  async processImage(
    imageFile: File, 
    options: ProcessingOptions = {}
  ): Promise<{
    processedImage: Blob;
    footContour: { x: number; y: number }[];
    dimensions: { width: number; height: number };
  }> {
    const {
      threshold = 128,
      removeNoise = true,
      contrastBoost = 1.2,
      invertColors = false,
      autoDetectFoot = true,
    } = options;
    
    // Carregar imagem
    const image = await this.loadImage(imageFile);
    
    // Configurar canvas
    this.canvas.width = image.width;
    this.canvas.height = image.height;
    
    // Desenhar imagem original
    this.ctx.drawImage(image, 0, 0);
    
    // Obter dados da imagem
    let imageData = this.ctx.getImageData(0, 0, image.width, image.height);
    
    // Aplicar processamentos
    imageData = this.applyGrayscale(imageData);
    imageData = this.adjustContrast(imageData, contrastBoost);
    
    if (autoDetectFoot) {
      // Detectar e remover fundo
      imageData = this.removeBackground(imageData, threshold);
    } else {
      // Aplicar threshold simples
      imageData = this.applyThreshold(imageData, threshold);
    }
    
    if (removeNoise) {
      imageData = this.removeSmallArtifacts(imageData);
    }
    
    if (invertColors) {
      imageData = this.invertImageColors(imageData);
    }
    
    // Aplicar dados processados
    this.ctx.putImageData(imageData, 0, 0);
    
    // Detectar contorno do pé
    const footContour = this.detectFootContour(imageData);
    
    // Converter para blob
    const processedImage = await this.canvasToBlob();
    
    return {
      processedImage,
      footContour,
      dimensions: { width: image.width, height: image.height },
    };
  }
  
  private loadImage(file: File): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = e.target?.result as string;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
  
  private applyGrayscale(imageData: ImageData): ImageData {
    const data = imageData.data;
    for (let i = 0; i < data.length; i += 4) {
      const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
      data[i] = gray;     // R
      data[i + 1] = gray; // G
      data[i + 2] = gray; // B
    }
    return imageData;
  }
  
  private adjustContrast(imageData: ImageData, factor: number): ImageData {
    const data = imageData.data;
    for (let i = 0; i < data.length; i += 4) {
      data[i] = this.clamp((data[i] - 128) * factor + 128);     // R
      data[i + 1] = this.clamp((data[i + 1] - 128) * factor + 128); // G
      data[i + 2] = this.clamp((data[i + 2] - 128) * factor + 128); // B
    }
    return imageData;
  }
  
  private applyThreshold(imageData: ImageData, threshold: number): ImageData {
    const data = imageData.data;
    for (let i = 0; i < data.length; i += 4) {
      const value = data[i] < threshold ? 0 : 255;
      data[i] = value;     // R
      data[i + 1] = value; // G
      data[i + 2] = value; // B
    }
    return imageData;
  }
  
  private removeBackground(imageData: ImageData, threshold: number): ImageData {
    const data = imageData.data;
    const width = imageData.width;
    const height = imageData.height;
    
    // PRIMEIRA ETAPA: Detectar e remover artefatos marrons
    imageData = this.removeBrownArtifacts(imageData);
    
    // SEGUNDA ETAPA: Detectar cor predominante do fundo (bordas)
    const borderPixels: number[] = [];
    
    // Coletar pixels das bordas (mais amostras para melhor detecção)
    for (let x = 0; x < width; x++) {
      borderPixels.push(data[(0 * width + x) * 4]); // Topo
      borderPixels.push(data[((height - 1) * width + x) * 4]); // Base
    }
    for (let y = 0; y < height; y++) {
      borderPixels.push(data[(y * width + 0) * 4]); // Esquerda
      borderPixels.push(data[(y * width + (width - 1)) * 4]); // Direita
    }
    
    // Análise mais sofisticada do fundo
    borderPixels.sort((a, b) => a - b);
    const median = borderPixels[Math.floor(borderPixels.length / 2)];
    const bgAverage = borderPixels.reduce((a, b) => a + b, 0) / borderPixels.length;
    
    // Usar mediana para melhor detecção de fundo
    const bgValue = median;
    const bgIsLight = bgValue > 128;
    
    // Aplicar threshold adaptativo com detecção de cor de pele
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const gray = r * 0.299 + g * 0.587 + b * 0.114;
      
      // Detectar se é cor de pele/pé (tons rosados/amarelados)
      const isFootColor = this.isFootColor(r, g, b);
      
      let value: number;
      
      if (isFootColor) {
        // Se detectou cor de pé, preservar como preto
        value = 0;
      } else if (bgIsLight) {
        // Fundo claro, threshold adaptativo
        const adaptiveThreshold = threshold + (bgValue - 128) * 0.3;
        value = gray < adaptiveThreshold ? 0 : 255;
      } else {
        // Fundo escuro, threshold invertido
        const adaptiveThreshold = threshold - (128 - bgValue) * 0.3;
        value = gray > adaptiveThreshold ? 0 : 255;
      }
      
      data[i] = value;     // R
      data[i + 1] = value; // G
      data[i + 2] = value; // B
    }
    
    return imageData;
  }

  /**
   * Remove especificamente artefatos marrons comuns em plantigrafias
   */
  private removeBrownArtifacts(imageData: ImageData): ImageData {
    const data = imageData.data;
    
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      
      // Detectar tons marrons/amarronzados indesejados
      const isBrownArtifact = this.isBrownArtifact(r, g, b);
      
      if (isBrownArtifact) {
        // Converter artefato marrom para cor de fundo (branco)
        data[i] = 255;     // R
        data[i + 1] = 255; // G
        data[i + 2] = 255; // B
      }
    }
    
    return imageData;
  }

  /**
   * Detecta se uma cor é um artefato marrom indesejado
   */
  private isBrownArtifact(r: number, g: number, b: number): boolean {
    // Converter para HSV para melhor detecção de tons marrons
    const hsv = this.rgbToHsv(r, g, b);
    
    // Detectar tons marrons específicos (matiz entre 20-40°, saturação baixa-média)
    const isMarromClaro = hsv.h >= 20 && hsv.h <= 40 && hsv.s >= 0.2 && hsv.s <= 0.8 && hsv.v >= 0.4;
    
    // Detectar tons sépia/amarelados indesejados
    const isSepiaArtifact = hsv.h >= 35 && hsv.h <= 55 && hsv.s >= 0.3 && hsv.s <= 0.7;
    
    // Detectar tons terra/ocre
    const isTerraArtifact = hsv.h >= 25 && hsv.h <= 45 && hsv.s >= 0.4 && hsv.s <= 0.9 && hsv.v >= 0.3 && hsv.v <= 0.7;
    
    return isMarromClaro || isSepiaArtifact || isTerraArtifact;
  }

  /**
   * Detecta se uma cor é típica de pé/pele
   */
  private isFootColor(r: number, g: number, b: number): boolean {
    // Converter para HSV
    const hsv = this.rgbToHsv(r, g, b);
    
    // Detectar tons de pele típicos (rosa claro, bege, etc.)
    const isSkinTone = (
      // Tons rosados
      (hsv.h >= 0 && hsv.h <= 20 && hsv.s >= 0.1 && hsv.s <= 0.6 && hsv.v >= 0.3) ||
      // Tons bege/amarelados
      (hsv.h >= 15 && hsv.h <= 35 && hsv.s >= 0.1 && hsv.s <= 0.5 && hsv.v >= 0.4) ||
      // Tons mais escuros de pele
      (hsv.h >= 10 && hsv.h <= 30 && hsv.s >= 0.2 && hsv.s <= 0.8 && hsv.v >= 0.2 && hsv.v <= 0.6)
    );
    
    return isSkinTone;
  }

  /**
   * Converte RGB para HSV
   */
  private rgbToHsv(r: number, g: number, b: number): { h: number; s: number; v: number } {
    r /= 255;
    g /= 255;
    b /= 255;
    
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const diff = max - min;
    
    let h = 0;
    const s = max === 0 ? 0 : diff / max;
    const v = max;
    
    if (diff !== 0) {
      switch (max) {
        case r:
          h = ((g - b) / diff) % 6;
          break;
        case g:
          h = (b - r) / diff + 2;
          break;
        case b:
          h = (r - g) / diff + 4;
          break;
      }
    }
    
    h = Math.round(h * 60);
    if (h < 0) h += 360;
    
    return { h, s, v };
  }
  
  private removeSmallArtifacts(imageData: ImageData): ImageData {
    const data = imageData.data;
    const width = imageData.width;
    const height = imageData.height;
    const visited = new Uint8Array(width * height);
    const minSize = 100; // Tamanho mínimo de componente em pixels
    
    // Função para flood fill
    const floodFill = (startX: number, startY: number, targetColor: number): number => {
      const stack = [[startX, startY]];
      let count = 0;
      const pixels: [number, number][] = [];
      
      while (stack.length > 0) {
        const [x, y] = stack.pop()!;
        const idx = y * width + x;
        
        if (x < 0 || x >= width || y < 0 || y >= height || visited[idx]) {
          continue;
        }
        
        const pixelIdx = idx * 4;
        if (data[pixelIdx] !== targetColor) {
          continue;
        }
        
        visited[idx] = 1;
        pixels.push([x, y]);
        count++;
        
        // Adicionar vizinhos
        stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
      }
      
      return count;
    };
    
    // Identificar e remover componentes pequenos
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = y * width + x;
        if (!visited[idx]) {
          const pixelIdx = idx * 4;
          const color = data[pixelIdx];
          
          if (color === 0) { // Pixel preto (pé)
            const size = floodFill(x, y, color);
            
            // Se o componente é muito pequeno, remover
            if (size < minSize) {
              // Preencher com branco
              for (let i = 0; i < size; i++) {
                const fillIdx = (y * width + x) * 4;
                data[fillIdx] = 255;
                data[fillIdx + 1] = 255;
                data[fillIdx + 2] = 255;
              }
            }
          }
        }
      }
    }
    
    return imageData;
  }
  
  private invertImageColors(imageData: ImageData): ImageData {
    const data = imageData.data;
    for (let i = 0; i < data.length; i += 4) {
      data[i] = 255 - data[i];         // R
      data[i + 1] = 255 - data[i + 1]; // G
      data[i + 2] = 255 - data[i + 2]; // B
    }
    return imageData;
  }
  
  private detectFootContour(imageData: ImageData): { x: number; y: number }[] {
    const data = imageData.data;
    const width = imageData.width;
    const height = imageData.height;
    const contour: { x: number; y: number }[] = [];
    
    // Detectar pixels de borda (transição de branco para preto)
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const idx = (y * width + x) * 4;
        const pixel = data[idx];
        
        if (pixel === 0) { // Pixel preto (pé)
          // Verificar se algum vizinho é branco (borda)
          const neighbors = [
            data[((y - 1) * width + x) * 4],     // Cima
            data[((y + 1) * width + x) * 4],     // Baixo
            data[(y * width + (x - 1)) * 4],     // Esquerda
            data[(y * width + (x + 1)) * 4],     // Direita
          ];
          
          if (neighbors.some(n => n === 255)) {
            // Normalizar coordenadas (0-1)
            contour.push({
              x: x / width,
              y: y / height,
            });
          }
        }
      }
    }
    
    // Ordenar pontos do contorno para formar um caminho contínuo
    return this.sortContourPoints(contour);
  }
  
  private sortContourPoints(points: { x: number; y: number }[]): { x: number; y: number }[] {
    if (points.length === 0) return [];
    
    // Encontrar ponto mais à esquerda (início)
    let start = 0;
    for (let i = 1; i < points.length; i++) {
      if (points[i].x < points[start].x) {
        start = i;
      }
    }
    
    // Ordenar por ângulo polar em relação ao centroide
    const centroid = {
      x: points.reduce((sum, p) => sum + p.x, 0) / points.length,
      y: points.reduce((sum, p) => sum + p.y, 0) / points.length,
    };
    
    const sorted = [...points].sort((a, b) => {
      const angleA = Math.atan2(a.y - centroid.y, a.x - centroid.x);
      const angleB = Math.atan2(b.y - centroid.y, b.x - centroid.x);
      return angleA - angleB;
    });
    
    return sorted;
  }
  
  private canvasToBlob(): Promise<Blob> {
    return new Promise((resolve, reject) => {
      this.canvas.toBlob((blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Falha ao converter canvas para blob'));
        }
      }, 'image/png');
    });
  }
  
  private clamp(value: number): number {
    return Math.max(0, Math.min(255, value));
  }
}

export const plantigraphyProcessor = new PlantigraphyProcessor();