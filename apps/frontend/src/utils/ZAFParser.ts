/**
 * Parser para arquivos ZAF (Formato de Análise de Baropodometria)
 * Suporta formato binário especificado com magic number 0x5A414620 ("ZAF ")
 */

export interface ZAFHeader {
  magicNumber: number;
  version: string;
  headerSize: number;
  dataSize: number;
  width: number;
  height: number;
  pixelSize: number; // em mm
  timestamp: Date;
  deviceName: string;
  patientId?: string;
  measurementId?: string;
}

export interface ZAFData {
  header: ZAFHeader;
  pressureMatrix: Float32Array;
  heightmapData: Float32Array;
  maxPressure: number;
  minPressure: number;
  averagePressure: number;
  patientInfo?: {
    name?: string;
    date?: string;
    id?: string;
    weight?: number;
    height?: number;
  };
  metadata?: {
    deviceName?: string;
    softwareVersion?: string;
    measurementTime?: string;
    calibrationDate?: string;
    units?: string;
  };
}

export class ZAFParser {
  private static readonly MAGIC_NUMBER = 0x5A414620; // "ZAF " em hex
  private static readonly SUPPORTED_VERSIONS = ['1.0', '1.1', '1.2'];

  /**
   * Valida se o arquivo é um ZAF válido
   */
  public static async isValidZAF(file: File | ArrayBuffer): Promise<boolean> {
    try {
      const buffer = file instanceof File ? await file.arrayBuffer() : file;
      const view = new DataView(buffer);
      
      // Verificar magic number
      const magicNumber = view.getUint32(0, false);
      return magicNumber === this.MAGIC_NUMBER;
    } catch {
      return false;
    }
  }

  /**
   * Faz o parse de um arquivo ZAF
   */
  public static async parse(file: File | ArrayBuffer): Promise<ZAFData> {
    const buffer = file instanceof File ? await file.arrayBuffer() : file;
    const view = new DataView(buffer);

    // Verificar magic number
    const magicNumber = view.getUint32(0, false); // Big endian
    if (magicNumber !== this.MAGIC_NUMBER) {
      throw new Error('Arquivo não é um formato ZAF válido');
    }

    // Ler header
    const header = this.parseHeader(view);
    
    // Validar versão
    if (!this.SUPPORTED_VERSIONS.includes(header.version)) {
      throw new Error(`Versão ZAF não suportada: ${header.version}. Versões suportadas: ${this.SUPPORTED_VERSIONS.join(', ')}`);
    }

    // Ler dados de pressão
    const pressureMatrix = this.parsePressureData(view, header);
    
    // Gerar heightmap baseado na pressão
    const heightmapData = this.generateHeightmap(pressureMatrix, header);
    
    // Calcular estatísticas
    const stats = this.calculateStatistics(pressureMatrix);

    // Ler metadados adicionais se disponíveis
    const { patientInfo, metadata } = this.parseMetadata(view, header);

    return {
      header,
      pressureMatrix,
      heightmapData,
      maxPressure: stats.max,
      minPressure: stats.min,
      averagePressure: stats.average,
      patientInfo,
      metadata
    };
  }

  /**
   * Converte dados ZAF em heightmap para aplicação 3D
   */
  public static toHeightmap(zafData: ZAFData, scale: number = 10): Float32Array {
    const { width, height } = zafData.header;
    const heightmap = new Float32Array(width * height);
    const range = zafData.maxPressure - zafData.minPressure;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const index = y * width + x;
        const pressure = zafData.pressureMatrix[index];
        const normalized = (pressure - zafData.minPressure) / range;
        heightmap[index] = normalized * scale;
      }
    }

    return heightmap;
  }

  /**
   * Converte dados ZAF em mapa de cores para visualização
   */
  public static toColorMap(zafData: ZAFData): Uint8ClampedArray {
    const { width, height } = zafData.header;
    const colorMap = new Uint8ClampedArray(width * height * 4);
    const range = zafData.maxPressure - zafData.minPressure;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const dataIndex = y * width + x;
        const pressure = zafData.pressureMatrix[dataIndex];
        const normalized = (pressure - zafData.minPressure) / range;
        const colorIndex = (y * width + x) * 4;

        // Mapa de cores: azul (baixa) -> verde -> amarelo -> vermelho (alta)
        const color = this.pressureToColor(normalized);
        colorMap[colorIndex] = color.r;
        colorMap[colorIndex + 1] = color.g;
        colorMap[colorIndex + 2] = color.b;
        colorMap[colorIndex + 3] = 255;
      }
    }

    return colorMap;
  }

  /**
   * Parse do header do arquivo ZAF
   */
  private static parseHeader(view: DataView): ZAFHeader {
    let offset = 4; // Pular magic number (já verificado)

    // Versão (4 bytes, string)
    const versionBytes = new Uint8Array(view.buffer, offset, 4);
    const version = new TextDecoder().decode(versionBytes).replace(/\0/g, '');
    offset += 4;

    // Tamanho do header
    const headerSize = view.getUint32(offset, true);
    offset += 4;

    // Tamanho dos dados
    const dataSize = view.getUint32(offset, true);
    offset += 4;

    // Dimensões da matriz
    const width = view.getUint16(offset, true);
    offset += 2;
    
    const height = view.getUint16(offset, true);
    offset += 2;

    // Tamanho do pixel em mm
    const pixelSize = view.getFloat32(offset, true);
    offset += 4;

    // Timestamp (8 bytes, Unix timestamp em ms)
    const timestampMs = Number(view.getBigUint64(offset, true));
    const timestamp = new Date(timestampMs);
    offset += 8;

    // Nome do dispositivo (32 bytes, string)
    const deviceNameBytes = new Uint8Array(view.buffer, offset, 32);
    const deviceName = new TextDecoder().decode(deviceNameBytes).replace(/\0/g, '');
    offset += 32;

    // IDs opcionais (se a versão suportar)
    let patientId: string | undefined;
    let measurementId: string | undefined;

    if (version >= '1.1' && headerSize > offset) {
      // ID do paciente (16 bytes)
      const patientIdBytes = new Uint8Array(view.buffer, offset, 16);
      patientId = new TextDecoder().decode(patientIdBytes).replace(/\0/g, '') || undefined;
      offset += 16;

      // ID da medição (16 bytes)
      const measurementIdBytes = new Uint8Array(view.buffer, offset, 16);
      measurementId = new TextDecoder().decode(measurementIdBytes).replace(/\0/g, '') || undefined;
      offset += 16;
    }

    return {
      magicNumber: this.MAGIC_NUMBER,
      version,
      headerSize,
      dataSize,
      width,
      height,
      pixelSize,
      timestamp,
      deviceName,
      patientId,
      measurementId
    };
  }

  /**
   * Parse dos dados de pressão da matriz
   */
  private static parsePressureData(view: DataView, header: ZAFHeader): Float32Array {
    const startOffset = header.headerSize;
    const matrixSize = header.width * header.height;
    const pressureMatrix = new Float32Array(matrixSize);

    for (let i = 0; i < matrixSize; i++) {
      const offset = startOffset + (i * 4); // 4 bytes por float32
      pressureMatrix[i] = view.getFloat32(offset, true);
    }

    return pressureMatrix;
  }

  /**
   * Gera heightmap 3D baseado nos dados de pressão
   */
  private static generateHeightmap(pressureMatrix: Float32Array, header: ZAFHeader): Float32Array {
    const heightmapData = new Float32Array(pressureMatrix.length);
    
    // Encontrar pressão máxima para normalização
    const maxPressure = Math.max(...pressureMatrix);
    
    // Converter pressão em altura (mm)
    // Usar uma escala não-linear para melhor visualização
    const maxHeight = 15; // Altura máxima em mm
    
    for (let i = 0; i < pressureMatrix.length; i++) {
      const normalizedPressure = pressureMatrix[i] / maxPressure;
      
      // Aplicar curva exponencial para destacar áreas de alta pressão
      const heightValue = Math.pow(normalizedPressure, 0.7) * maxHeight;
      heightmapData[i] = heightValue;
    }

    return heightmapData;
  }

  /**
   * Parse de metadados adicionais se disponíveis
   */
  private static parseMetadata(view: DataView, header: ZAFHeader): {
    patientInfo?: ZAFData['patientInfo'];
    metadata?: ZAFData['metadata'];
  } {
    const metadataOffset = header.headerSize + (header.width * header.height * 4);
    
    // Verificar se há dados de metadata
    if (view.byteLength <= metadataOffset) {
      return {
        metadata: {
          deviceName: header.deviceName,
          measurementTime: header.timestamp.toISOString(),
          units: 'kPa'
        }
      };
    }

    try {
      // Tentar ler metadata como JSON
      const metadataBytes = new Uint8Array(view.buffer, metadataOffset);
      const metadataText = new TextDecoder().decode(metadataBytes).replace(/\0/g, '');
      
      if (metadataText.trim().startsWith('{')) {
        const parsedMetadata = JSON.parse(metadataText);
        
        return {
          patientInfo: parsedMetadata.patient || parsedMetadata.patientInfo,
          metadata: {
            deviceName: header.deviceName,
            softwareVersion: parsedMetadata.softwareVersion,
            measurementTime: header.timestamp.toISOString(),
            calibrationDate: parsedMetadata.calibrationDate,
            units: parsedMetadata.units || 'kPa',
            ...parsedMetadata.metadata
          }
        };
      }
    } catch (error) {
      console.warn('Falha ao parsear metadata adicional:', error);
    }

    return {
      metadata: {
        deviceName: header.deviceName,
        measurementTime: header.timestamp.toISOString(),
        units: 'kPa'
      }
    };
  }

  /**
   * Calcula estatísticas da matriz de pressão
   */
  private static calculateStatistics(matrix: Float32Array): {
    min: number;
    max: number;
    average: number;
  } {
    let min = Infinity;
    let max = -Infinity;
    let sum = 0;
    let count = 0;

    for (const value of matrix) {
      if (value > 0) { // Ignorar valores zero
        min = Math.min(min, value);
        max = Math.max(max, value);
        sum += value;
        count++;
      }
    }

    return {
      min: min === Infinity ? 0 : min,
      max: max === -Infinity ? 0 : max,
      average: count > 0 ? sum / count : 0
    };
  }

  /**
   * Converte pressão normalizada em cor
   */
  private static pressureToColor(normalized: number): { r: number; g: number; b: number } {
    // Mapa de cores para pressão
    if (normalized < 0.25) {
      // Azul para verde
      const t = normalized / 0.25;
      return {
        r: 0,
        g: Math.round(t * 255),
        b: Math.round((1 - t) * 255)
      };
    } else if (normalized < 0.5) {
      // Verde para amarelo
      const t = (normalized - 0.25) / 0.25;
      return {
        r: Math.round(t * 255),
        g: 255,
        b: 0
      };
    } else if (normalized < 0.75) {
      // Amarelo para laranja
      const t = (normalized - 0.5) / 0.25;
      return {
        r: 255,
        g: Math.round((1 - t * 0.5) * 255),
        b: 0
      };
    } else {
      // Laranja para vermelho
      const t = (normalized - 0.75) / 0.25;
      return {
        r: 255,
        g: Math.round((0.5 - t * 0.5) * 255),
        b: 0
      };
    }
  }

  /**
   * Lê string do buffer
   */
  private static readString(view: DataView, offset: number, length: number): string {
    const bytes = new Uint8Array(view.buffer, offset, length);
    return new TextDecoder().decode(bytes);
  }

  /**
   * Converte dados ZAF para formato de visualização 3D
   */
  public static convertToVisualizationData(zafData: ZAFData) {
    const { header, pressureMatrix, heightmapData } = zafData;
    
    // Converter matriz 2D em pontos 3D
    const points: Array<{
      x: number;
      y: number;
      z: number;
      pressure: number;
      normalizedPressure: number;
    }> = [];

    const maxPressure = Math.max(...pressureMatrix);
    const minPressure = Math.min(...pressureMatrix.filter(p => p > 0));

    for (let row = 0; row < header.height; row++) {
      for (let col = 0; col < header.width; col++) {
        const index = row * header.width + col;
        const pressure = pressureMatrix[index];
        
        // Pular pontos sem pressão
        if (pressure <= 0) continue;

        points.push({
          x: (col / header.width) - 0.5, // Centralizar (-0.5 a 0.5)
          y: (row / header.height) - 0.5,
          z: heightmapData[index],
          pressure,
          normalizedPressure: (pressure - minPressure) / (maxPressure - minPressure)
        });
      }
    }

    // Gerar contorno do pé baseado em pixels com pressão > 0
    const footContour: Array<{ x: number; y: number }> = [];
    
    for (let row = 0; row < header.height; row++) {
      for (let col = 0; col < header.width; col++) {
        const index = row * header.width + col;
        
        if (pressureMatrix[index] > 0) {
          // Verificar se é um pixel de borda
          const isBorder = this.isBorderPixel(col, row, header.width, header.height, pressureMatrix);
          
          if (isBorder) {
            footContour.push({
              x: (col / header.width) - 0.5,
              y: (row / header.height) - 0.5
            });
          }
        }
      }
    }

    return {
      points,
      footContour,
      heightmapMatrix: {
        data: heightmapData,
        width: header.width,
        height: header.height,
        pixelSize: header.pixelSize
      },
      pressureMatrix: {
        data: pressureMatrix,
        width: header.width,
        height: header.height,
        maxPressure,
        minPressure
      },
      metadata: {
        ...zafData.metadata,
        patientInfo: zafData.patientInfo,
        header: {
          version: header.version,
          deviceName: header.deviceName,
          timestamp: header.timestamp,
          dimensions: {
            width: header.width,
            height: header.height,
            pixelSize: header.pixelSize
          }
        }
      }
    };
  }

  /**
   * Verifica se um pixel é de borda (contorno)
   */
  private static isBorderPixel(
    x: number, 
    y: number, 
    width: number, 
    height: number, 
    matrix: Float32Array
  ): boolean {
    const directions = [
      [-1, -1], [-1, 0], [-1, 1],
      [0, -1],           [0, 1],
      [1, -1],  [1, 0],  [1, 1]
    ];

    for (const [dx, dy] of directions) {
      const nx = x + dx;
      const ny = y + dy;
      
      // Se vizinho está fora dos limites ou tem pressão 0, é borda
      if (nx < 0 || nx >= width || ny < 0 || ny >= height) {
        return true;
      }
      
      const neighborIndex = ny * width + nx;
      if (matrix[neighborIndex] <= 0) {
        return true;
      }
    }

    return false;
  }

  /**
   * Cria um arquivo ZAF de exemplo para testes
   */
  public static createSampleZAF(): ArrayBuffer {
    const width = 64;
    const height = 96;
    const pixelSize = 2.5; // mm
    
    // Criar header
    const headerSize = 128;
    const dataSize = width * height * 4;
    const totalSize = headerSize + dataSize;
    
    const buffer = new ArrayBuffer(totalSize);
    const view = new DataView(buffer);
    
    let offset = 0;
    
    // Magic number
    view.setUint32(offset, this.MAGIC_NUMBER, false);
    offset += 4;
    
    // Versão
    const versionBytes = new TextEncoder().encode('1.2\0');
    new Uint8Array(buffer, offset, 4).set(versionBytes);
    offset += 4;
    
    // Tamanhos
    view.setUint32(offset, headerSize, true);
    offset += 4;
    view.setUint32(offset, dataSize, true);
    offset += 4;
    
    // Dimensões
    view.setUint16(offset, width, true);
    offset += 2;
    view.setUint16(offset, height, true);
    offset += 2;
    
    // Pixel size
    view.setFloat32(offset, pixelSize, true);
    offset += 4;
    
    // Timestamp
    view.setBigUint64(offset, BigInt(Date.now()), true);
    offset += 8;
    
    // Device name
    const deviceNameBytes = new TextEncoder().encode('OrthoCAD ZAF Generator\0');
    new Uint8Array(buffer, offset, 32).set(deviceNameBytes);
    offset += 32;
    
    // Pular para dados (completar header com zeros)
    offset = headerSize;
    
    // Gerar dados de pressão de exemplo (formato de pé)
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        let pressure = 0;
        
        // Simular formato de pé
        const centerX = width / 2;
        const normalizedY = y / height;
        
        // Calcanhar (parte inferior)
        if (normalizedY > 0.7) {
          const distFromCenter = Math.abs(x - centerX) / (width * 0.3);
          if (distFromCenter < 1) {
            pressure = (1 - distFromCenter) * 80 + Math.random() * 20;
          }
        }
        
        // Médio-pé (parte central)
        else if (normalizedY > 0.3 && normalizedY <= 0.7) {
          const distFromCenter = Math.abs(x - centerX) / (width * 0.2);
          if (distFromCenter < 1) {
            pressure = (1 - distFromCenter) * 40 + Math.random() * 15;
          }
        }
        
        // Antepé (parte superior)
        else if (normalizedY <= 0.3) {
          const distFromCenter = Math.abs(x - centerX) / (width * 0.35);
          if (distFromCenter < 1) {
            pressure = (1 - distFromCenter) * 100 + Math.random() * 30;
          }
        }
        
        view.setFloat32(offset, pressure, true);
        offset += 4;
      }
    }
    
    return buffer;
  }
}