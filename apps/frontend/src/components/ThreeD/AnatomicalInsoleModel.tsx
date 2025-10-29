import React, { useState, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid } from '@react-three/drei';
import * as THREE from 'three';
import { Box, Typography, Container, Card, CardContent, Slider, FormControlLabel, Switch, Divider } from '@mui/material';
import { useInsoleTexture, useInsoleNormalMap } from './InsoleTexture';

/**
 * Modelo Anatômico Realista da Palmilha 3D
 * Especificações anatômicas precisas do pé humano
 */

interface AnatomicalInsoleParams {
  size: number;          // Tamanho do calçado (37-42)
  archHeight: number;    // Altura do arco (15-25mm)
  thickness: number;     // Espessura geral (3-8mm)
  metatarsalSupport: number; // Suporte metatarsal (0-5mm)
  heelDepth: number;     // Profundidade da cava do calcanhar (3-7mm)
}

// Função para criar o contorno anatômico do pé
function createFootOutline(length: number, width: number): THREE.Shape {
  const shape = new THREE.Shape();
  
  // Normalizar medidas
  const halfLength = length / 2;
  const halfWidth = width / 2;
  
  // Pontos de controle para o contorno anatômico
  // Começando do calcanhar, sentido horário
  
  // Calcanhar (posterior)
  shape.moveTo(0, -halfLength);
  
  // Curva do calcanhar
  shape.bezierCurveTo(
    -halfWidth * 0.6, -halfLength + 10,
    -halfWidth * 0.8, -halfLength + 30,
    -halfWidth * 0.85, -halfLength + 50
  );
  
  // Arco lateral (externo)
  shape.bezierCurveTo(
    -halfWidth * 0.9, -halfLength + 80,
    -halfWidth * 0.85, 0,
    -halfWidth * 0.95, halfLength * 0.3
  );
  
  // Região metatarsal lateral
  shape.bezierCurveTo(
    -halfWidth, halfLength * 0.5,
    -halfWidth, halfLength * 0.65,
    -halfWidth * 0.9, halfLength * 0.75
  );
  
  // Dedos laterais (mindinho)
  shape.bezierCurveTo(
    -halfWidth * 0.8, halfLength * 0.85,
    -halfWidth * 0.6, halfLength * 0.9,
    -halfWidth * 0.4, halfLength * 0.93
  );
  
  // Dedos centrais
  shape.bezierCurveTo(
    -halfWidth * 0.2, halfLength * 0.95,
    0, halfLength,
    halfWidth * 0.2, halfLength * 0.98
  );
  
  // Dedão (hálux)
  shape.bezierCurveTo(
    halfWidth * 0.4, halfLength * 0.96,
    halfWidth * 0.55, halfLength * 0.92,
    halfWidth * 0.65, halfLength * 0.85
  );
  
  // Região metatarsal medial
  shape.bezierCurveTo(
    halfWidth * 0.75, halfLength * 0.75,
    halfWidth * 0.8, halfLength * 0.6,
    halfWidth * 0.75, halfLength * 0.4
  );
  
  // Arco medial (interno) - mais estreito
  shape.bezierCurveTo(
    halfWidth * 0.65, halfLength * 0.2,
    halfWidth * 0.55, 0,
    halfWidth * 0.6, -halfLength + 80
  );
  
  // Volta ao calcanhar
  shape.bezierCurveTo(
    halfWidth * 0.65, -halfLength + 50,
    halfWidth * 0.5, -halfLength + 20,
    0, -halfLength
  );
  
  return shape;
}

const AnatomicalInsoleGeometry: React.FC<AnatomicalInsoleParams & { showTexture: boolean }> = ({
  size,
  archHeight,
  thickness,
  metatarsalSupport,
  heelDepth,
  showTexture
}) => {
  // Calcular dimensões baseadas no tamanho do calçado
  const length = 200 + (size - 37) * 10; // 200mm para tamanho 37, +10mm por número
  const width = 85 + (size - 37) * 2.5;  // 85mm para tamanho 37, +2.5mm por número
  
  const geometry = useMemo(() => {
    // Criar contorno do pé
    const footShape = createFootOutline(length, width);
    
    // Configurações de extrusão com profundidade variável
    const extrudeSettings = {
      steps: 2,
      depth: thickness,
      bevelEnabled: true,
      bevelThickness: 1,
      bevelSize: 2,
      bevelSegments: 8
    };
    
    // Criar geometria base
    const geo = new THREE.ExtrudeGeometry(footShape, extrudeSettings);
    
    // Aplicar modificações anatômicas
    const positions = geo.attributes.position.array as Float32Array;
    
    for (let i = 0; i < positions.length; i += 3) {
      const x = positions[i];
      const y = positions[i + 1];
      let z = positions[i + 2];
      
      // Normalizar coordenadas
      const normalizedX = x / (width / 2);
      const normalizedY = y / (length / 2);
      
      // Aplicar modificações apenas na superfície superior (z > 0)
      if (z > thickness * 0.5) {
        
        // 1. Depressões para os dedos
        if (normalizedY > 0.7) {
          // 5 depressões para os dedos
          const toePositions = [-0.7, -0.35, 0, 0.35, 0.6]; // Posições dos dedos
          const toeWidths = [0.15, 0.15, 0.15, 0.15, 0.2];  // Larguras dos dedos
          
          for (let t = 0; t < toePositions.length; t++) {
            const toeX = toePositions[t];
            const toeWidth = toeWidths[t];
            const distFromToe = Math.abs(normalizedX - toeX);
            
            if (distFromToe < toeWidth) {
              const toeFactor = 1 - (distFromToe / toeWidth);
              const toeDepth = 2 * toeFactor * (1 - Math.abs(normalizedY - 0.85) / 0.15);
              z -= toeDepth;
            }
          }
        }
        
        // 2. Arco longitudinal medial
        if (normalizedY > -0.3 && normalizedY < 0.4) {
          const archProgress = (normalizedY + 0.3) / 0.7;
          const archFactor = Math.sin(archProgress * Math.PI);
          
          // Arco mais pronunciado no lado medial (interno)
          if (normalizedX > 0.2) {
            const medialFactor = (normalizedX - 0.2) / 0.5;
            z += archHeight * archFactor * medialFactor;
          }
          
          // Depressão na cintura do pé
          if (Math.abs(normalizedX) < 0.3) {
            z -= 3 * archFactor * (1 - Math.abs(normalizedX) / 0.3);
          }
        }
        
        // 3. Suporte metatarsal
        if (normalizedY > 0.4 && normalizedY < 0.65) {
          const metFactor = 1 - Math.abs(normalizedY - 0.525) / 0.125;
          const metWidth = 1 - Math.abs(normalizedX) / 0.8;
          z += metatarsalSupport * metFactor * metWidth;
        }
        
        // 4. Cava do calcanhar
        if (normalizedY < -0.6) {
          const heelFactor = 1 - (normalizedY + 0.6) / -0.4;
          const heelRadius = 1 - Math.abs(normalizedX) / 0.6;
          z -= heelDepth * heelFactor * heelRadius;
        }
        
        // 5. Bordas arredondadas
        const edgeDist = Math.min(
          1 - Math.abs(normalizedX),
          1 - Math.abs(normalizedY)
        );
        
        if (edgeDist < 0.1) {
          const edgeFactor = edgeDist / 0.1;
          z *= 0.3 + 0.7 * edgeFactor;
        }
      }
      
      // Superfície inferior levemente convexa
      if (z < thickness * 0.5) {
        const convexity = 1 - (Math.abs(normalizedX) + Math.abs(normalizedY)) / 2;
        z -= convexity * 1.5;
      }
      
      positions[i + 2] = z;
    }
    
    // Recalcular normais para iluminação correta
    geo.computeVertexNormals();
    
    return geo;
  }, [size, archHeight, thickness, metatarsalSupport, heelDepth]);

  // Texturas
  const diffuseTexture = useInsoleTexture('#E8D5C4', 0.7);
  const normalTexture = useInsoleNormalMap();

  return (
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial 
        color={showTexture ? '#F0E6D2' : '#E8D5C4'}
        roughness={0.7}
        metalness={0}
        map={showTexture ? diffuseTexture : undefined}
        normalMap={showTexture ? normalTexture : undefined}
        normalScale={[0.5, 0.5]}
      />
    </mesh>
  );
};

const AnatomicalInsoleModel: React.FC = () => {
  const [params, setParams] = useState<AnatomicalInsoleParams>({
    size: 40,
    archHeight: 20,
    thickness: 5,
    metatarsalSupport: 3,
    heelDepth: 5
  });
  
  const [showWireframe, setShowWireframe] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [showTexture, setShowTexture] = useState(false);

  // Calcular dimensões para display
  const length = 200 + (params.size - 37) * 10;
  const width = 85 + (params.size - 37) * 2.5;

  return (
    <Container maxWidth={false} disableGutters>
      <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <Box sx={{ 
          py: 2, 
          px: 3, 
          background: 'linear-gradient(135deg, #A4D65E 0%, #8BC34A 100%)',
          color: 'white',
          boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
        }}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
            Modelo Anatômico da Palmilha 3D
          </Typography>
          <Typography variant="subtitle1" sx={{ opacity: 0.9 }}>
            Representação realista com especificações anatômicas do pé humano
          </Typography>
        </Box>

        <Box sx={{ flex: 1, display: 'flex' }}>
          {/* Canvas 3D */}
          <Box sx={{ flex: 1, position: 'relative' }}>
            <Canvas
              camera={{ position: [0, 80, 150], fov: 45 }}
              style={{ background: '#f5f5f5' }}
              shadows
            >
              {/* Iluminação ambiente */}
              <ambientLight intensity={0.5} />
              
              {/* Luz principal */}
              <directionalLight 
                position={[50, 100, 50]} 
                intensity={1.0}
                castShadow
                shadow-mapSize={[2048, 2048]}
                shadow-camera-far={500}
                shadow-camera-left={-100}
                shadow-camera-right={100}
                shadow-camera-top={100}
                shadow-camera-bottom={-100}
              />
              
              {/* Luz de preenchimento */}
              <directionalLight 
                position={[-30, 50, -30]} 
                intensity={0.3}
              />

              {/* Modelo da palmilha */}
              <group position={[0, 0, 0]}>
                <AnatomicalInsoleGeometry {...params} showTexture={showTexture} />
                
                {/* Wireframe opcional */}
                {showWireframe && (
                  <mesh>
                    <AnatomicalInsoleGeometry {...params} showTexture={false} />
                    <meshBasicMaterial wireframe color="#333" />
                  </mesh>
                )}
              </group>

              {/* Plano para sombras */}
              <mesh 
                rotation={[-Math.PI / 2, 0, 0]} 
                position={[0, -10, 0]}
                receiveShadow
              >
                <planeGeometry args={[500, 500]} />
                <shadowMaterial opacity={0.2} />
              </mesh>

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
                  fadeDistance={300}
                />
              )}

              {/* Controles */}
              <OrbitControls
                enablePan={true}
                enableZoom={true}
                enableRotate={true}
                minDistance={50}
                maxDistance={300}
                target={[0, 0, 0]}
              />
            </Canvas>

            {/* Indicadores de medidas */}
            <Box sx={{
              position: 'absolute',
              top: 16,
              left: 16,
              background: 'rgba(255,255,255,0.9)',
              p: 2,
              borderRadius: 1,
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}>
              <Typography variant="caption" display="block">
                <strong>Dimensões:</strong>
              </Typography>
              <Typography variant="caption" display="block">
                Comprimento: {length.toFixed(0)}mm
              </Typography>
              <Typography variant="caption" display="block">
                Largura: {width.toFixed(0)}mm
              </Typography>
              <Typography variant="caption" display="block">
                Proporção: {(length/width).toFixed(1)}:1
              </Typography>
            </Box>
          </Box>

          {/* Painel de Controles */}
          <Card sx={{ width: 360, m: 2, overflow: 'auto' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Parâmetros Anatômicos
              </Typography>

              <Box sx={{ mb: 3 }}>
                <Typography variant="body2" gutterBottom>
                  Tamanho do Calçado: {params.size}
                </Typography>
                <Slider
                  value={params.size}
                  onChange={(_, value) => setParams(prev => ({ ...prev, size: value as number }))}
                  min={37}
                  max={42}
                  step={1}
                  marks
                  valueLabelDisplay="auto"
                />
              </Box>

              <Divider sx={{ my: 2 }} />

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
                  color="primary"
                />
              </Box>

              <Box sx={{ mb: 3 }}>
                <Typography variant="body2" gutterBottom>
                  Espessura Geral: {params.thickness}mm
                </Typography>
                <Slider
                  value={params.thickness}
                  onChange={(_, value) => setParams(prev => ({ ...prev, thickness: value as number }))}
                  min={3}
                  max={8}
                  step={0.5}
                  valueLabelDisplay="auto"
                  color="secondary"
                />
              </Box>

              <Box sx={{ mb: 3 }}>
                <Typography variant="body2" gutterBottom>
                  Suporte Metatarsal: {params.metatarsalSupport}mm
                </Typography>
                <Slider
                  value={params.metatarsalSupport}
                  onChange={(_, value) => setParams(prev => ({ ...prev, metatarsalSupport: value as number }))}
                  min={0}
                  max={5}
                  step={0.5}
                  valueLabelDisplay="auto"
                />
              </Box>

              <Box sx={{ mb: 3 }}>
                <Typography variant="body2" gutterBottom>
                  Profundidade do Calcanhar: {params.heelDepth}mm
                </Typography>
                <Slider
                  value={params.heelDepth}
                  onChange={(_, value) => setParams(prev => ({ ...prev, heelDepth: value as number }))}
                  min={3}
                  max={7}
                  step={0.5}
                  valueLabelDisplay="auto"
                />
              </Box>

              <Divider sx={{ my: 2 }} />

              <Typography variant="body2" gutterBottom sx={{ mb: 2 }}>
                Opções de Visualização
              </Typography>

              <Box sx={{ mb: 1 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={showWireframe}
                      onChange={(e) => setShowWireframe(e.target.checked)}
                      size="small"
                    />
                  }
                  label="Wireframe"
                />
              </Box>

              <Box sx={{ mb: 1 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={showGrid}
                      onChange={(e) => setShowGrid(e.target.checked)}
                      size="small"
                    />
                  }
                  label="Grid de Referência"
                />
              </Box>

              <Box sx={{ mb: 1 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={showTexture}
                      onChange={(e) => setShowTexture(e.target.checked)}
                      size="small"
                    />
                  }
                  label="Textura de Aderência"
                />
              </Box>

              <Box sx={{ mt: 3, p: 2, bgcolor: '#f5f5f5', borderRadius: 1 }}>
                <Typography variant="caption" display="block" gutterBottom>
                  <strong>Características Anatômicas:</strong>
                </Typography>
                <Typography variant="caption" display="block">
                  ✓ Contorno natural do pé
                </Typography>
                <Typography variant="caption" display="block">
                  ✓ 5 depressões para dedos
                </Typography>
                <Typography variant="caption" display="block">
                  ✓ Arco longitudinal medial
                </Typography>
                <Typography variant="caption" display="block">
                  ✓ Suporte metatarsal
                </Typography>
                <Typography variant="caption" display="block">
                  ✓ Cava do calcanhar
                </Typography>
                <Typography variant="caption" display="block">
                  ✓ Bordas arredondadas
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Container>
  );
};

export default AnatomicalInsoleModel;