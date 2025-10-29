interface ZapData {
  patientInfo?: {
    name?: string;
    date?: string;
    id?: string;
  };
  pressurePoints: {
    x: number;
    y: number;
    pressure: number; // Em kPa ou percentual
  }[];
  maxPressure: number;
  minPressure: number;
  footContour?: { x: number; y: number }[];
  metadata?: {
    deviceName?: string;
    softwareVersion?: string;
    measurementTime?: string;
  };
}

export async function parseZapFile(file: File): Promise<ZapData> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const zapData = parseZapContent(content);
        resolve(zapData);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
        reject(new Error(`Erro ao processar arquivo .ZAP: ${errorMessage}`));
      }
    };
    
    reader.onerror = () => {
      reject(new Error('Erro ao ler arquivo .ZAP'));
    };
    
    // Tentar ler como texto primeiro
    reader.readAsText(file);
  });
}

function parseZapContent(content: string): ZapData {
  // O formato .ZAP pode variar entre fabricantes
  // Esta implementação assume um formato comum de dados baropodométricos
  
  const lines = content.trim().split('\n');
  
  // Tentar detectar o formato
  if (content.includes('<?xml')) {
    // Formato XML
    return parseZapXML(content);
  } else if (content.startsWith('{')) {
    // Formato JSON
    try {
      const jsonData = JSON.parse(content);
      return normalizeZapData(jsonData);
    } catch {
      throw new Error('Formato JSON inválido');
    }
  } else {
    // Formato texto tabular ou CSV
    return parseZapTabular(lines);
  }
}

function parseZapXML(content: string): ZapData {
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(content, 'text/xml');
  
  const zapData: ZapData = {
    pressurePoints: [],
    maxPressure: 0,
    minPressure: Infinity,
  };
  
  // Extrair informações do paciente
  const patientNode = xmlDoc.querySelector('patient');
  if (patientNode) {
    zapData.patientInfo = {
      name: patientNode.querySelector('name')?.textContent || undefined,
      date: patientNode.querySelector('date')?.textContent || undefined,
      id: patientNode.querySelector('id')?.textContent || undefined,
    };
  }
  
  // Extrair pontos de pressão
  const pressureNodes = xmlDoc.querySelectorAll('pressurePoint, point');
  pressureNodes.forEach(node => {
    const x = parseFloat(node.getAttribute('x') || node.querySelector('x')?.textContent || '0');
    const y = parseFloat(node.getAttribute('y') || node.querySelector('y')?.textContent || '0');
    const pressure = parseFloat(node.getAttribute('pressure') || node.querySelector('pressure')?.textContent || '0');
    
    if (!isNaN(x) && !isNaN(y) && !isNaN(pressure)) {
      zapData.pressurePoints.push({ x, y, pressure });
      zapData.maxPressure = Math.max(zapData.maxPressure, pressure);
      zapData.minPressure = Math.min(zapData.minPressure, pressure);
    }
  });
  
  // Extrair contorno do pé se disponível
  const contourNodes = xmlDoc.querySelectorAll('contourPoint, boundary');
  if (contourNodes.length > 0) {
    zapData.footContour = [];
    contourNodes.forEach(node => {
      const x = parseFloat(node.getAttribute('x') || node.querySelector('x')?.textContent || '0');
      const y = parseFloat(node.getAttribute('y') || node.querySelector('y')?.textContent || '0');
      if (!isNaN(x) && !isNaN(y)) {
        zapData.footContour!.push({ x, y });
      }
    });
  }
  
  return zapData;
}

function parseZapTabular(lines: string[]): ZapData {
  const zapData: ZapData = {
    pressurePoints: [],
    maxPressure: 0,
    minPressure: Infinity,
  };
  
  // Pular cabeçalhos e linhas vazias
  const dataLines = lines.filter(line => {
    const trimmed = line.trim();
    return trimmed && !trimmed.startsWith('#') && !trimmed.startsWith('//');
  });
  
  // Detectar formato de colunas
  let headerIndex = -1;
  for (let i = 0; i < dataLines.length; i++) {
    if (dataLines[i].toLowerCase().includes('x') && dataLines[i].toLowerCase().includes('y')) {
      headerIndex = i;
      break;
    }
  }
  
  const startIndex = headerIndex >= 0 ? headerIndex + 1 : 0;
  
  // Processar dados
  for (let i = startIndex; i < dataLines.length; i++) {
    const parts = dataLines[i].split(/[\s,;\t]+/);
    if (parts.length >= 3) {
      const x = parseFloat(parts[0]);
      const y = parseFloat(parts[1]);
      const pressure = parseFloat(parts[2]);
      
      if (!isNaN(x) && !isNaN(y) && !isNaN(pressure)) {
        zapData.pressurePoints.push({ x, y, pressure });
        zapData.maxPressure = Math.max(zapData.maxPressure, pressure);
        zapData.minPressure = Math.min(zapData.minPressure, pressure);
      }
    }
  }
  
  return zapData;
}

function normalizeZapData(jsonData: any): ZapData {
  const zapData: ZapData = {
    pressurePoints: [],
    maxPressure: 0,
    minPressure: Infinity,
  };
  
  // Tentar diferentes estruturas JSON possíveis
  if (jsonData.pressurePoints && Array.isArray(jsonData.pressurePoints)) {
    zapData.pressurePoints = jsonData.pressurePoints;
  } else if (jsonData.data && Array.isArray(jsonData.data)) {
    zapData.pressurePoints = jsonData.data.map((point: any) => ({
      x: point.x || point.X || point[0] || 0,
      y: point.y || point.Y || point[1] || 0,
      pressure: point.pressure || point.p || point.value || point[2] || 0,
    }));
  } else if (jsonData.measurements && Array.isArray(jsonData.measurements)) {
    zapData.pressurePoints = jsonData.measurements.map((m: any) => ({
      x: m.x || m.position?.x || 0,
      y: m.y || m.position?.y || 0,
      pressure: m.pressure || m.force || m.value || 0,
    }));
  }
  
  // Calcular min/max
  zapData.pressurePoints.forEach(point => {
    zapData.maxPressure = Math.max(zapData.maxPressure, point.pressure);
    zapData.minPressure = Math.min(zapData.minPressure, point.pressure);
  });
  
  // Extrair outras informações se disponíveis
  if (jsonData.patient || jsonData.patientInfo) {
    zapData.patientInfo = jsonData.patient || jsonData.patientInfo;
  }
  
  if (jsonData.contour || jsonData.footContour || jsonData.boundary) {
    zapData.footContour = jsonData.contour || jsonData.footContour || jsonData.boundary;
  }
  
  if (jsonData.metadata || jsonData.device) {
    zapData.metadata = jsonData.metadata || jsonData.device;
  }
  
  return zapData;
}

export function convertZapToVisualizationData(zapData: ZapData) {
  // Normalizar coordenadas para o sistema de coordenadas da palmilha (0-1)
  const xValues = zapData.pressurePoints.map(p => p.x);
  const yValues = zapData.pressurePoints.map(p => p.y);
  
  const minX = Math.min(...xValues);
  const maxX = Math.max(...xValues);
  const minY = Math.min(...yValues);
  const maxY = Math.max(...yValues);
  
  const width = maxX - minX || 1;
  const height = maxY - minY || 1;
  
  const normalizedPoints = zapData.pressurePoints.map(point => ({
    x: (point.x - minX) / width,
    y: (point.y - minY) / height,
    pressure: point.pressure,
    normalizedPressure: (point.pressure - zapData.minPressure) / (zapData.maxPressure - zapData.minPressure || 1),
  }));
  
  return {
    points: normalizedPoints,
    contour: zapData.footContour?.map(point => ({
      x: (point.x - minX) / width,
      y: (point.y - minY) / height,
    })),
    metadata: {
      ...zapData.metadata,
      patientInfo: zapData.patientInfo,
      maxPressure: zapData.maxPressure,
      minPressure: zapData.minPressure,
    },
  };
}