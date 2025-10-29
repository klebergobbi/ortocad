import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid } from '@react-three/drei';
import * as THREE from 'three';
import {
  Box,
  Typography,
  Slider,
  Switch,
  FormControlLabel,
  RadioGroup,
  Radio,
  Checkbox,
  Tab,
  Tabs,
  useTheme,
  useMediaQuery,
  Fab,
  CircularProgress,
  Snackbar,
  Alert
} from '@mui/material';
import {
  CenterFocusStrong as CenterIcon,
  DragHandle as DragIcon
} from '@mui/icons-material';
import { SlidingPanel } from './SlidingPanel';
import { TouchControls3D } from './TouchControls3D';
import { MobileInsoleGeometry } from './MobileInsoleGeometry';

/**
 * Aplicação Mobile-First Responsiva da Palmilha 3D
 */

interface MobileInsoleParams {
  size: number;
  archHeight: number;
  thickness: number;
  metatarsalSupport: number;
  heelDepth: number;
  archCurvature: number;
}

interface VisualizationOptions {
  renderMode: 'solid' | 'wireframe' | 'both';
  showGrid: boolean;
  showTexture: boolean;
  showMeasurements: boolean;
  materialColor: string;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index }) => (
  <div role="tabpanel" hidden={value !== index}>
    {value === index && <Box sx={{ p: 2 }}>{children}</Box>}
  </div>
);

const MobileResponsiveInsole: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isLandscape = useMediaQuery('(orientation: landscape)');
  
  // Estados principais
  const [params, setParams] = useState<MobileInsoleParams>({
    size: 40,
    archHeight: 20,
    thickness: 5,
    metatarsalSupport: 3,
    heelDepth: 5,
    archCurvature: 70
  });
  
  const [visualization, setVisualization] = useState<VisualizationOptions>({
    renderMode: 'solid',
    showGrid: true,
    showTexture: false,
    showMeasurements: false,
    materialColor: '#E8D5C4'
  });
  
  // Estados do panel mobile
  const [panelState, setPanelState] = useState<'collapsed' | 'half' | 'expanded'>('collapsed');
  const [currentTab, setCurrentTab] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  
  // Refs
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controlsRef = useRef<any>(null);
  
  // Calculações automáticas
  const dimensions = useMemo(() => {
    const length = 200 + (params.size - 37) * 10;
    const width = 85 + (params.size - 37) * 2.5;
    const proportion = length / width;
    
    return { length, width, proportion };
  }, [params.size]);

  // Handlers com debounce
  const updateParams = useMemo(() => {
    let timeoutId: NodeJS.Timeout;
    return (key: keyof MobileInsoleParams, value: number) => {
      setIsLoading(true);
      clearTimeout(timeoutId);
      
      timeoutId = setTimeout(() => {
        setParams(prev => ({ ...prev, [key]: value }));
        setIsLoading(false);
        setToastMessage('Modelo atualizado');
        setShowToast(true);
      }, 300);
    };
  }, []);

  const updateVisualization = (key: keyof VisualizationOptions, value: any) => {
    setVisualization(prev => ({ ...prev, [key]: value }));
  };

  // Reset camera
  const resetCamera = () => {
    if (controlsRef.current) {
      controlsRef.current.reset();
    }
  };

  // Touch gesture handlers
  const handlePanelSwipe = (direction: 'up' | 'down') => {
    if (direction === 'up') {
      setPanelState(prev => 
        prev === 'collapsed' ? 'half' : 
        prev === 'half' ? 'expanded' : 'expanded'
      );
    } else {
      setPanelState(prev => 
        prev === 'expanded' ? 'half' : 
        prev === 'half' ? 'collapsed' : 'collapsed'
      );
    }
  };

  // Prevent page scroll during 3D interaction
  useEffect(() => {
    const preventDefault = (e: TouchEvent) => {
      if (canvasRef.current?.contains(e.target as Node)) {
        e.preventDefault();
      }
    };

    document.addEventListener('touchmove', preventDefault, { passive: false });
    return () => document.removeEventListener('touchmove', preventDefault);
  }, []);

  return (
    <Box sx={{ 
      height: '100vh', 
      width: '100vw', 
      display: 'flex',
      flexDirection: isMobile && !isLandscape ? 'column' : 'row',
      overflow: 'hidden',
      background: '#f5f5f5'
    }}>
      {/* Header Mobile */}
      {isMobile && (
        <Box sx={{
          height: '50px',
          background: 'linear-gradient(135deg, #A4D65E 0%, #8BC34A 100%)',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          px: 2,
          zIndex: 1000
        }}>
          <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '18px' }}>
            Palmilha 3D
          </Typography>
        </Box>
      )}

      {/* Desktop Header */}
      {!isMobile && (
        <Box sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '60px',
          background: 'linear-gradient(135deg, #A4D65E 0%, #8BC34A 100%)',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          px: 3,
          zIndex: 1000,
          boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
        }}>
          <Typography variant="h5" sx={{ fontWeight: 600 }}>
            Modelo Anatômico da Palmilha 3D
          </Typography>
          <Typography variant="subtitle1" sx={{ opacity: 0.9, ml: 2 }}>
            Mobile-First • Touch Optimized • Responsivo
          </Typography>
        </Box>
      )}

      {/* Área do Modelo 3D */}
      <Box sx={{
        flex: isMobile && !isLandscape ? '0 0 70vh' : 1,
        position: 'relative',
        width: isMobile && !isLandscape ? '100vw' : 
              isMobile && isLandscape ? '70vw' : '70%',
        mt: isMobile ? 0 : '60px'
      }}>
        <Canvas
          ref={canvasRef}
          camera={{ position: [0, 80, 150], fov: 45 }}
          style={{ width: '100%', height: '100%' }}
          shadows
          gl={{
            powerPreference: 'high-performance',
            antialias: true
          }}
        >
          {/* Iluminação otimizada para mobile */}
          <ambientLight intensity={0.6} />
          <directionalLight 
            position={[50, 100, 50]} 
            intensity={0.8}
            castShadow
            shadow-mapSize={isMobile ? [1024, 1024] : [2048, 2048]}
          />
          <directionalLight position={[-30, 50, -30]} intensity={0.3} />

          {/* Modelo da palmilha */}
          <group position={[0, 0, 0]}>
            {visualization.renderMode !== 'wireframe' && (
              <MobileInsoleGeometry 
                {...params} 
                showTexture={visualization.showTexture}
                materialColor={visualization.materialColor}
              />
            )}
            
            {(visualization.renderMode === 'wireframe' || visualization.renderMode === 'both') && (
              <mesh>
                <MobileInsoleGeometry 
                  {...params} 
                  showTexture={false}
                  materialColor={visualization.materialColor}
                />
                <meshBasicMaterial 
                  wireframe 
                  color="#333" 
                  opacity={visualization.renderMode === 'both' ? 0.3 : 1}
                  transparent={visualization.renderMode === 'both'}
                />
              </mesh>
            )}
          </group>

          {/* Grid */}
          {visualization.showGrid && (
            <Grid
              infiniteGrid
              cellSize={10}
              cellThickness={0.5}
              cellColor="#606060"
              sectionSize={50}
              sectionThickness={1}
              sectionColor="#808080"
              fadeDistance={isMobile ? 200 : 300}
            />
          )}

          {/* Controles 3D otimizados para touch */}
          <TouchControls3D
            ref={controlsRef}
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            minDistance={30}
            maxDistance={200}
            target={[0, 0, 0]}
            enableDamping={true}
            dampingFactor={0.05}
            rotateSpeed={isMobile ? 1.2 : 1.0}
            zoomSpeed={isMobile ? 1.2 : 1.0}
            panSpeed={isMobile ? 1.2 : 1.0}
          />

          {/* Plano para sombras */}
          <mesh 
            rotation={[-Math.PI / 2, 0, 0]} 
            position={[0, -10, 0]}
            receiveShadow
          >
            <planeGeometry args={[500, 500]} />
            <shadowMaterial opacity={0.15} />
          </mesh>
        </Canvas>

        {/* Botão centralizar flutuante */}
        <Fab
          color="primary"
          size={isMobile ? "medium" : "large"}
          onClick={resetCamera}
          sx={{
            position: 'absolute',
            bottom: 16,
            right: 16,
            backgroundColor: '#A4D65E',
            '&:hover': { backgroundColor: '#8BC34A' }
          }}
        >
          <CenterIcon />
        </Fab>

        {/* Loading indicator */}
        {isLoading && (
          <Box sx={{
            position: 'absolute',
            top: 16,
            left: 16,
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            background: 'rgba(255,255,255,0.9)',
            px: 2,
            py: 1,
            borderRadius: 1
          }}>
            <CircularProgress size={20} />
            <Typography variant="caption">Atualizando...</Typography>
          </Box>
        )}

        {/* Informações compactas mobile */}
        {isMobile && panelState === 'collapsed' && (
          <Box sx={{
            position: 'absolute',
            bottom: 80,
            left: 16,
            right: 16,
            background: 'rgba(255,255,255,0.9)',
            p: 2,
            borderRadius: 1,
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
          }}>
            <Typography variant="caption" display="block" sx={{ fontWeight: 600 }}>
              Dimensões Atuais: Tamanho: {params.size} | Comprimento: {dimensions.length.toFixed(0)}mm | Largura: {dimensions.width.toFixed(0)}mm
            </Typography>
          </Box>
        )}
      </Box>

      {/* Panel Deslizante Mobile / Sidebar Desktop */}
      {isMobile && !isLandscape ? (
        <SlidingPanel
          state={panelState}
          onStateChange={setPanelState}
          onSwipe={handlePanelSwipe}
        >
          <PanelContent
            currentTab={currentTab}
            onTabChange={setCurrentTab}
            params={params}
            onParamsChange={updateParams}
            visualization={visualization}
            onVisualizationChange={updateVisualization}
            dimensions={dimensions}
            isMobile={true}
          />
        </SlidingPanel>
      ) : (
        <Box sx={{
          width: isMobile && isLandscape ? '30vw' : '30%',
          height: '100%',
          background: 'white',
          borderLeft: '1px solid #e0e0e0',
          overflow: 'auto',
          mt: isMobile ? 0 : '60px'
        }}>
          <PanelContent
            currentTab={currentTab}
            onTabChange={setCurrentTab}
            params={params}
            onParamsChange={updateParams}
            visualization={visualization}
            onVisualizationChange={updateVisualization}
            dimensions={dimensions}
            isMobile={false}
          />
        </Box>
      )}

      {/* Toast notifications */}
      <Snackbar
        open={showToast}
        autoHideDuration={2000}
        onClose={() => setShowToast(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert severity="success" variant="filled">
          {toastMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

// Componente do conteúdo do panel
interface PanelContentProps {
  currentTab: number;
  onTabChange: (tab: number) => void;
  params: MobileInsoleParams;
  onParamsChange: (key: keyof MobileInsoleParams, value: number) => void;
  visualization: VisualizationOptions;
  onVisualizationChange: (key: keyof VisualizationOptions, value: any) => void;
  dimensions: { length: number; width: number; proportion: number };
  isMobile: boolean;
}

const PanelContent: React.FC<PanelContentProps> = ({
  currentTab,
  onTabChange,
  params,
  onParamsChange,
  visualization,
  onVisualizationChange,
  dimensions,
  isMobile
}) => {
  const sliderProps = {
    sx: {
      height: isMobile ? 44 : 'auto',
      '& .MuiSlider-thumb': {
        width: isMobile ? 24 : 20,
        height: isMobile ? 24 : 20
      }
    }
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs 
          value={currentTab} 
          onChange={(_, newValue) => onTabChange(newValue)}
          variant="fullWidth"
          sx={{
            '& .MuiTab-root': {
              minHeight: isMobile ? 48 : 'auto',
              fontSize: isMobile ? '16px' : '14px'
            }
          }}
        >
          <Tab label="Dimensões" />
          <Tab label="Anatomia" />
          <Tab label="Visualização" />
        </Tabs>
      </Box>

      {/* Tab Content */}
      <Box sx={{ flex: 1, overflow: 'auto' }}>
        {/* Tab 1 - Dimensões */}
        <TabPanel value={currentTab} index={0}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Box>
              <Typography variant="body1" gutterBottom sx={{ fontSize: isMobile ? '16px' : '14px' }}>
                Tamanho do Calçado: {params.size}
              </Typography>
              <Slider
                value={params.size}
                onChange={(_, value) => onParamsChange('size', value as number)}
                min={35}
                max={45}
                step={1}
                marks
                valueLabelDisplay="auto"
                {...sliderProps}
              />
            </Box>

            <Box>
              <Typography variant="body1" gutterBottom sx={{ fontSize: isMobile ? '16px' : '14px' }}>
                Altura do Arco: {params.archHeight}mm
              </Typography>
              <Slider
                value={params.archHeight}
                onChange={(_, value) => onParamsChange('archHeight', value as number)}
                min={10}
                max={30}
                step={1}
                valueLabelDisplay="auto"
                {...sliderProps}
              />
            </Box>

            <Box>
              <Typography variant="body1" gutterBottom sx={{ fontSize: isMobile ? '16px' : '14px' }}>
                Espessura Geral: {params.thickness}mm
              </Typography>
              <Slider
                value={params.thickness}
                onChange={(_, value) => onParamsChange('thickness', value as number)}
                min={3}
                max={10}
                step={0.5}
                valueLabelDisplay="auto"
                {...sliderProps}
              />
            </Box>

            <Box sx={{
              p: 2,
              bgcolor: '#f5f5f5',
              borderRadius: 1,
              mt: 2
            }}>
              <Typography variant="body2" gutterBottom sx={{ fontWeight: 600 }}>
                Proporção Auto-calculada:
              </Typography>
              <Typography variant="body2">
                Comprimento: {dimensions.length.toFixed(0)}mm
              </Typography>
              <Typography variant="body2">
                Largura: {dimensions.width.toFixed(0)}mm
              </Typography>
              <Typography variant="body2">
                Proporção: {dimensions.proportion.toFixed(1)}:1
              </Typography>
            </Box>
          </Box>
        </TabPanel>

        {/* Tab 2 - Anatomia */}
        <TabPanel value={currentTab} index={1}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Box>
              <Typography variant="body1" gutterBottom sx={{ fontSize: isMobile ? '16px' : '14px' }}>
                Suporte Metatarsal: {params.metatarsalSupport}mm
              </Typography>
              <Slider
                value={params.metatarsalSupport}
                onChange={(_, value) => onParamsChange('metatarsalSupport', value as number)}
                min={0}
                max={8}
                step={0.5}
                valueLabelDisplay="auto"
                {...sliderProps}
              />
            </Box>

            <Box>
              <Typography variant="body1" gutterBottom sx={{ fontSize: isMobile ? '16px' : '14px' }}>
                Profundidade do Calcanhar: {params.heelDepth}mm
              </Typography>
              <Slider
                value={params.heelDepth}
                onChange={(_, value) => onParamsChange('heelDepth', value as number)}
                min={2}
                max={10}
                step={0.5}
                valueLabelDisplay="auto"
                {...sliderProps}
              />
            </Box>

            <Box>
              <Typography variant="body1" gutterBottom sx={{ fontSize: isMobile ? '16px' : '14px' }}>
                Curvatura do Arco: {params.archCurvature}%
              </Typography>
              <Slider
                value={params.archCurvature}
                onChange={(_, value) => onParamsChange('archCurvature', value as number)}
                min={0}
                max={100}
                step={5}
                valueLabelDisplay="auto"
                {...sliderProps}
              />
            </Box>

            <Box>
              <Typography variant="body1" gutterBottom sx={{ fontSize: isMobile ? '16px' : '14px', fontWeight: 600 }}>
                Características Anatômicas:
              </Typography>
              
              {[
                'Contorno natural do pé',
                '5 depressões para dedos',
                'Arco longitudinal medial',
                'Suporte metatarsal',
                'Cava do calcanhar',
                'Bordas arredondadas'
              ].map((feature, index) => (
                <FormControlLabel
                  key={index}
                  control={
                    <Checkbox 
                      checked={true}
                      disabled
                      sx={{
                        '& .MuiSvgIcon-root': {
                          fontSize: isMobile ? 24 : 20
                        }
                      }}
                    />
                  }
                  label={
                    <Typography sx={{ fontSize: isMobile ? '16px' : '14px' }}>
                      {feature}
                    </Typography>
                  }
                  sx={{ 
                    mb: 1,
                    '& .MuiFormControlLabel-label': {
                      minHeight: isMobile ? 44 : 'auto'
                    }
                  }}
                />
              ))}
            </Box>
          </Box>
        </TabPanel>

        {/* Tab 3 - Visualização */}
        <TabPanel value={currentTab} index={2}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Box>
              <Typography variant="body1" gutterBottom sx={{ fontSize: isMobile ? '16px' : '14px', fontWeight: 600 }}>
                Modo de Renderização:
              </Typography>
              <RadioGroup
                value={visualization.renderMode}
                onChange={(e) => onVisualizationChange('renderMode', e.target.value)}
              >
                {[
                  { value: 'solid', label: 'Sólido' },
                  { value: 'wireframe', label: 'Wireframe' },
                  { value: 'both', label: 'Wireframe + Sólido' }
                ].map((option) => (
                  <FormControlLabel
                    key={option.value}
                    value={option.value}
                    control={<Radio />}
                    label={
                      <Typography sx={{ fontSize: isMobile ? '16px' : '14px' }}>
                        {option.label}
                      </Typography>
                    }
                    sx={{
                      mb: 1,
                      '& .MuiRadio-root': {
                        p: isMobile ? 1.5 : 1
                      }
                    }}
                  />
                ))}
              </RadioGroup>
            </Box>

            <Box>
              <Typography variant="body1" gutterBottom sx={{ fontSize: isMobile ? '16px' : '14px', fontWeight: 600 }}>
                Opções Visuais:
              </Typography>
              
              {[
                { key: 'showGrid', label: 'Grid de Referência' },
                { key: 'showTexture', label: 'Textura de Aderência' },
                { key: 'showMeasurements', label: 'Medidas Visíveis' }
              ].map((option) => (
                <FormControlLabel
                  key={option.key}
                  control={
                    <Switch
                      checked={visualization[option.key as keyof VisualizationOptions] as boolean}
                      onChange={(e) => onVisualizationChange(option.key as keyof VisualizationOptions, e.target.checked)}
                      sx={{
                        '& .MuiSwitch-switchBase': {
                          p: isMobile ? 1.5 : 1
                        }
                      }}
                    />
                  }
                  label={
                    <Typography sx={{ fontSize: isMobile ? '16px' : '14px' }}>
                      {option.label}
                    </Typography>
                  }
                  sx={{ 
                    mb: 1,
                    minHeight: isMobile ? 48 : 'auto'
                  }}
                />
              ))}
            </Box>

            <Box>
              <Typography variant="body1" gutterBottom sx={{ fontSize: isMobile ? '16px' : '14px' }}>
                Cor do Material: {visualization.materialColor}
              </Typography>
              <input
                type="color"
                value={visualization.materialColor}
                onChange={(e) => onVisualizationChange('materialColor', e.target.value)}
                style={{
                  width: '100%',
                  height: isMobile ? 44 : 32,
                  border: 'none',
                  borderRadius: 4,
                  cursor: 'pointer'
                }}
              />
            </Box>
          </Box>
        </TabPanel>
      </Box>
    </Box>
  );
};

export default MobileResponsiveInsole;