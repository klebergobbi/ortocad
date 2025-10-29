import React, { useState, useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { 
  OrbitControls, 
  TransformControls, 
  Grid, 
  GizmoHelper, 
  GizmoViewport,
  PerspectiveCamera,
  Environment,
  ContactShadows
} from '@react-three/drei';
import * as THREE from 'three';
import {
  Box,
  Paper,
  IconButton,
  ToggleButton,
  ToggleButtonGroup,
  Slider,
  Typography,
  Divider,
  Stack,
  Tooltip,
  Button,
  ButtonGroup,
  Card,
  CardContent,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip
} from '@mui/material';
import {
  Undo as UndoIcon,
  Redo as RedoIcon,
  Save as SaveIcon,
  OpenWith as MoveIcon,
  RotateLeft as RotateIcon,
  AspectRatio as ScaleIcon,
  Layers as LayersIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  GridOn as GridIcon,
  WbSunny as LightIcon,
  Texture as TextureIcon,
  Download as ExportIcon,
  Upload as ImportIcon,
  LocalHospital as CorrectionIcon,
  Timeline as AnalysisIcon,
  PhotoCamera as ScreenshotIcon,
  PlayArrow as SimulateIcon
} from '@mui/icons-material';

// Modelos 3D removidos

// Função para criar contorno real de palmilha
const createRealInsoleContour = (footType: 'left' | 'right' = 'left') => {
  const points = [];
  
  // CALCANHAR - proporções reais de pé humano
  for (let angle = Math.PI; angle <= 2 * Math.PI; angle += Math.PI / 16) {
    const x = Math.cos(angle) * 4.5; // Largura do calcanhar
    const y = Math.sin(angle) * 3.5 - 12; // Posição do calcanhar
    points.push({ x, y });
  }
  
  // LATERAL EXTERNA
  points.push({ x: 4.5, y: -11 });
  points.push({ x: 4.8, y: -9 });
  points.push({ x: 5.0, y: -7 });
  points.push({ x: 5.2, y: -5 });
  points.push({ x: 5.2, y: -3 });
  points.push({ x: 5.2, y: -1 });
  points.push({ x: 5.0, y: 1 });
  points.push({ x: 4.8, y: 3 });
  points.push({ x: 4.8, y: 5 });
  points.push({ x: 5.0, y: 7 });
  points.push({ x: 5.4, y: 9 });
  points.push({ x: 5.8, y: 11 });
  points.push({ x: 6.2, y: 13 });
  points.push({ x: 6.8, y: 15 });
  
  // REGIÃO DOS DEDOS
  points.push({ x: 7.2, y: 16 });
  points.push({ x: 7.5, y: 17 });
  points.push({ x: 7.5, y: 18 });
  points.push({ x: 7.5, y: 19 });
  points.push({ x: 7.2, y: 20 });
  points.push({ x: 6.8, y: 21 });
  points.push({ x: 6.2, y: 22 });
  points.push({ x: 5.5, y: 22.5 });
  points.push({ x: 4.5, y: 23 });
  points.push({ x: 3.2, y: 23.2 });
  points.push({ x: 2.0, y: 23.2 });
  points.push({ x: 1.0, y: 23.2 });
  points.push({ x: 0, y: 23.2 });
  points.push({ x: -1.0, y: 23.2 });
  points.push({ x: -2.0, y: 23.2 });
  points.push({ x: -3.2, y: 23 });
  points.push({ x: -4.5, y: 22.5 });
  points.push({ x: -5.5, y: 22 });
  points.push({ x: -6.2, y: 21 });
  points.push({ x: -6.8, y: 20 });
  points.push({ x: -7.2, y: 19 });
  points.push({ x: -7.5, y: 18 });
  
  // LATERAL INTERNA
  points.push({ x: -7.2, y: 16 });
  points.push({ x: -6.8, y: 15 });
  points.push({ x: -6.2, y: 13 });
  points.push({ x: -5.8, y: 11 });
  points.push({ x: -5.0, y: 9 });
  points.push({ x: -4.5, y: 7 });
  points.push({ x: -4.2, y: 5 });
  points.push({ x: -4.0, y: 3 });
  points.push({ x: -3.8, y: 1 });
  points.push({ x: -3.5, y: -1 });
  points.push({ x: -3.5, y: -3 });
  points.push({ x: -3.8, y: -5 });
  points.push({ x: -4.0, y: -7 });
  points.push({ x: -4.2, y: -9 });
  points.push({ x: -4.5, y: -11 });
  
  // Se for pé direito, espelhar no eixo X
  if (footType === 'right') {
    return points.map(p => ({ x: -p.x, y: p.y }));
  }
  
  return points;
};

// Mock services for demo
const mockMeshProcessor = { cleanMesh: async () => ({}), detectLandmarks: async () => ([]) };
const mockImporter = { importFile: async (file: File) => ({ vertices: new Float32Array([]) }) };
const mockCorrectionLibrary = { 
  getAllCorrections: () => [
    { id: '1', name: 'Suporte do Arco', category: 'arch_support', description: 'Suporte para arco longitudinal medial', parameters: { height: 15 }, indications: ['pé plano', 'fascite plantar'], contraindications: [] },
    { id: '2', name: 'Almofada Metatarsal', category: 'forefoot_corrections', description: 'Alívio de pressão metatarsal', parameters: { height: 8 }, indications: ['metatarsalgia'], contraindications: [] },
    { id: '3', name: 'Cava do Calcanhar', category: 'heel_corrections', description: 'Amortecimento do calcanhar', parameters: { depth: 5 }, indications: ['fascite plantar', 'esporão'], contraindications: [] }
  ]
};
const mockGCodeGenerator = { generateGCode: async () => 'G21\nG90\nM3 S12000\nG0 Z5\n...' };

// Componente de Palmilha Real 3D
const RealInsole3D: React.FC<{
  footType: 'left' | 'right';
  design: any;
  showWireframe: boolean;
  showTexture: boolean;
  selectedCorrection?: any;
}> = ({ footType, design, showWireframe, showTexture, selectedCorrection }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  // Animação suave
  useFrame((state) => {
    if (meshRef.current && hovered) {
      meshRef.current.rotation.z += 0.002;
    }
  });

  // Criar geometria da palmilha
  const geometry = useMemo(() => {
    const contour = createRealInsoleContour(footType);
    
    // Criar shape 2D
    const shape = new THREE.Shape();
    
    if (contour.length > 0) {
      // Mover para o primeiro ponto
      shape.moveTo(contour[0].x, contour[0].y);
      
      // Criar spline através de todos os pontos para suavidade
      const curve = new THREE.SplineCurve(
        contour.map(p => new THREE.Vector2(p.x, p.y))
      );
      
      // Obter pontos da curva suavizada
      const points = curve.getPoints(100);
      
      // Adicionar pontos ao shape
      points.forEach((point, i) => {
        if (i > 0) {
          shape.lineTo(point.x, point.y);
        }
      });
      
      // Fechar o shape
      shape.closePath();
    }
    
    // Configurações de extrusão
    const thickness = design?.dimensions?.thickness || 1.2;
    const extrudeSettings = {
      depth: thickness,
      bevelEnabled: true,
      bevelThickness: 0.2,
      bevelSize: 0.1,
      bevelSegments: 4,
      steps: 2,
      curveSegments: 50
    };
    
    const geo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    
    // Aplicar deformações anatômicas
    const positions = geo.attributes.position;
    const vertex = new THREE.Vector3();
    
    for (let i = 0; i < positions.count; i++) {
      vertex.fromBufferAttribute(positions, i);
      
      // Normalizar coordenadas
      const normalizedX = (vertex.x + 8) / 16; // -8 a 8 -> 0 a 1
      const normalizedY = (vertex.y + 12) / 35; // -12 a 23 -> 0 a 1
      
      // ARCO LONGITUDINAL
      if (normalizedY > 0.3 && normalizedY < 0.7) {
        const archFactor = Math.sin((normalizedY - 0.3) * Math.PI / 0.4);
        const archHeight = archFactor * 0.3;
        
        if (Math.abs(vertex.x) < 6) {
          vertex.z += archHeight;
        }
      }
      
      // COPA DO CALCANHAR
      if (normalizedY < 0.2) {
        const heelDistance = Math.sqrt(
          Math.pow(vertex.x, 2) + 
          Math.pow((vertex.y + 12) / 2, 2)
        );
        if (heelDistance < 4) {
          vertex.z -= (4 - heelDistance) * 0.08;
        }
      }
      
      // APLICAR CORREÇÕES
      if (selectedCorrection) {
        const correctionFactor = 0.01;
        
        if (selectedCorrection.category === 'arch_support' && 
            normalizedY > 0.3 && normalizedY < 0.7) {
          const archBoost = Math.sin((normalizedY - 0.3) * Math.PI / 0.4) * 
                           (selectedCorrection.parameters?.height || 15) * correctionFactor;
          if (Math.abs(vertex.x) < 5) {
            vertex.z += archBoost;
          }
        }
        
        if (selectedCorrection.category === 'forefoot_corrections' && 
            normalizedY > 0.7 && normalizedY < 0.9) {
          const metPadHeight = Math.sin((normalizedY - 0.7) * Math.PI / 0.2) *
                               (selectedCorrection.parameters?.height || 8) * correctionFactor;
          vertex.z += metPadHeight;
        }
        
        if (selectedCorrection.category === 'heel_corrections' && 
            normalizedY < 0.2) {
          const heelDeepening = (selectedCorrection.parameters?.depth || 5) * correctionFactor;
          vertex.z -= heelDeepening * (0.2 - normalizedY) / 0.2;
        }
      }
      
      positions.setXYZ(i, vertex.x, vertex.y, vertex.z);
    }
    
    // Computar normais
    geo.computeVertexNormals();
    geo.computeBoundingBox();
    geo.center();
    
    return geo;
  }, [footType, design, selectedCorrection]);

  // Material
  const material = useMemo(() => {
    if (showWireframe) {
      return new THREE.MeshBasicMaterial({
        color: footType === 'left' ? '#94a3b8' : '#3b82f6',
        wireframe: true,
        transparent: true,
        opacity: 0.8
      });
    }

    return new THREE.MeshPhysicalMaterial({
      color: hovered ? 
        (footType === 'left' ? '#10b981' : '#3b82f6') :
        (footType === 'left' ? '#22c55e' : '#2563eb'),
      roughness: 0.4,
      metalness: 0.1,
      clearcoat: 0.2,
      clearcoatRoughness: 0.8,
      side: THREE.DoubleSide,
      envMapIntensity: 0.2
    });
  }, [footType, showWireframe, showTexture, hovered]);

  return (
    <group scale={[1, 1, 1]}>
      <mesh
        ref={meshRef}
        geometry={geometry}
        material={material}
        castShadow
        receiveShadow
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      />
      
      {/* Indicador de lateralidade */}
      <group position={[footType === 'left' ? -8 : 8, 0.5, 0]}>
        <mesh>
          <sphereGeometry args={[0.3, 16, 16]} />
          <meshBasicMaterial 
            color={footType === 'left' ? '#22c55e' : '#3b82f6'} 
            transparent 
            opacity={0.8}
          />
        </mesh>
      </group>
      
      {/* Indicador de correção */}
      {selectedCorrection && (
        <mesh position={[0, 1, 0]}>
          <sphereGeometry args={[0.2, 16, 16]} />
          <meshBasicMaterial 
            color="#10b981" 
            transparent 
            opacity={0.9}
          />
        </mesh>
      )}
    </group>
  );
};

interface Enhanced3DEditorProps {
  services: any;
  currentProject?: any;
  currentPatient?: any;
}

// Enhanced 3D Model Component
const EnhancedInsoleModel: React.FC<{
  design: any;
  showWireframe: boolean;
  showTexture: boolean;
  selectedCorrection?: any;
}> = ({ design, showWireframe, showTexture, selectedCorrection }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (meshRef.current && hovered) {
      meshRef.current.rotation.y += 0.01;
    }
  });

  // Generate geometry based on design parameters
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    const length = design?.dimensions?.length || 250;
    const width = design?.dimensions?.width || 95;
    
    // Create foot-shaped outline
    shape.moveTo(0, -length/2);
    shape.bezierCurveTo(
      -width/3, -length/2 + 20,
      -width/2, -length/4,
      -width/2, 0
    );
    shape.bezierCurveTo(
      -width/2, length/4,
      -width/3, length/2 - 30,
      0, length/2
    );
    shape.bezierCurveTo(
      width/3, length/2 - 30,
      width/2, length/4,
      width/2, 0
    );
    shape.bezierCurveTo(
      width/2, -length/4,
      width/3, -length/2 + 20,
      0, -length/2
    );

    const extrudeSettings = {
      steps: 2,
      depth: design?.dimensions?.thickness || 12,
      bevelEnabled: true,
      bevelThickness: 2,
      bevelSize: 3,
      bevelSegments: 8
    };

    const geo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    
    // Apply corrections if selected
    if (selectedCorrection) {
      const positions = geo.attributes.position.array as Float32Array;
      for (let i = 0; i < positions.length; i += 3) {
        const x = positions[i];
        const y = positions[i + 1];
        let z = positions[i + 2];
        
        // Apply correction deformation
        if (selectedCorrection.type === 'arch_support') {
          const archFactor = Math.sin((y / length + 0.5) * Math.PI);
          z += selectedCorrection.parameters.height * archFactor * Math.max(0, 1 - Math.abs(x) / (width/2));
        } else if (selectedCorrection.type === 'metatarsal_pad') {
          const metY = y / length;
          if (metY > 0.3 && metY < 0.5) {
            const metFactor = 1 - Math.abs(metY - 0.4) / 0.1;
            z += selectedCorrection.parameters.height * metFactor;
          }
        }
        
        positions[i + 2] = z;
      }
      geo.computeVertexNormals();
    }
    
    return geo;
  }, [design, selectedCorrection]);

  return (
    <group>
      <mesh
        ref={meshRef}
        geometry={geometry}
        castShadow
        receiveShadow
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <meshStandardMaterial
          color={hovered ? '#4ade80' : '#22c55e'}
          roughness={0.4}
          metalness={0.1}
          wireframe={showWireframe}
        />
      </mesh>
      {showTexture && (
        <mesh geometry={geometry}>
          <meshBasicMaterial
            color="#000000"
            wireframe
            transparent
            opacity={0.1}
          />
        </mesh>
      )}
    </group>
  );
};

const Enhanced3DEditor: React.FC<Enhanced3DEditorProps> = ({ 
  services, 
  currentProject, 
  currentPatient 
}) => {
  // State management
  const [mode, setMode] = useState<'translate' | 'rotate' | 'scale'>('translate');
  const [showGrid, setShowGrid] = useState(true);
  const [showWireframe, setShowWireframe] = useState(false);
  const [showTexture, setShowTexture] = useState(false);
  const [selectedLayer, setSelectedLayer] = useState('base');
  const [selectedCorrection, setSelectedCorrection] = useState<any>(null);
  const [selectedFootType, setSelectedFootType] = useState<'left' | 'right'>('left');
  const [design, setDesign] = useState({
    dimensions: { length: 250, width: 95, thickness: 12 },
    archHeight: 20,
    heelDepth: 5,
    material: 'EVA'
  });

  // Initialize services
  const corrections = mockCorrectionLibrary.getAllCorrections();

  const handleModeChange = (event: React.MouseEvent<HTMLElement>, newMode: string | null) => {
    if (newMode !== null) {
      setMode(newMode as 'translate' | 'rotate' | 'scale');
    }
  };

  const handleExport = async () => {
    const gcode = await mockGCodeGenerator.generateGCode();
    
    // Download G-code
    const blob = new Blob([gcode], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `insole_${Date.now()}.nc`;
    a.click();
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const model = await mockImporter.importFile(file);
      console.log('Model imported:', model);
      // Update design with imported model
    } catch (error) {
      console.error('Import failed:', error);
    }
  };

  const handleCorrectionApply = (correction: any) => {
    setSelectedCorrection(correction);
    // Apply correction to the model
    console.log('Applying correction:', correction);
  };

  return (
    <Box sx={{ height: '100%', display: 'flex' }}>
      {/* Left Toolbar */}
      <Paper sx={{ width: 60, display: 'flex', flexDirection: 'column', p: 1 }}>
        <Stack spacing={1}>
          <Tooltip title="Desfazer" placement="right">
            <IconButton size="small">
              <UndoIcon />
            </IconButton>
          </Tooltip>
          
          <Tooltip title="Refazer" placement="right">
            <IconButton size="small">
              <RedoIcon />
            </IconButton>
          </Tooltip>
          
          <Divider />
          
          <ToggleButtonGroup
            orientation="vertical"
            value={mode}
            exclusive
            onChange={handleModeChange}
            size="small"
          >
            <ToggleButton value="translate">
              <Tooltip title="Mover">
                <MoveIcon />
              </Tooltip>
            </ToggleButton>
            <ToggleButton value="rotate">
              <Tooltip title="Rotacionar">
                <RotateIcon />
              </Tooltip>
            </ToggleButton>
            <ToggleButton value="scale">
              <Tooltip title="Escalar">
                <ScaleIcon />
              </Tooltip>
            </ToggleButton>
          </ToggleButtonGroup>
          
          <Divider />
          
          <Tooltip title="Grade" placement="right">
            <IconButton 
              size="small" 
              color={showGrid ? "primary" : "default"}
              onClick={() => setShowGrid(!showGrid)}
            >
              <GridIcon />
            </IconButton>
          </Tooltip>
          
          <Tooltip title="Wireframe" placement="right">
            <IconButton 
              size="small"
              color={showWireframe ? "primary" : "default"}
              onClick={() => setShowWireframe(!showWireframe)}
            >
              <LayersIcon />
            </IconButton>
          </Tooltip>
          
          <Tooltip title="Textura" placement="right">
            <IconButton 
              size="small"
              color={showTexture ? "primary" : "default"}
              onClick={() => setShowTexture(!showTexture)}
            >
              <TextureIcon />
            </IconButton>
          </Tooltip>
          
          <Divider />
          
          <Tooltip title="Captura de Tela" placement="right">
            <IconButton size="small">
              <ScreenshotIcon />
            </IconButton>
          </Tooltip>
          
          <Tooltip title="Simular" placement="right">
            <IconButton size="small" color="success">
              <SimulateIcon />
            </IconButton>
          </Tooltip>
        </Stack>
      </Paper>

      {/* Main 3D Canvas */}
      <Box sx={{ flex: 1, position: 'relative' }}>
        <Canvas
          shadows
          camera={{ position: [0, 100, 200], fov: 50 }}
          style={{ background: 'linear-gradient(180deg, #e0f2fe 0%, #f0f9ff 100%)' }}
        >
          <ambientLight intensity={0.5} />
          <directionalLight
            position={[50, 100, 50]}
            intensity={1}
            castShadow
            shadow-mapSize={[2048, 2048]}
          />
          <pointLight position={[-50, 50, -50]} intensity={0.3} />
          
          <RealInsole3D
            footType={selectedFootType}
            design={design}
            showWireframe={showWireframe}
            showTexture={showTexture}
            selectedCorrection={selectedCorrection}
          />
          
          {mode && (
            <TransformControls mode={mode} />
          )}
          
          <ContactShadows
            position={[0, -20, 0]}
            opacity={0.5}
            scale={300}
            blur={2}
            far={20}
          />
          
          {showGrid && (
            <Grid
              infiniteGrid
              cellSize={10}
              cellThickness={0.5}
              sectionSize={50}
              sectionThickness={1}
              fadeDistance={400}
            />
          )}
          
          <OrbitControls
            enablePan
            enableZoom
            enableRotate
            minDistance={50}
            maxDistance={500}
          />
          
          <GizmoHelper alignment="bottom-right" margin={[80, 80]}>
            <GizmoViewport />
          </GizmoHelper>
        </Canvas>

        {/* Top Controls Bar */}
        <Paper sx={{ 
          position: 'absolute', 
          top: 16, 
          left: '50%', 
          transform: 'translateX(-50%)',
          px: 2,
          py: 1
        }}>
          <Stack direction="row" spacing={2} alignItems="center">
            <ButtonGroup size="small" variant="contained">
              <Button startIcon={<ImportIcon />}>
                <input
                  type="file"
                  hidden
                  accept=".stl,.obj,.ply"
                  onChange={handleImport}
                />
                Importar
              </Button>
              <Button startIcon={<ExportIcon />} onClick={handleExport}>
                Exportar
              </Button>
              <Button startIcon={<SaveIcon />}>
                Salvar
              </Button>
            </ButtonGroup>
            
            <Divider orientation="vertical" flexItem />
            
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Camada</InputLabel>
              <Select
                value={selectedLayer}
                label="Camada"
                onChange={(e) => setSelectedLayer(e.target.value)}
              >
                <MenuItem value="base">Base</MenuItem>
                <MenuItem value="corrections">Correções</MenuItem>
                <MenuItem value="surface">Superfície</MenuItem>
              </Select>
            </FormControl>
            
            <Chip 
              label={currentProject ? `Projeto: ${currentProject.name}` : 'Sem projeto'} 
              color="primary"
              variant="outlined"
            />
            
            <Chip 
              label={currentPatient ? `Paciente: ${currentPatient.name}` : 'Sem paciente'} 
              color="secondary"
              variant="outlined"
            />
          </Stack>
        </Paper>
      </Box>

      {/* Right Panel - Properties & Corrections */}
      <Paper sx={{ width: 320, p: 2, overflow: 'auto' }}>
        <Typography variant="h6" gutterBottom>
          Propriedades do Modelo
        </Typography>
        
        <Stack spacing={3}>
          {/* Seletor de Lateralidade */}
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Lateralidade
            </Typography>
            <FormControl fullWidth size="small">
              <InputLabel>Tipo de Pé</InputLabel>
              <Select
                value={selectedFootType}
                label="Tipo de Pé"
                onChange={(e) => setSelectedFootType(e.target.value as 'left' | 'right')}
              >
                <MenuItem value="left">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 12, height: 12, bgcolor: '#22c55e', borderRadius: 1 }} />
                    Pé Esquerdo
                  </Box>
                </MenuItem>
                <MenuItem value="right">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 12, height: 12, bgcolor: '#2563eb', borderRadius: 1 }} />
                    Pé Direito
                  </Box>
                </MenuItem>
              </Select>
            </FormControl>
          </Box>
          
          <Divider />
          
          {/* Dimensions */}
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Dimensões
            </Typography>
            <Stack spacing={2}>
              <Box>
                <Typography variant="caption">Comprimento: {design.dimensions.length}mm</Typography>
                <Slider
                  value={design.dimensions.length}
                  onChange={(e, v) => setDesign(prev => ({
                    ...prev,
                    dimensions: { ...prev.dimensions, length: v as number }
                  }))}
                  min={200}
                  max={300}
                  valueLabelDisplay="auto"
                />
              </Box>
              <Box>
                <Typography variant="caption">Largura: {design.dimensions.width}mm</Typography>
                <Slider
                  value={design.dimensions.width}
                  onChange={(e, v) => setDesign(prev => ({
                    ...prev,
                    dimensions: { ...prev.dimensions, width: v as number }
                  }))}
                  min={70}
                  max={120}
                  valueLabelDisplay="auto"
                />
              </Box>
              <Box>
                <Typography variant="caption">Espessura: {design.dimensions.thickness}mm</Typography>
                <Slider
                  value={design.dimensions.thickness}
                  onChange={(e, v) => setDesign(prev => ({
                    ...prev,
                    dimensions: { ...prev.dimensions, thickness: v as number }
                  }))}
                  min={5}
                  max={20}
                  valueLabelDisplay="auto"
                />
              </Box>
            </Stack>
          </Box>


          <Divider />

          {/* Corrections */}
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Correções Ortopédicas
            </Typography>
            <Stack spacing={1}>
              {corrections.slice(0, 5).map((correction) => (
                <Card 
                  key={correction.id} 
                  variant="outlined"
                  sx={{ 
                    cursor: 'pointer',
                    backgroundColor: selectedCorrection?.id === correction.id ? 'action.selected' : 'transparent',
                    '&:hover': { backgroundColor: 'action.hover' }
                  }}
                  onClick={() => handleCorrectionApply(correction)}
                >
                  <CardContent sx={{ py: 1 }}>
                    <Typography variant="body2" fontWeight="medium">
                      {correction.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {correction.category} - {correction.description}
                    </Typography>
                  </CardContent>
                </Card>
              ))}
            </Stack>
            <Button 
              fullWidth 
              variant="outlined" 
              startIcon={<CorrectionIcon />}
              sx={{ mt: 2 }}
            >
              Ver Todas as Correções
            </Button>
          </Box>

          <Divider />

          {/* Analysis */}
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Análise em Tempo Real
            </Typography>
            <Stack spacing={1}>
              <Typography variant="caption">
                Volume: 145.3 cm³
              </Typography>
              <Typography variant="caption">
                Área de Superfície: 234.5 cm²
              </Typography>
              <Typography variant="caption">
                Peso Estimado: 42g (EVA)
              </Typography>
              <Typography variant="caption">
                Tempo de Usinagem: ~25 min
              </Typography>
            </Stack>
            <Button 
              fullWidth 
              variant="contained" 
              startIcon={<AnalysisIcon />}
              sx={{ mt: 2 }}
              color="info"
            >
              Análise Completa
            </Button>
          </Box>

          <Divider />

          {/* Material Selection */}
          <Box>
            <FormControl fullWidth size="small">
              <InputLabel>Material</InputLabel>
              <Select
                value={design.material}
                label="Material"
                onChange={(e) => setDesign(prev => ({ ...prev, material: e.target.value }))}
              >
                <MenuItem value="EVA">EVA - Macio</MenuItem>
                <MenuItem value="PU">PU - Médio</MenuItem>
                <MenuItem value="TPU">TPU - Rígido</MenuItem>
                <MenuItem value="Silicone">Silicone - Ultra Macio</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Stack>
      </Paper>
    </Box>
  );
};

export default Enhanced3DEditor;