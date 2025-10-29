import React, { useRef, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree, extend } from '@react-three/fiber';
import { OrbitControls, TransformControls, Grid, Environment } from '@react-three/drei';
import * as THREE from 'three';
import { Box, Typography, Slider, FormControl, InputLabel, Select, MenuItem, Button, Toolbar, Divider } from '@mui/material';
import { InsoleDesign, CorrectionTemplate, CorrectionParameters, FootModel3D } from '../../types/orthopedic';
import { InsoleEditorCore } from './InsoleEditorCore';
import { ModelingTools } from './ModelingTools';

// Extend Three.js for custom materials
extend({ MeshStandardMaterial: THREE.MeshStandardMaterial });

interface InsoleEditorProps {
  footModel: FootModel3D;
  currentDesign: InsoleDesign;
  onDesignChange: (design: InsoleDesign) => void;
  corrections: CorrectionTemplate[];
  onApplyCorrection: (template: CorrectionTemplate, parameters: CorrectionParameters) => void;
}

interface ViewerState {
  selectedTool: string;
  viewMode: 'wireframe' | 'solid' | 'pressure_map' | 'analysis';
  selectedObject: THREE.Object3D | null;
  isTransforming: boolean;
}

interface CameraState {
  position: [number, number, number];
  target: [number, number, number];
}

const InsoleEditor: React.FC<InsoleEditorProps> = ({
  footModel,
  currentDesign,
  onDesignChange,
  corrections,
  onApplyCorrection
}) => {
  const [viewerState, setViewerState] = useState<ViewerState>({
    selectedTool: 'select',
    viewMode: 'solid',
    selectedObject: null,
    isTransforming: false
  });

  const [cameraState, setCameraState] = useState<CameraState>({
    position: [0, 0.3, 0.5],
    target: [0, 0, 0]
  });

  const [editorCore] = useState(() => new InsoleEditorCore());
  const [modelingTools] = useState(() => new ModelingTools());

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<THREE.Scene>(null);

  // Initialize 3D environment
  useEffect(() => {
    editorCore.initialize3DEnvironment();
  }, [editorCore]);

  const handleToolChange = (tool: string) => {
    setViewerState(prev => ({ ...prev, selectedTool: tool }));
  };

  const handleViewModeChange = (mode: ViewerState['viewMode']) => {
    setViewerState(prev => ({ ...prev, viewMode: mode }));
  };

  const handleApplyCorrection = (correctionId: string) => {
    const template = corrections.find(c => c.id === correctionId);
    if (template) {
      onApplyCorrection(template, template.defaultParameters);
    }
  };

  return (
    <Box sx={{ display: 'flex', height: '100vh' }}>
      {/* 3D Viewport */}
      <Box sx={{ flex: 1, position: 'relative' }}>
        <Canvas
          ref={canvasRef}
          camera={{ 
            position: cameraState.position, 
            fov: 45,
            near: 0.01,
            far: 1000
          }}
          shadows
          gl={{
            antialias: true,
            alpha: true,
            preserveDrawingBuffer: true
          }}
        >
          <Scene
            footModel={footModel}
            currentDesign={currentDesign}
            viewerState={viewerState}
            onObjectSelect={(obj) => setViewerState(prev => ({ ...prev, selectedObject: obj }))}
          />
        </Canvas>

        {/* Viewport Overlay */}
        <ViewportOverlay
          viewerState={viewerState}
          onToolChange={handleToolChange}
          onViewModeChange={handleViewModeChange}
        />
      </Box>

      {/* Side Panel */}
      <Box sx={{ width: 320, borderLeft: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
        <SidePanel
          corrections={corrections}
          selectedObject={viewerState.selectedObject}
          onApplyCorrection={handleApplyCorrection}
          viewerState={viewerState}
        />
      </Box>
    </Box>
  );
};

// 3D Scene Component
interface SceneProps {
  footModel: FootModel3D;
  currentDesign: InsoleDesign;
  viewerState: ViewerState;
  onObjectSelect: (obj: THREE.Object3D | null) => void;
}

const Scene: React.FC<SceneProps> = ({ 
  footModel, 
  currentDesign, 
  viewerState, 
  onObjectSelect 
}) => {
  const { scene, camera, gl } = useThree();
  const footMeshRef = useRef<THREE.Mesh>(null);
  const insoleMeshRef = useRef<THREE.Mesh>(null);

  // Create foot geometry from model
  const footGeometry = React.useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(footModel.vertices, 3));
    geometry.setAttribute('normal', new THREE.BufferAttribute(footModel.normals, 3));
    geometry.setIndex(new THREE.BufferAttribute(footModel.faces, 1));
    return geometry;
  }, [footModel]);

  // Handle object selection
  const handleClick = (event: THREE.Event) => {
    event.stopPropagation();
    const mesh = event.object as THREE.Mesh;
    onObjectSelect(mesh);
  };

  return (
    <>
      {/* Environment */}
      <Environment preset="studio" />
      
      {/* Lighting */}
      <ambientLight intensity={0.4} />
      <directionalLight 
        position={[10, 10, 5]} 
        intensity={1}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <pointLight position={[-10, 0, -20]} intensity={0.3} />

      {/* Ground Grid */}
      <Grid 
        position={[0, -0.01, 0]}
        args={[1, 1]}
        cellSize={0.05}
        cellThickness={0.5}
        cellColor="#6f6f6f"
        sectionSize={0.2}
        sectionThickness={1}
        sectionColor="#9d4b4b"
        fadeDistance={1}
        fadeStrength={1}
        followCamera={false}
        infiniteGrid
      />

      {/* Foot Model */}
      <mesh
        ref={footMeshRef}
        geometry={footGeometry}
        position={[0, 0.02, 0]}
        onClick={handleClick}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color="#f4c2a1"
          transparent
          opacity={viewerState.viewMode === 'wireframe' ? 0.3 : 0.8}
          wireframe={viewerState.viewMode === 'wireframe'}
          roughness={0.6}
          metalness={0.1}
        />
      </mesh>

      {/* Current Insole Design */}
      {currentDesign && (
        <InsoleModel
          design={currentDesign}
          viewMode={viewerState.viewMode}
          onSelect={onObjectSelect}
        />
      )}

      {/* Camera Controls */}
      <OrbitControls 
        target={[0, 0, 0]}
        maxDistance={2}
        minDistance={0.1}
        maxPolarAngle={Math.PI * 0.9}
        minPolarAngle={0}
        enableZoom
        enablePan
        enableRotate
      />

      {/* Transform Controls for selected object */}
      {viewerState.selectedObject && (
        <TransformControls 
          object={viewerState.selectedObject}
          mode={viewerState.selectedTool === 'move' ? 'translate' : 
                viewerState.selectedTool === 'rotate' ? 'rotate' : 'scale'}
          showX={true}
          showY={true}
          showZ={true}
        />
      )}
    </>
  );
};

// Insole Model Component
interface InsoleModelProps {
  design: InsoleDesign;
  viewMode: ViewerState['viewMode'];
  onSelect: (obj: THREE.Object3D | null) => void;
}

const InsoleModel: React.FC<InsoleModelProps> = ({ design, viewMode, onSelect }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  const handleClick = (event: THREE.Event) => {
    event.stopPropagation();
    onSelect(event.object);
  };

  // Render each layer
  return (
    <group>
      {design.layers.map((layer, index) => (
        <mesh
          key={layer.id}
          geometry={layer.geometry}
          position={[0, index * 0.001, 0]}
          onClick={handleClick}
          visible={layer.visible}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color={layer.material.density > 0.7 ? "#2196f3" : "#4caf50"}
            transparent
            opacity={layer.opacity * (viewMode === 'wireframe' ? 0.5 : 1)}
            wireframe={viewMode === 'wireframe'}
            roughness={0.4}
            metalness={0.2}
          />
        </mesh>
      ))}
    </group>
  );
};

// Viewport Overlay Component
interface ViewportOverlayProps {
  viewerState: ViewerState;
  onToolChange: (tool: string) => void;
  onViewModeChange: (mode: ViewerState['viewMode']) => void;
}

const ViewportOverlay: React.FC<ViewportOverlayProps> = ({
  viewerState,
  onToolChange,
  onViewModeChange
}) => {
  return (
    <Box
      sx={{
        position: 'absolute',
        top: 16,
        left: 16,
        right: 16,
        bgcolor: 'background.paper',
        borderRadius: 1,
        p: 1,
        boxShadow: 2,
        display: 'flex',
        alignItems: 'center',
        gap: 2
      }}
    >
      {/* Tool Selection */}
      <FormControl size="small">
        <InputLabel>Tool</InputLabel>
        <Select
          value={viewerState.selectedTool}
          onChange={(e) => onToolChange(e.target.value)}
          label="Tool"
          sx={{ minWidth: 120 }}
        >
          <MenuItem value="select">Select</MenuItem>
          <MenuItem value="move">Move</MenuItem>
          <MenuItem value="rotate">Rotate</MenuItem>
          <MenuItem value="scale">Scale</MenuItem>
          <MenuItem value="sculpt">Sculpt</MenuItem>
          <MenuItem value="measure">Measure</MenuItem>
        </Select>
      </FormControl>

      <Divider orientation="vertical" flexItem />

      {/* View Mode Selection */}
      <FormControl size="small">
        <InputLabel>View</InputLabel>
        <Select
          value={viewerState.viewMode}
          onChange={(e) => onViewModeChange(e.target.value as ViewerState['viewMode'])}
          label="View"
          sx={{ minWidth: 120 }}
        >
          <MenuItem value="solid">Solid</MenuItem>
          <MenuItem value="wireframe">Wireframe</MenuItem>
          <MenuItem value="pressure_map">Pressure Map</MenuItem>
          <MenuItem value="analysis">Analysis</MenuItem>
        </Select>
      </FormControl>

      <Divider orientation="vertical" flexItem />

      {/* Quick Actions */}
      <Button variant="outlined" size="small">
        Reset View
      </Button>
      <Button variant="outlined" size="small">
        Fit to Screen
      </Button>
    </Box>
  );
};

// Side Panel Component
interface SidePanelProps {
  corrections: CorrectionTemplate[];
  selectedObject: THREE.Object3D | null;
  onApplyCorrection: (correctionId: string) => void;
  viewerState: ViewerState;
}

const SidePanel: React.FC<SidePanelProps> = ({
  corrections,
  selectedObject,
  onApplyCorrection,
  viewerState
}) => {
  const [activeTab, setActiveTab] = useState('corrections');

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Tab Navigation */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', p: 1 }}>
        <Button
          variant={activeTab === 'corrections' ? 'contained' : 'text'}
          size="small"
          onClick={() => setActiveTab('corrections')}
          sx={{ mr: 1 }}
        >
          Corrections
        </Button>
        <Button
          variant={activeTab === 'properties' ? 'contained' : 'text'}
          size="small"
          onClick={() => setActiveTab('properties')}
        >
          Properties
        </Button>
      </Box>

      {/* Tab Content */}
      <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
        {activeTab === 'corrections' && (
          <CorrectionsPanel 
            corrections={corrections}
            onApplyCorrection={onApplyCorrection}
          />
        )}
        
        {activeTab === 'properties' && (
          <PropertiesPanel 
            selectedObject={selectedObject}
            viewerState={viewerState}
          />
        )}
      </Box>
    </Box>
  );
};

// Corrections Panel
interface CorrectionsPanelProps {
  corrections: CorrectionTemplate[];
  onApplyCorrection: (correctionId: string) => void;
}

const CorrectionsPanel: React.FC<CorrectionsPanelProps> = ({
  corrections,
  onApplyCorrection
}) => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  
  const categories = [
    'all',
    'arch_support',
    'heel_correction',
    'forefoot_correction',
    'proprioceptive',
    'pressure_relief',
    'alignment'
  ];

  const filteredCorrections = selectedCategory === 'all' 
    ? corrections 
    : corrections.filter(c => c.category === selectedCategory);

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Orthopedic Corrections
      </Typography>

      {/* Category Filter */}
      <FormControl fullWidth size="small" sx={{ mb: 2 }}>
        <InputLabel>Category</InputLabel>
        <Select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          label="Category"
        >
          {categories.map(category => (
            <MenuItem key={category} value={category}>
              {category.replace('_', ' ').toUpperCase()}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {/* Correction List */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        {filteredCorrections.map(correction => (
          <Box
            key={correction.id}
            sx={{
              border: 1,
              borderColor: 'divider',
              borderRadius: 1,
              p: 2,
              cursor: 'pointer',
              '&:hover': {
                bgcolor: 'action.hover'
              }
            }}
            onClick={() => onApplyCorrection(correction.id)}
          >
            <Typography variant="subtitle2" gutterBottom>
              {correction.name}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              {correction.description}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Category: {correction.category.replace('_', ' ')}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

// Properties Panel
interface PropertiesPanelProps {
  selectedObject: THREE.Object3D | null;
  viewerState: ViewerState;
}

const PropertiesPanel: React.FC<PropertiesPanelProps> = ({
  selectedObject,
  viewerState
}) => {
  if (!selectedObject) {
    return (
      <Box>
        <Typography variant="body2" color="text.secondary">
          No object selected. Click on an object in the 3D view to edit its properties.
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Object Properties
      </Typography>

      {/* Position */}
      <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
        Position
      </Typography>
      <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
        <Box sx={{ flex: 1 }}>
          <Typography variant="caption">X</Typography>
          <Slider
            value={selectedObject.position.x}
            min={-0.5}
            max={0.5}
            step={0.001}
            onChange={(_, value) => {
              selectedObject.position.x = value as number;
            }}
            size="small"
          />
        </Box>
        <Box sx={{ flex: 1 }}>
          <Typography variant="caption">Y</Typography>
          <Slider
            value={selectedObject.position.y}
            min={-0.1}
            max={0.1}
            step={0.001}
            onChange={(_, value) => {
              selectedObject.position.y = value as number;
            }}
            size="small"
          />
        </Box>
        <Box sx={{ flex: 1 }}>
          <Typography variant="caption">Z</Typography>
          <Slider
            value={selectedObject.position.z}
            min={-0.5}
            max={0.5}
            step={0.001}
            onChange={(_, value) => {
              selectedObject.position.z = value as number;
            }}
            size="small"
          />
        </Box>
      </Box>

      {/* Rotation */}
      <Typography variant="subtitle2" gutterBottom>
        Rotation
      </Typography>
      <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
        <Box sx={{ flex: 1 }}>
          <Typography variant="caption">X</Typography>
          <Slider
            value={selectedObject.rotation.x}
            min={-Math.PI}
            max={Math.PI}
            step={0.01}
            onChange={(_, value) => {
              selectedObject.rotation.x = value as number;
            }}
            size="small"
          />
        </Box>
        <Box sx={{ flex: 1 }}>
          <Typography variant="caption">Y</Typography>
          <Slider
            value={selectedObject.rotation.y}
            min={-Math.PI}
            max={Math.PI}
            step={0.01}
            onChange={(_, value) => {
              selectedObject.rotation.y = value as number;
            }}
            size="small"
          />
        </Box>
        <Box sx={{ flex: 1 }}>
          <Typography variant="caption">Z</Typography>
          <Slider
            value={selectedObject.rotation.z}
            min={-Math.PI}
            max={Math.PI}
            step={0.01}
            onChange={(_, value) => {
              selectedObject.rotation.z = value as number;
            }}
            size="small"
          />
        </Box>
      </Box>

      {/* Scale */}
      <Typography variant="subtitle2" gutterBottom>
        Scale
      </Typography>
      <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
        <Box sx={{ flex: 1 }}>
          <Typography variant="caption">X</Typography>
          <Slider
            value={selectedObject.scale.x}
            min={0.1}
            max={2}
            step={0.01}
            onChange={(_, value) => {
              selectedObject.scale.x = value as number;
            }}
            size="small"
          />
        </Box>
        <Box sx={{ flex: 1 }}>
          <Typography variant="caption">Y</Typography>
          <Slider
            value={selectedObject.scale.y}
            min={0.1}
            max={2}
            step={0.01}
            onChange={(_, value) => {
              selectedObject.scale.y = value as number;
            }}
            size="small"
          />
        </Box>
        <Box sx={{ flex: 1 }}>
          <Typography variant="caption">Z</Typography>
          <Slider
            value={selectedObject.scale.z}
            min={0.1}
            max={2}
            step={0.01}
            onChange={(_, value) => {
              selectedObject.scale.z = value as number;
            }}
            size="small"
          />
        </Box>
      </Box>
    </Box>
  );
};

export default InsoleEditor;