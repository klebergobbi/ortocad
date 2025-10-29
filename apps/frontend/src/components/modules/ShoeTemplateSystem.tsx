import React, { useState, useCallback, useMemo } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Button,
  Slider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Switch,
  FormControlLabel
} from '@mui/material';
import {
  Straighten as SizeIcon,
  Palette as StyleIcon,
  Transform as ModifyIcon,
  Download as ExportIcon,
  Visibility as PreviewIcon,
  AutoFixHigh as AutoFitIcon
} from '@mui/icons-material';
import * as THREE from 'three';

// Shoe template definitions with realistic specifications
const shoeTemplates = [
  {
    id: 'dress_oxford',
    name: 'Oxford Clássico',
    category: 'formal',
    description: 'Sapato social masculino tradicional com cadarço fechado',
    image: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjEyMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjAgODBjMC0yMCAyMC00MCA2MC00MHM2MCAyMCA2MCA0MHYyMGgtMTIweiIgZmlsbD0iIzMzMzMzMyIvPjx0ZXh0IHg9IjEwMCIgeT0iNjAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IndoaXRlIiBmb250LXNpemU9IjEyIj5PeGZvcmQ8L3RleHQ+PC9zdmc+',
    sizes: { eu: [39, 40, 41, 42, 43, 44, 45], us: [7, 8, 9, 10, 11, 12, 13], uk: [6, 7, 8, 9, 10, 11, 12] },
    specifications: {
      lastLength: { 39: 250, 40: 255, 41: 260, 42: 265, 43: 270, 44: 275, 45: 280 },
      lastWidth: { 39: 90, 40: 92, 41: 94, 42: 96, 43: 98, 44: 100, 45: 102 },
      heelHeight: 25,
      toeBox: 'pointed',
      arch: 'high',
      materials: ['leather', 'suede'],
      construction: 'goodyear_welt'
    },
    adjustableParams: {
      heelHeight: { min: 20, max: 35, default: 25 },
      toeBoxWidth: { min: 0.8, max: 1.2, default: 1.0 },
      archSupport: { min: 0.7, max: 1.3, default: 1.0 },
      lastWidth: { min: 0.9, max: 1.1, default: 1.0 }
    }
  },
  {
    id: 'sneaker_running',
    name: 'Tênis Running',
    category: 'athletic',
    description: 'Tênis esportivo para corrida com amortecimento avançado',
    image: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjEyMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjAgODBjMC0yNSAyNS00NSA3MC00NXM3MCAyMCA3MCA0NXYyNWgtMTQweiIgZmlsbD0iIzAwN2ZmZiIvPjx0ZXh0IHg9IjEwMCIgeT0iNjAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IndoaXRlIiBmb250LXNpemU9IjEwIj5SdW5uaW5nPC90ZXh0Pjwvc3ZnPg==',
    sizes: { eu: [37, 38, 39, 40, 41, 42, 43, 44, 45, 46], us: [5, 6, 7, 8, 9, 10, 11, 12, 13, 14], uk: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13] },
    specifications: {
      lastLength: { 37: 240, 38: 245, 39: 250, 40: 255, 41: 260, 42: 265, 43: 270, 44: 275, 45: 280, 46: 285 },
      lastWidth: { 37: 88, 38: 90, 39: 92, 40: 94, 41: 96, 42: 98, 43: 100, 44: 102, 45: 104, 46: 106 },
      heelHeight: 32,
      toeBox: 'rounded',
      arch: 'medium',
      materials: ['mesh', 'synthetic', 'eva'],
      construction: 'cement'
    },
    adjustableParams: {
      heelHeight: { min: 25, max: 40, default: 32 },
      toeBoxWidth: { min: 0.9, max: 1.3, default: 1.1 },
      archSupport: { min: 0.8, max: 1.4, default: 1.0 },
      cushioning: { min: 0.7, max: 1.5, default: 1.0 }
    }
  },
  {
    id: 'boot_work',
    name: 'Bota de Trabalho',
    category: 'work',
    description: 'Bota resistente com biqueira de aço e solado antiderrapante',
    image: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjEyMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjAgMTEwYzAtMzUgMjUtNjAgNzAtNjBzNzAgMjUgNzAgNjB2MTBoLTE0MHoiIGZpbGw9IiM2NjQyMjgiLz48dGV4dCB4PSIxMDAiIHk9IjcwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSJ3aGl0ZSIgZm9udC1zaXplPSIxMCI+V29yazwvdGV4dD48L3N2Zz4=',
    sizes: { eu: [39, 40, 41, 42, 43, 44, 45, 46], us: [7, 8, 9, 10, 11, 12, 13, 14], uk: [6, 7, 8, 9, 10, 11, 12, 13] },
    specifications: {
      lastLength: { 39: 255, 40: 260, 41: 265, 42: 270, 43: 275, 44: 280, 45: 285, 46: 290 },
      lastWidth: { 39: 95, 40: 97, 41: 99, 42: 101, 43: 103, 44: 105, 45: 107, 46: 109 },
      heelHeight: 30,
      toeBox: 'steel_cap',
      arch: 'high',
      materials: ['full_grain_leather', 'rubber'],
      construction: 'direct_injection'
    },
    adjustableParams: {
      heelHeight: { min: 25, max: 40, default: 30 },
      toeBoxWidth: { min: 1.0, max: 1.4, default: 1.2 },
      archSupport: { min: 1.0, max: 1.6, default: 1.3 },
      ankleSupport: { min: 0.8, max: 1.5, default: 1.2 }
    }
  },
  {
    id: 'heel_pump',
    name: 'Scarpin Feminino',
    category: 'formal',
    description: 'Sapato feminino elegante com salto alto',
    image: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjEyMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMzAgNzBjMC0yMCAyMC0zMCA1MC0zMHM1MCA1IDUwIDMwdjEwaC03MHYyMGgtMzB6IiBmaWxsPSIjZmY2YzliIi8+PHRleHQgeD0iMTAwIiB5PSI1NSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0id2hpdGUiIGZvbnQtc2l6ZT0iMTAiPlB1bXA8L3RleHQ+PC9zdmc+',
    sizes: { eu: [35, 36, 37, 38, 39, 40, 41, 42], us: [5, 6, 7, 8, 9, 10, 11, 12], uk: [2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 8.5, 9.5] },
    specifications: {
      lastLength: { 35: 225, 36: 230, 37: 235, 38: 240, 39: 245, 40: 250, 41: 255, 42: 260 },
      lastWidth: { 35: 82, 36: 84, 37: 86, 38: 88, 39: 90, 40: 92, 41: 94, 42: 96 },
      heelHeight: 85,
      toeBox: 'pointed',
      arch: 'high',
      materials: ['patent_leather', 'suede', 'satin'],
      construction: 'blake_stitch'
    },
    adjustableParams: {
      heelHeight: { min: 50, max: 120, default: 85 },
      toeBoxWidth: { min: 0.7, max: 1.0, default: 0.8 },
      archSupport: { min: 1.2, max: 2.0, default: 1.5 },
      platform: { min: 0, max: 30, default: 10 }
    }
  },
  {
    id: 'sandal_comfort',
    name: 'Sandália Conforto',
    category: 'casual',
    description: 'Sandália anatômica com palmilha moldada ao pé',
    image: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjEyMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjUgODBjMC0xNSAxNS0yNSA2NS0yNXM2NSAxMCA2NSAyNXYxNWgtMTMweiIgZmlsbD0iIzhhNWEzYyIvPjx0ZXh0IHg9IjEwMCIgeT0iNjUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IndoaXRlIiBmb250LXNpemU9IjEwIj5TYW5kYWw8L3RleHQ+PC9zdmc+',
    sizes: { eu: [35, 36, 37, 38, 39, 40, 41, 42, 43, 44], us: [5, 6, 7, 8, 9, 10, 11, 12, 13, 14], uk: [2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 8.5, 9.5, 10.5, 11.5] },
    specifications: {
      lastLength: { 35: 220, 36: 225, 37: 230, 38: 235, 39: 240, 40: 245, 41: 250, 42: 255, 43: 260, 44: 265 },
      lastWidth: { 35: 85, 36: 87, 37: 89, 38: 91, 39: 93, 40: 95, 41: 97, 42: 99, 43: 101, 44: 103 },
      heelHeight: 20,
      toeBox: 'open',
      arch: 'contoured',
      materials: ['cork', 'eva', 'leather_straps'],
      construction: 'molded'
    },
    adjustableParams: {
      heelHeight: { min: 15, max: 35, default: 20 },
      archSupport: { min: 0.8, max: 1.8, default: 1.3 },
      footbedContouring: { min: 0.5, max: 1.5, default: 1.0 },
      strapWidth: { min: 0.8, max: 1.3, default: 1.0 }
    }
  },
  {
    id: 'ballet_flat',
    name: 'Sapatilha Bailarina',
    category: 'casual',
    description: 'Sapatilha feminina baixa e flexível',
    image: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjEyMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjUgODVjMC0xOCAyMC0zMCA2NS0zMHM2NSAxMiA2NSAzMHYxMGgtMTMweiIgZmlsbD0iI2ZmYzEwNyIvPjx0ZXh0IHg9IjEwMCIgeT0iNzAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9ImJsYWNrIiBmb250LXNpemU9IjEwIj5CYWxsZXQ8L3RleHQ+PC9zdmc+',
    sizes: { eu: [35, 36, 37, 38, 39, 40, 41, 42], us: [5, 6, 7, 8, 9, 10, 11, 12], uk: [2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 8.5, 9.5] },
    specifications: {
      lastLength: { 35: 220, 36: 225, 37: 230, 38: 235, 39: 240, 40: 245, 41: 250, 42: 255 },
      lastWidth: { 35: 80, 36: 82, 37: 84, 38: 86, 39: 88, 40: 90, 41: 92, 42: 94 },
      heelHeight: 8,
      toeBox: 'rounded',
      arch: 'low',
      materials: ['soft_leather', 'fabric', 'elastic'],
      construction: 'slip_lasted'
    },
    adjustableParams: {
      heelHeight: { min: 5, max: 15, default: 8 },
      toeBoxWidth: { min: 0.9, max: 1.2, default: 1.0 },
      flexibility: { min: 0.8, max: 1.4, default: 1.2 },
      padding: { min: 0.5, max: 1.2, default: 0.8 }
    }
  }
];

// Size conversion utilities
const sizeConversions = {
  euToUs: (euSize: number): number => {
    const conversion = { 35: 5, 36: 6, 37: 7, 38: 8, 39: 9, 40: 10, 41: 11, 42: 12, 43: 13, 44: 14, 45: 15, 46: 16 };
    return conversion[euSize as keyof typeof conversion] || euSize - 30;
  },
  euToUk: (euSize: number): number => {
    const conversion = { 35: 2.5, 36: 3.5, 37: 4.5, 38: 5.5, 39: 6.5, 40: 7.5, 41: 8.5, 42: 9.5, 43: 10.5, 44: 11.5, 45: 12.5, 46: 13.5 };
    return conversion[euSize as keyof typeof conversion] || euSize - 32.5;
  },
  usToEu: (usSize: number): number => {
    const conversion = { 5: 35, 6: 36, 7: 37, 8: 38, 9: 39, 10: 40, 11: 41, 12: 42, 13: 43, 14: 44, 15: 45, 16: 46 };
    return conversion[usSize as keyof typeof conversion] || usSize + 30;
  },
  ukToEu: (ukSize: number): number => {
    const conversion = { 2.5: 35, 3.5: 36, 4.5: 37, 5.5: 38, 6.5: 39, 7.5: 40, 8.5: 41, 9.5: 42, 10.5: 43, 11.5: 44, 12.5: 45, 13.5: 46 };
    return conversion[ukSize as keyof typeof conversion] || ukSize + 32.5;
  }
};

// Generate 3D last geometry
const generateLastGeometry = (template: any, selectedSize: number, adjustments: any): THREE.BufferGeometry => {
  const specs = template.specifications;
  const length = specs.lastLength[selectedSize] * adjustments.lastWidth;
  const width = specs.lastWidth[selectedSize] * adjustments.lastWidth;
  const heelHeight = specs.heelHeight * adjustments.heelHeight;
  
  // Create anatomical shoe last shape
  const shape = new THREE.Shape();
  
  // Footprint outline based on template category
  if (template.category === 'formal') {
    // Pointed toe for formal shoes
    shape.moveTo(0, -length/2);
    shape.bezierCurveTo(-width/3, -length/2 + 15, -width/2, -length/4, -width/2.5, -length/8);
    shape.bezierCurveTo(-width/2.2, length/12, -width/2.8, length/3, -width/2.5, length/2.5);
    shape.bezierCurveTo(-width/1.8, length/1.7, -width/4, length/1.6, 0, length/1.55);
    shape.bezierCurveTo(width/4, length/1.6, width/1.8, length/1.7, width/2.5, length/2.5);
    shape.bezierCurveTo(width/2.8, length/3, width/2.2, length/12, width/2.5, -length/8);
    shape.bezierCurveTo(width/2, -length/4, width/3, -length/2 + 15, 0, -length/2);
  } else if (template.category === 'athletic') {
    // Rounded toe for athletic shoes
    shape.moveTo(0, -length/2);
    shape.bezierCurveTo(-width/2.8, -length/2 + 10, -width/2, -length/3, -width/2, 0);
    shape.bezierCurveTo(-width/2, length/4, -width/2.5, length/2, -width/3, length/1.8);
    shape.bezierCurveTo(-width/4, length/1.7, width/4, length/1.7, width/3, length/1.8);
    shape.bezierCurveTo(width/2.5, length/2, width/2, length/4, width/2, 0);
    shape.bezierCurveTo(width/2, -length/3, width/2.8, -length/2 + 10, 0, -length/2);
  } else {
    // Standard rounded shape for casual/others
    shape.moveTo(0, -length/2);
    shape.bezierCurveTo(-width/3, -length/2 + 12, -width/2.2, -length/4, -width/2.2, 0);
    shape.bezierCurveTo(-width/2.2, length/4, -width/2.5, length/2.2, -width/3.5, length/1.8);
    shape.bezierCurveTo(-width/5, length/1.6, width/5, length/1.6, width/3.5, length/1.8);
    shape.bezierCurveTo(width/2.5, length/2.2, width/2.2, length/4, width/2.2, 0);
    shape.bezierCurveTo(width/2.2, -length/4, width/3, -length/2 + 12, 0, -length/2);
  }

  // Extrude settings based on shoe type
  const extrudeHeight = template.category === 'work' ? heelHeight * 2.5 : heelHeight * 1.8;
  const extrudeSettings = {
    steps: 8,
    depth: extrudeHeight,
    bevelEnabled: true,
    bevelThickness: 3,
    bevelSize: 2,
    bevelSegments: 8
  };

  const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  
  // Apply arch adjustments
  const positions = geometry.attributes.position.array as Float32Array;
  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i];
    const y = positions[i + 1];
    let z = positions[i + 2];
    
    const normalizedY = y / (length / 2);
    const normalizedX = x / (width / 2);
    
    // Apply arch support modifications
    if (z > extrudeHeight * 0.3 && normalizedY > -0.4 && normalizedY < 0.3) {
      const archFactor = Math.sin((normalizedY + 0.4) / 0.7 * Math.PI);
      const lateralFactor = Math.max(0, 1 - Math.abs(normalizedX) / 0.8);
      z += (adjustments.archSupport - 1.0) * 15 * archFactor * lateralFactor;
    }
    
    positions[i + 2] = z;
  }
  
  geometry.computeVertexNormals();
  return geometry;
};

interface ShoeTemplateSystemProps {
  onTemplateSelect?: (template: any, size: number, adjustments: any) => void;
}

const ShoeTemplateSystem: React.FC<ShoeTemplateSystemProps> = ({ onTemplateSelect }) => {
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [selectedSize, setSelectedSize] = useState<number>(40);
  const [sizeSystem, setSizeSystem] = useState<'eu' | 'us' | 'uk'>('eu');
  const [adjustments, setAdjustments] = useState<any>({});
  const [selectedTab, setSelectedTab] = useState(0);
  const [previewGeometry, setPreviewGeometry] = useState<THREE.BufferGeometry | null>(null);
  const [showSizeChart, setShowSizeChart] = useState(false);
  const [autoFitEnabled, setAutoFitEnabled] = useState(false);

  // Initialize adjustments when template changes
  const handleTemplateSelect = useCallback((template: any) => {
    setSelectedTemplate(template);
    const defaultAdjustments = Object.keys(template.adjustableParams).reduce((acc: any, param) => {
      acc[param] = template.adjustableParams[param].default;
      return acc;
    }, {});
    setAdjustments(defaultAdjustments);
  }, []);

  // Generate preview geometry when template, size, or adjustments change
  const geometryAndStats = useMemo(() => {
    if (!selectedTemplate) return { geometry: null, stats: null };
    
    const geometry = generateLastGeometry(selectedTemplate, selectedSize, adjustments);
    const specs = selectedTemplate.specifications;
    
    const stats = {
      length: specs.lastLength[selectedSize] * adjustments.lastWidth,
      width: specs.lastWidth[selectedSize] * adjustments.lastWidth,
      heelHeight: specs.heelHeight * (adjustments.heelHeight || 1),
      volume: (specs.lastLength[selectedSize] * specs.lastWidth[selectedSize] * specs.heelHeight) / 1000,
      material: specs.materials[0],
      construction: specs.construction
    };
    
    return { geometry, stats };
  }, [selectedTemplate, selectedSize, adjustments]);

  // Handle adjustment changes
  const handleAdjustmentChange = (param: string, value: number) => {
    setAdjustments((prev: any) => ({ ...prev, [param]: value }));
  };

  // Auto-fit based on foot measurements (mock implementation)
  const handleAutoFit = () => {
    if (!selectedTemplate) return;
    
    // Mock foot measurements - in real app would come from 3D scan
    const footMeasurements = {
      length: 245, // mm
      width: 92,   // mm
      archHeight: 18, // mm
      instepHeight: 45 // mm
    };
    
    // Calculate optimal adjustments
    const optimalSize = selectedTemplate.sizes.eu.find((size: number) => 
      Math.abs(selectedTemplate.specifications.lastLength[size] - footMeasurements.length) < 10
    ) || selectedSize;
    
    const optimalAdjustments = { ...adjustments };
    if (selectedTemplate.adjustableParams.lastWidth) {
      optimalAdjustments.lastWidth = footMeasurements.width / selectedTemplate.specifications.lastWidth[optimalSize];
    }
    if (selectedTemplate.adjustableParams.archSupport) {
      optimalAdjustments.archSupport = Math.max(0.8, Math.min(1.6, footMeasurements.archHeight / 15));
    }
    
    setSelectedSize(optimalSize);
    setAdjustments(optimalAdjustments);
  };

  const handleExportLast = () => {
    if (onTemplateSelect && selectedTemplate && geometryAndStats.geometry) {
      onTemplateSelect(selectedTemplate, selectedSize, adjustments);
    }
  };

  const convertSize = (size: number, fromSystem: string, toSystem: string): number => {
    if (fromSystem === toSystem) return size;
    
    let euSize = size;
    if (fromSystem === 'us') euSize = sizeConversions.usToEu(size);
    else if (fromSystem === 'uk') euSize = sizeConversions.ukToEu(size);
    
    if (toSystem === 'us') return sizeConversions.euToUs(euSize);
    else if (toSystem === 'uk') return sizeConversions.euToUk(euSize);
    return euSize;
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Typography variant="h5" gutterBottom>
          Sistema de Templates de Calçados
        </Typography>
        <Typography variant="body2" color="text.secondary">
          6+ tipos de calçados com conversão automática de tamanhos e ajustes paramétricos
        </Typography>
      </Paper>

      <Box sx={{ display: 'flex', flex: 1, gap: 2 }}>
        {/* Left Panel - Template Selection */}
        <Paper sx={{ width: 400, p: 2, overflow: 'auto' }}>
          <Typography variant="h6" gutterBottom>
            Selecione um Template
          </Typography>
          
          <Grid container spacing={2}>
            {shoeTemplates.map((template) => (
              <Grid item xs={12} key={template.id}>
                <Card 
                  sx={{ 
                    cursor: 'pointer',
                    border: selectedTemplate?.id === template.id ? 2 : 1,
                    borderColor: selectedTemplate?.id === template.id ? 'primary.main' : 'grey.300'
                  }}
                  onClick={() => handleTemplateSelect(template)}
                >
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Box 
                        sx={{ 
                          width: 60, 
                          height: 40, 
                          backgroundImage: `url(${template.image})`,
                          backgroundSize: 'contain',
                          backgroundRepeat: 'no-repeat',
                          backgroundPosition: 'center',
                          backgroundColor: '#f5f5f5',
                          borderRadius: 1
                        }} 
                      />
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="subtitle1" fontWeight="bold">
                          {template.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {template.description}
                        </Typography>
                        <Box sx={{ mt: 1 }}>
                          <Chip label={template.category} size="small" />
                        </Box>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Paper>

        {/* Center Panel - Preview & Configuration */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {selectedTemplate ? (
            <>
              {/* Configuration Tabs */}
              <Paper sx={{ mb: 2 }}>
                <Tabs value={selectedTab} onChange={(e, v) => setSelectedTab(v)}>
                  <Tab icon={<SizeIcon />} label="Tamanhos" />
                  <Tab icon={<ModifyIcon />} label="Ajustes" />
                  <Tab icon={<StyleIcon />} label="Materiais" />
                </Tabs>
              </Paper>

              {/* Size Configuration */}
              {selectedTab === 0 && (
                <Paper sx={{ p: 2, mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                    <FormControl size="small">
                      <InputLabel>Sistema</InputLabel>
                      <Select
                        value={sizeSystem}
                        label="Sistema"
                        onChange={(e) => setSizeSystem(e.target.value as 'eu' | 'us' | 'uk')}
                      >
                        <MenuItem value="eu">EU</MenuItem>
                        <MenuItem value="us">US</MenuItem>
                        <MenuItem value="uk">UK</MenuItem>
                      </Select>
                    </FormControl>
                    
                    <FormControl size="small" sx={{ minWidth: 120 }}>
                      <InputLabel>Tamanho</InputLabel>
                      <Select
                        value={selectedSize}
                        label="Tamanho"
                        onChange={(e) => setSelectedSize(e.target.value as number)}
                      >
                        {selectedTemplate.sizes[sizeSystem].map((size: number) => (
                          <MenuItem key={size} value={convertSize(size, sizeSystem, 'eu')}>
                            {size}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>

                    <FormControlLabel
                      control={
                        <Switch
                          checked={autoFitEnabled}
                          onChange={(e) => setAutoFitEnabled(e.target.checked)}
                        />
                      }
                      label="Auto-ajuste"
                    />

                    {autoFitEnabled && (
                      <Button
                        variant="outlined"
                        startIcon={<AutoFitIcon />}
                        onClick={handleAutoFit}
                      >
                        Aplicar
                      </Button>
                    )}
                  </Box>

                  <Button
                    variant="text"
                    onClick={() => setShowSizeChart(true)}
                  >
                    Ver Tabela de Conversão
                  </Button>
                </Paper>
              )}

              {/* Adjustments Configuration */}
              {selectedTab === 1 && (
                <Paper sx={{ p: 2, mb: 2 }}>
                  <Typography variant="subtitle1" gutterBottom>
                    Ajustes Paramétricos
                  </Typography>
                  <Grid container spacing={2}>
                    {Object.entries(selectedTemplate.adjustableParams).map(([param, config]: [string, any]) => (
                      <Grid item xs={12} sm={6} key={param}>
                        <Typography variant="body2" gutterBottom>
                          {param === 'heelHeight' ? 'Altura do Salto' :
                           param === 'toeBoxWidth' ? 'Largura da Biqueira' :
                           param === 'archSupport' ? 'Suporte do Arco' :
                           param === 'lastWidth' ? 'Largura da Forma' :
                           param === 'cushioning' ? 'Amortecimento' :
                           param === 'ankleSupport' ? 'Suporte do Tornozelo' :
                           param === 'platform' ? 'Plataforma' :
                           param === 'footbedContouring' ? 'Contorno da Palmilha' :
                           param === 'strapWidth' ? 'Largura da Tira' :
                           param === 'flexibility' ? 'Flexibilidade' :
                           param === 'padding' ? 'Acolchoamento' : param}
                          : {adjustments[param]?.toFixed(2) || config.default.toFixed(2)}
                        </Typography>
                        <Slider
                          value={adjustments[param] || config.default}
                          onChange={(e, value) => handleAdjustmentChange(param, value as number)}
                          min={config.min}
                          max={config.max}
                          step={0.1}
                          valueLabelDisplay="auto"
                        />
                      </Grid>
                    ))}
                  </Grid>
                </Paper>
              )}

              {/* Material Configuration */}
              {selectedTab === 2 && (
                <Paper sx={{ p: 2, mb: 2 }}>
                  <Typography variant="subtitle1" gutterBottom>
                    Materiais Suportados
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {selectedTemplate.specifications.materials.map((material: string) => (
                      <Chip 
                        key={material} 
                        label={material.replace('_', ' ').toUpperCase()}
                        variant="outlined"
                      />
                    ))}
                  </Box>
                  <Typography variant="body2" sx={{ mt: 2 }}>
                    Construção: {selectedTemplate.specifications.construction.replace('_', ' ').toUpperCase()}
                  </Typography>
                </Paper>
              )}

              {/* 3D Preview Placeholder */}
              <Paper sx={{ flex: 1, p: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 300 }}>
                <Box sx={{ textAlign: 'center' }}>
                  <Icon3D sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
                  <Typography variant="h6" gutterBottom>
                    Preview 3D - {selectedTemplate.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Tamanho {sizeSystem.toUpperCase()}: {sizeSystem === 'eu' ? selectedSize : 
                      sizeSystem === 'us' ? sizeConversions.euToUs(selectedSize) :
                      sizeConversions.euToUk(selectedSize)}
                  </Typography>
                  {geometryAndStats.stats && (
                    <Box sx={{ mt: 2, textAlign: 'left', display: 'inline-block' }}>
                      <Typography variant="caption" display="block">
                        Comprimento: {geometryAndStats.stats.length.toFixed(0)}mm
                      </Typography>
                      <Typography variant="caption" display="block">
                        Largura: {geometryAndStats.stats.width.toFixed(0)}mm
                      </Typography>
                      <Typography variant="caption" display="block">
                        Altura do Salto: {geometryAndStats.stats.heelHeight.toFixed(0)}mm
                      </Typography>
                      <Typography variant="caption" display="block">
                        Volume Estimado: {geometryAndStats.stats.volume.toFixed(1)} cm³
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Paper>

              {/* Export Actions */}
              <Paper sx={{ p: 2, mt: 2 }}>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <Button
                    variant="contained"
                    startIcon={<ExportIcon />}
                    onClick={handleExportLast}
                  >
                    Usar Template
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<PreviewIcon />}
                  >
                    Preview Detalhado
                  </Button>
                  <Button variant="outlined">
                    Salvar Configuração
                  </Button>
                </Box>
              </Paper>
            </>
          ) : (
            <Paper sx={{ flex: 1, p: 4, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Box sx={{ textAlign: 'center' }}>
                <Icon3D sx={{ fontSize: 80, color: 'grey.400', mb: 2 }} />
                <Typography variant="h6" color="text.secondary">
                  Selecione um template para começar
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Escolha entre 6+ tipos de calçados profissionais
                </Typography>
              </Box>
            </Paper>
          )}
        </Box>
      </Box>

      {/* Size Chart Dialog */}
      <Dialog
        open={showSizeChart}
        onClose={() => setShowSizeChart(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Tabela de Conversão de Tamanhos</DialogTitle>
        <DialogContent>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>EU</TableCell>
                  <TableCell>US</TableCell>
                  <TableCell>UK</TableCell>
                  <TableCell>Comprimento (mm)</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {selectedTemplate?.sizes.eu.map((euSize: number) => (
                  <TableRow key={euSize}>
                    <TableCell>{euSize}</TableCell>
                    <TableCell>{sizeConversions.euToUs(euSize)}</TableCell>
                    <TableCell>{sizeConversions.euToUk(euSize)}</TableCell>
                    <TableCell>{selectedTemplate.specifications.lastLength[euSize]}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowSizeChart(false)}>Fechar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ShoeTemplateSystem;