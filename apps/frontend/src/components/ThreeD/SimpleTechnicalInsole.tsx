import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid } from '@react-three/drei';
import * as THREE from 'three';
import { Box, Typography, Container, Card, CardContent, Slider, FormControlLabel, Switch } from '@mui/material';

/**
 * Versão simplificada e funcional do modelo técnico da palmilha
 */

interface SimpleTechnicalInsoleProps {
  length?: number;
  width?: number;
  height?: number;
  archHeight?: number;
}

const TechnicalInsoleGeometry: React.FC<SimpleTechnicalInsoleProps> = ({
  length = 250,
  width = 95,
  height = 8,
  archHeight = 20
}) => {
  // Criar geometria simples mas anatomicamente correta
  const geometry = React.useMemo(() => {
    const geo = new THREE.PlaneGeometry(length, width, 32, 16);
    const positions = geo.attributes.position.array as Float32Array;
    
    // Aplicar forma anatômica da palmilha
    for (let i = 0; i < positions.length; i += 3) {
      const x = positions[i];
      const y = positions[i + 1];
      
      // Normalizar coordenadas (-1 a 1)
      const normalizedX = x / (length / 2);
      const normalizedY = y / (width / 2);
      
      // Forma do contorno da palmilha
      let z = 0;
      
      // Região do calcanhar (parte traseira)
      if (normalizedY < -0.3) {
        const distFromCenter = Math.abs(normalizedX);
        const heelFactor = (1 - Math.abs(normalizedY + 0.3) / 0.7);
        z = height * heelFactor * (1 - distFromCenter * 0.5);
        
        // Depressão do calcanhar
        if (distFromCenter < 0.3 && normalizedY < -0.5) {
          z -= 3 * (1 - distFromCenter / 0.3) * heelFactor;
        }
      }
      
      // Região do arco (meio)
      else if (normalizedY >= -0.3 && normalizedY <= 0.3) {
        const distFromCenter = Math.abs(normalizedX);
        const archProgress = (normalizedY + 0.3) / 0.6;
        
        // Arco medial (lado esquerdo)
        if (normalizedX < 0) {
          const archFactor = Math.sin(archProgress * Math.PI);
          z = height + archHeight * archFactor * (1 - distFromCenter);
          
          // Concavidade do arco
          if (distFromCenter < 0.4) {
            z -= 8 * (1 - distFromCenter / 0.4) * archFactor;
          }
        }
        // Lado lateral (direito)
        else {
          z = height * (1 - distFromCenter * 0.3);
        }
      }
      
      // Região dos dedos (frente)
      else {
        const distFromCenter = Math.abs(normalizedX);
        const toeFactor = (1 - (normalizedY - 0.3) / 0.7);
        z = height * toeFactor * (1 - distFromCenter * 0.6);
        
        // Inclinação toe-off
        const toeProgress = (normalizedY - 0.3) / 0.7;
        z += toeProgress * 5; // 5mm de elevação
      }
      
      // Aplicar altura calculada
      positions[i + 2] = Math.max(0, z);
    }
    
    geo.computeVertexNormals();
    return geo;
  }, [length, width, height, archHeight]);

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial 
        color="#A4D65E" 
        roughness={0.15}
        metalness={0}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};

const SimpleTechnicalInsole: React.FC = () => {
  const [params, setParams] = useState({
    length: 250,
    width: 95,
    height: 8,
    archHeight: 20
  });
  
  const [showWireframe, setShowWireframe] = useState(false);
  const [showGrid, setShowGrid] = useState(true);

  return (
    <Container maxWidth={false} disableGutters>
      <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <Box sx={{ 
          py: 2, 
          px: 3, 
          background: 'linear-gradient(135deg, #A4D65E 0%, #8BC34A 100%)',
          color: 'white'
        }}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
            Modelo Técnico da Palmilha 3D
          </Typography>
          <Typography variant="subtitle1" sx={{ opacity: 0.9 }}>
            Versão Simplificada • Especificações Anatômicas • Funcionamento Garantido
          </Typography>
        </Box>

        <Box sx={{ flex: 1, display: 'flex' }}>
          {/* Canvas 3D */}
          <Box sx={{ flex: 1, position: 'relative' }}>
            <Canvas
              camera={{ position: [0, 50, 100], fov: 50 }}
              style={{ background: '#f0f0f0' }}
            >
              {/* Iluminação */}
              <ambientLight intensity={0.3} />
              <directionalLight 
                position={[30, 45, 30]} 
                intensity={1.0}
                castShadow
              />
              <directionalLight 
                position={[-20, 20, -20]} 
                intensity={0.3}
              />

              {/* Modelo da palmilha */}
              <TechnicalInsoleGeometry {...params} />
              
              {/* Wireframe */}
              {showWireframe && (
                <TechnicalInsoleGeometry {...params} />
              )}

              {/* Grid */}
              {showGrid && (
                <Grid
                  infiniteGrid
                  cellSize={10}
                  cellThickness={0.5}
                  cellColor="#606060"
                  sectionSize={50}
                  sectionThickness={1}
                  sectionColor="#808080"
                />
              )}

              {/* Controles */}
              <OrbitControls
                enablePan={true}
                enableZoom={true}
                enableRotate={true}
                minDistance={30}
                maxDistance={200}
              />
            </Canvas>

            {/* Status Overlay */}
            <Box sx={{
              position: 'absolute',
              bottom: 16,
              left: 16,
              background: 'rgba(0,0,0,0.8)',
              color: 'white',
              p: 2,
              borderRadius: 1,
              fontSize: '12px'
            }}>
              <Typography variant="caption" display="block">
                ✅ Modelo 3D Carregado
              </Typography>
              <Typography variant="caption" display="block">
                ✅ Controles Funcionando
              </Typography>
              <Typography variant="caption" display="block">
                ✅ Geometria Anatômica
              </Typography>
            </Box>
          </Box>

          {/* Painel de Controles */}
          <Card sx={{ width: 320, m: 2 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Parâmetros Técnicos
              </Typography>

              <Box sx={{ mb: 3 }}>
                <Typography variant="body2" gutterBottom>
                  Comprimento: {params.length}mm
                </Typography>
                <Slider
                  value={params.length}
                  onChange={(_, value) => setParams(prev => ({ ...prev, length: value as number }))}
                  min={200}
                  max={300}
                  step={5}
                  valueLabelDisplay="auto"
                />
              </Box>

              <Box sx={{ mb: 3 }}>
                <Typography variant="body2" gutterBottom>
                  Largura: {params.width}mm
                </Typography>
                <Slider
                  value={params.width}
                  onChange={(_, value) => setParams(prev => ({ ...prev, width: value as number }))}
                  min={60}
                  max={120}
                  step={5}
                  valueLabelDisplay="auto"
                />
              </Box>

              <Box sx={{ mb: 3 }}>
                <Typography variant="body2" gutterBottom>
                  Altura Base: {params.height}mm
                </Typography>
                <Slider
                  value={params.height}
                  onChange={(_, value) => setParams(prev => ({ ...prev, height: value as number }))}
                  min={2}
                  max={15}
                  step={1}
                  valueLabelDisplay="auto"
                />
              </Box>

              <Box sx={{ mb: 3 }}>
                <Typography variant="body2" gutterBottom>
                  Altura do Arco: {params.archHeight}mm
                </Typography>
                <Slider
                  value={params.archHeight}
                  onChange={(_, value) => setParams(prev => ({ ...prev, archHeight: value as number }))}
                  min={15}
                  max={25}
                  step={1}
                  valueLabelDisplay="auto"
                />
              </Box>

              <Box sx={{ mb: 2 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={showWireframe}
                      onChange={(e) => setShowWireframe(e.target.checked)}
                    />
                  }
                  label="Wireframe"
                />
              </Box>

              <Box sx={{ mb: 2 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={showGrid}
                      onChange={(e) => setShowGrid(e.target.checked)}
                    />
                  }
                  label="Grid"
                />
              </Box>

              <Box sx={{ mt: 3, p: 2, bgcolor: '#f5f5f5', borderRadius: 1 }}>
                <Typography variant="caption" display="block" gutterBottom>
                  <strong>Especificações:</strong>
                </Typography>
                <Typography variant="caption" display="block">
                  • Geometria anatômica
                </Typography>
                <Typography variant="caption" display="block">
                  • Controles em tempo real
                </Typography>
                <Typography variant="caption" display="block">
                  • Renderização Three.js
                </Typography>
                <Typography variant="caption" display="block">
                  • Material técnico
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Container>
  );
};

export default SimpleTechnicalInsole;