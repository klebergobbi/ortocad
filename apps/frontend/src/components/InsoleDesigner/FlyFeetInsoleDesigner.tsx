import React, { useState, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, PerspectiveCamera } from '@react-three/drei';
import { 
  Box, 
  Paper, 
  Typography, 
  Slider, 
  Button, 
  IconButton,
  ToggleButton,
  ToggleButtonGroup,
  Divider,
  Stack,
  Chip
} from '@mui/material';
import { 
  Download, 
  ViewInAr, 
  Visibility, 
  VisibilityOff,
  CameraAlt,
  Refresh
} from '@mui/icons-material';
import FlyFeetInsoleModel from './FlyFeetInsoleModel';
import { FlyFeetInsoleGeometry } from './FlyFeetInsoleGeometry';
import * as THREE from 'three';

const FlyFeetInsoleDesigner: React.FC = () => {
  const [length, setLength] = useState(280);
  const [width, setWidth] = useState(95);
  const [viewMode, setViewMode] = useState<'3d' | 'texture'>('3d');
  const [showGrid, setShowGrid] = useState(true);
  const [animate, setAnimate] = useState(true);
  const canvasRef = useRef<HTMLDivElement>(null);
  
  const handleExportSTL = () => {
    const geometry = new FlyFeetInsoleGeometry({ length, width });
    const stlExporter = new STLExporter();
    const mesh = new THREE.Mesh(geometry.getGeometry());
    const stlString = stlExporter.parse(mesh);
    
    const blob = new Blob([stlString], { type: 'application/octet-stream' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `fly-feet-insole-${Date.now()}.stl`;
    link.click();
  };
  
  const handleScreenshot = () => {
    if (canvasRef.current) {
      const canvas = canvasRef.current.querySelector('canvas');
      if (canvas) {
        canvas.toBlob((blob) => {
          if (blob) {
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = `fly-feet-insole-${Date.now()}.png`;
            link.click();
          }
        });
      }
    }
  };
  
  const handleReset = () => {
    setLength(280);
    setWidth(95);
    setAnimate(true);
    setShowGrid(true);
  };
  
  return (
    <Box sx={{ display: 'flex', height: '100vh', bgcolor: '#f5f5f5' }}>
      {/* Control Panel */}
      <Paper 
        elevation={3} 
        sx={{ 
          width: 350, 
          p: 3, 
          display: 'flex', 
          flexDirection: 'column',
          gap: 2,
          overflow: 'auto'
        }}
      >
        <Typography variant="h5" fontWeight="bold" color="primary">
          Fly Feet Premium Insole Designer
        </Typography>
        
        <Chip 
          label="PREMIUM NUVEM Collection" 
          color="primary" 
          variant="outlined"
          sx={{ alignSelf: 'center' }}
        />
        
        <Divider />
        
        {/* View Mode Toggle */}
        <Box>
          <Typography variant="subtitle2" gutterBottom>
            View Mode
          </Typography>
          <ToggleButtonGroup
            value={viewMode}
            exclusive
            onChange={(e, value) => value && setViewMode(value)}
            fullWidth
            size="small"
          >
            <ToggleButton value="3d">
              <ViewInAr sx={{ mr: 1 }} />
              3D Model
            </ToggleButton>
            <ToggleButton value="texture">
              <CameraAlt sx={{ mr: 1 }} />
              Texture View
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>
        
        {/* Dimensions */}
        <Box>
          <Typography variant="h6" gutterBottom>
            Dimensions
          </Typography>
          
          <Box sx={{ mb: 3 }}>
            <Typography variant="body2" color="text.secondary">
              Length: {length}mm
            </Typography>
            <Slider
              value={length}
              onChange={(e, value) => setLength(value as number)}
              min={200}
              max={350}
              step={5}
              marks={[
                { value: 200, label: '200' },
                { value: 280, label: '280' },
                { value: 350, label: '350' }
              ]}
            />
          </Box>
          
          <Box>
            <Typography variant="body2" color="text.secondary">
              Width: {width}mm
            </Typography>
            <Slider
              value={width}
              onChange={(e, value) => setWidth(value as number)}
              min={70}
              max={120}
              step={5}
              marks={[
                { value: 70, label: '70' },
                { value: 95, label: '95' },
                { value: 120, label: '120' }
              ]}
            />
          </Box>
        </Box>
        
        <Divider />
        
        {/* Display Options */}
        <Box>
          <Typography variant="h6" gutterBottom>
            Display Options
          </Typography>
          
          <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
            <Button
              variant={showGrid ? 'contained' : 'outlined'}
              size="small"
              onClick={() => setShowGrid(!showGrid)}
              startIcon={showGrid ? <Visibility /> : <VisibilityOff />}
            >
              Grid
            </Button>
            <Button
              variant={animate ? 'contained' : 'outlined'}
              size="small"
              onClick={() => setAnimate(!animate)}
              startIcon={<ViewInAr />}
            >
              Animate
            </Button>
          </Stack>
        </Box>
        
        <Divider />
        
        {/* Actions */}
        <Box>
          <Typography variant="h6" gutterBottom>
            Actions
          </Typography>
          
          <Stack spacing={2}>
            <Button
              variant="contained"
              fullWidth
              startIcon={<Download />}
              onClick={handleExportSTL}
            >
              Export STL
            </Button>
            
            <Button
              variant="outlined"
              fullWidth
              startIcon={<CameraAlt />}
              onClick={handleScreenshot}
            >
              Take Screenshot
            </Button>
            
            <Button
              variant="outlined"
              fullWidth
              startIcon={<Refresh />}
              onClick={handleReset}
              color="secondary"
            >
              Reset
            </Button>
          </Stack>
        </Box>
        
        {/* Features */}
        <Box sx={{ mt: 'auto', pt: 2 }}>
          <Typography variant="caption" display="block" gutterBottom>
            Features:
          </Typography>
          <Typography variant="caption" color="text.secondary">
            • Traditional anatomical format<br />
            • Subtle arch support (12mm)<br />
            • Premium blue gradient finish<br />
            • Ventilation holes for breathability<br />
            • Textured surface patterns<br />
            • 5mm optimal thickness
          </Typography>
        </Box>
      </Paper>
      
      {/* 3D Viewport */}
      <Box 
        ref={canvasRef}
        sx={{ 
          flex: 1, 
          position: 'relative',
          bgcolor: viewMode === 'texture' ? 'white' : '#e0e0e0'
        }}
      >
        {viewMode === '3d' ? (
          <Canvas shadows camera={{ position: [0, 150, 300], fov: 45 }}>
            <PerspectiveCamera makeDefault position={[0, 150, 300]} />
            <OrbitControls 
              enablePan={true}
              enableZoom={true}
              enableRotate={true}
              autoRotate={animate}
              autoRotateSpeed={1}
            />
            
            {/* Lighting */}
            <ambientLight intensity={0.5} />
            <directionalLight
              position={[50, 100, 50]}
              intensity={1}
              castShadow
              shadow-mapSize={[2048, 2048]}
            />
            <directionalLight
              position={[-50, 50, -50]}
              intensity={0.5}
            />
            
            {/* Environment */}
            <Environment preset="studio" />
            
            {/* Insole Model */}
            <FlyFeetInsoleModel 
              length={length} 
              width={width} 
              showGrid={showGrid}
              animate={animate}
            />
          </Canvas>
        ) : (
          <Box 
            sx={{ 
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center',
              height: '100%',
              p: 4
            }}
          >
            <Paper elevation={3} sx={{ p: 2 }}>
              <img
                src={(() => {
                  const geometry = new FlyFeetInsoleGeometry({ length, width });
                  const canvas = geometry.createTexture().image as HTMLCanvasElement;
                  return canvas.toDataURL();
                })()}
                alt="Insole Texture"
                style={{ maxWidth: '100%', height: 'auto' }}
              />
            </Paper>
          </Box>
        )}
      </Box>
    </Box>
  );
};

// Simple STL Exporter (basic implementation)
class STLExporter {
  parse(mesh: THREE.Mesh): string {
    const geometry = mesh.geometry;
    if (!geometry.isBufferGeometry) return '';
    
    let output = 'solid exported\n';
    const vertices = geometry.attributes.position;
    const normals = geometry.attributes.normal;
    const indices = geometry.index;
    
    if (indices) {
      for (let i = 0; i < indices.count; i += 3) {
        const a = indices.getX(i);
        const b = indices.getX(i + 1);
        const c = indices.getX(i + 2);
        
        const normal = new THREE.Vector3(
          normals.getX(a),
          normals.getY(a),
          normals.getZ(a)
        );
        
        output += `  facet normal ${normal.x} ${normal.y} ${normal.z}\n`;
        output += '    outer loop\n';
        
        output += `      vertex ${vertices.getX(a)} ${vertices.getY(a)} ${vertices.getZ(a)}\n`;
        output += `      vertex ${vertices.getX(b)} ${vertices.getY(b)} ${vertices.getZ(b)}\n`;
        output += `      vertex ${vertices.getX(c)} ${vertices.getY(c)} ${vertices.getZ(c)}\n`;
        
        output += '    endloop\n';
        output += '  endfacet\n';
      }
    }
    
    output += 'endsolid exported\n';
    return output;
  }
}

export default FlyFeetInsoleDesigner;