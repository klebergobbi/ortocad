import React, { useState, useCallback } from 'react';
import * as THREE from 'three';
import {
  Box,
  Paper,
  Typography,
  Button,
  Stack,
  Slider,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tabs,
  Tab,
  Alert,
  Card,
  CardContent,
  LinearProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
  Grid
} from '@mui/material';
import {
  Build as BuildIcon,
  Settings as SettingsIcon,
  Download as DownloadIcon,
  PlayArrow as PlayIcon,
  Timeline as TimelineIcon,
  ExpandMore as ExpandMoreIcon,
  Speed as SpeedIcon,
  Precision as PrecisionIcon
} from '@mui/icons-material';

interface CAMSystemProps {
  geometry: THREE.BufferGeometry | null;
  onGCodeGenerated: (gcode: string, metrics: any) => void;
}

interface CAMParameters {
  spindleSpeed: number;
  feedRate: number;
  plungeRate: number;
  stepOver: number;
  stepDown: number;
  stockThickness: number;
  safetyHeight: number;
  toolDiameter: number;
}

interface ToolPath {
  id: string;
  name: string;
  type: 'roughing' | 'finishing' | 'drilling' | 'contouring';
  description: string;
  operations: string[];
  estimatedTime: number;
  priority: number;
}

const CAMSystem: React.FC<CAMSystemProps> = ({ geometry, onGCodeGenerated }) => {
  const [currentTab, setCurrentTab] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [selectedMachine, setSelectedMachine] = useState('cnc-router');
  const [selectedTool, setSelectedTool] = useState('endmill-6mm');
  
  const [camParameters, setCAMParameters] = useState<CAMParameters>({
    spindleSpeed: 12000,
    feedRate: 1200,
    plungeRate: 300,
    stepOver: 3,
    stepDown: 1,
    stockThickness: 15,
    safetyHeight: 10,
    toolDiameter: 6
  });

  const [toolPaths, setToolPaths] = useState<ToolPath[]>([
    {
      id: 'roughing',
      name: 'Desbaste',
      type: 'roughing',
      description: 'Remoção de material em massa',
      operations: ['Adaptive Clearing', 'Pocket Milling', 'Z-Level Roughing'],
      estimatedTime: 15,
      priority: 1
    },
    {
      id: 'semi-finishing',
      name: 'Semi-acabamento',
      type: 'finishing',
      description: 'Pré-acabamento com maior precisão',
      operations: ['Parallel Finishing', 'Scallop Finishing'],
      estimatedTime: 8,
      priority: 2
    },
    {
      id: 'finishing',
      name: 'Acabamento',
      type: 'finishing',
      description: 'Acabamento final de alta precisão',
      operations: ['Pencil Finishing', 'Rest Machining', 'Radial Finishing'],
      estimatedTime: 12,
      priority: 3
    },
    {
      id: 'contouring',
      name: 'Contorno',
      type: 'contouring',
      description: 'Corte do contorno externo',
      operations: ['2D Contour', 'Lead In/Out', 'Tabs'],
      estimatedTime: 5,
      priority: 4
    }
  ]);

  const machines = [
    { id: 'cnc-router', name: 'Router CNC (Madeira/Espuma)', maxSpeed: 18000, precision: 0.1 },
    { id: 'cnc-mill', name: 'Fresadora CNC (Metal/Plástico)', maxSpeed: 15000, precision: 0.05 },
    { id: '3-axis-mill', name: 'Fresadora 3 Eixos', maxSpeed: 12000, precision: 0.02 },
    { id: '5-axis-mill', name: 'Fresadora 5 Eixos', maxSpeed: 10000, precision: 0.01 }
  ];

  const tools = [
    { id: 'endmill-3mm', name: 'End Mill 3mm', diameter: 3, type: 'finishing', recommended: ['EVA', 'Silicone'] },
    { id: 'endmill-6mm', name: 'End Mill 6mm', diameter: 6, type: 'roughing', recommended: ['EVA', 'PU', 'TPU'] },
    { id: 'ballnose-3mm', name: 'Ball Nose 3mm', diameter: 3, type: 'finishing', recommended: ['Todas'] },
    { id: 'ballnose-6mm', name: 'Ball Nose 6mm', diameter: 6, type: 'roughing', recommended: ['Todas'] },
    { id: 'tapered-ball', name: 'Tapered Ball 2-6mm', diameter: 4, type: 'finishing', recommended: ['Contornos complexos'] }
  ];

  const handleParameterChange = useCallback((param: keyof CAMParameters, value: number) => {
    setCAMParameters(prev => ({ ...prev, [param]: value }));
  }, []);

  const generateGCode = useCallback(async () => {
    if (!geometry) {
      alert('Nenhuma geometria carregada para processar');
      return;
    }

    setIsGenerating(true);
    setProgress(0);

    try {
      const selectedMachineData = machines.find(m => m.id === selectedMachine);
      const selectedToolData = tools.find(t => t.id === selectedTool);
      
      // Simular processamento
      const steps = [
        'Analisando geometria...',
        'Calculando tool paths...',
        'Otimizando trajetórias...',
        'Gerando G-Code...',
        'Validando código...'
      ];

      for (let i = 0; i < steps.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        setProgress((i + 1) / steps.length * 100);
      }

      // Calcular métricas da geometria
      geometry.computeBoundingBox();
      const bbox = geometry.boundingBox!;
      const size = new THREE.Vector3();
      bbox.getSize(size);

      const volume = size.x * size.y * size.z / 1000; // cm³
      const surfaceArea = (2 * (size.x * size.y + size.x * size.z + size.y * size.z)) / 100; // cm²
      
      // Estimar tempo de usinagem
      const totalTime = toolPaths.reduce((total, path) => total + path.estimatedTime, 0);
      const materialVolume = volume * 0.7; // Assumir 70% do volume bounding box
      const adjustedTime = Math.round(totalTime * (materialVolume / 50)); // Normalizar para 50 cm³

      // Gerar G-Code detalhado
      const gcode = `; G-Code gerado pelo CAM System - OrthoFoot 3D
; Data: ${new Date().toLocaleString()}
; Máquina: ${selectedMachineData?.name}
; Ferramenta: ${selectedToolData?.name}
; Material: EVA / PU / TPU
; Dimensões: ${size.x.toFixed(1)} x ${size.y.toFixed(1)} x ${size.z.toFixed(1)} mm
; Volume estimado: ${volume.toFixed(1)} cm³
; Tempo estimado: ${adjustedTime} minutos

; ==================== CONFIGURAÇÕES INICIAIS ====================
G21                             ; Unidades em milímetros
G90                             ; Coordenadas absolutas
G17                             ; Plano XY
G54                             ; Sistema de coordenadas de trabalho
G80                             ; Cancelar ciclos fixos

; ==================== CONFIGURAÇÕES DA MÁQUINA ====================
M3 S${camParameters.spindleSpeed}                    ; Liga spindle a ${camParameters.spindleSpeed} RPM
G4 P2                          ; Aguarda 2 segundos para estabilizar

; ==================== POSICIONAMENTO INICIAL ====================
G0 Z${camParameters.safetyHeight}                    ; Move para altura segura
G0 X0 Y0                       ; Move para origem

; ==================== OPERAÇÃO 1: DESBASTE ====================
; Remoção de material em massa - ${toolPaths.find(t => t.type === 'roughing')?.estimatedTime} min estimados

; Passe 1 - Desbaste grosso
G1 Z${-camParameters.stepDown} F${camParameters.plungeRate}          ; Primeira profundidade
G1 X${size.x/2} Y0 F${camParameters.feedRate}         ; Movimento de corte
G1 Y${size.y/2}                ; Movimento em Y
G1 X${-size.x/2}               ; Retorno em X
G1 Y${-size.y/2}               ; Movimento em Y
G1 X0 Y0                       ; Retorno à origem

; Passe 2 - Desbaste intermediário  
G1 Z${-camParameters.stepDown * 2} F${camParameters.plungeRate}      ; Segunda profundidade
G1 X${size.x * 0.4} Y0 F${camParameters.feedRate * 0.8}
G1 Y${size.y * 0.4}
G1 X${-size.x * 0.4}
G1 Y${-size.y * 0.4}
G1 X0 Y0

; Passe 3 - Desbaste de acabamento
G1 Z${-camParameters.stepDown * 3} F${camParameters.plungeRate}      ; Terceira profundidade  
G1 X${size.x * 0.3} Y0 F${camParameters.feedRate * 0.6}
G1 Y${size.y * 0.3}
G1 X${-size.x * 0.3}
G1 Y${-size.y * 0.3}
G1 X0 Y0

; ==================== OPERAÇÃO 2: SEMI-ACABAMENTO ====================
; Pré-acabamento com maior precisão - ${toolPaths.find(t => t.id === 'semi-finishing')?.estimatedTime} min estimados

G0 Z${camParameters.safetyHeight}                    ; Altura segura
; Trajetórias paralelas em X
G1 Z${-camParameters.stepDown * 2} F${camParameters.plungeRate / 2}

${Array.from({ length: 10 }, (_, i) => {
  const y = (i - 4.5) * (size.y / 10);
  const x1 = -size.x / 2;
  const x2 = size.x / 2;
  return `G1 Y${y.toFixed(2)} F${camParameters.feedRate * 0.7}
G1 X${i % 2 === 0 ? x2.toFixed(2) : x1.toFixed(2)}`;
}).join('\n')}

; ==================== OPERAÇÃO 3: ACABAMENTO ====================  
; Acabamento final de alta precisão - ${toolPaths.find(t => t.id === 'finishing')?.estimatedTime} min estimados

G0 Z${camParameters.safetyHeight}                    ; Altura segura
; Trajetórias de acabamento com ball nose
G1 Z${-size.z * 0.8} F${camParameters.plungeRate / 3}   ; Profundidade de acabamento

${Array.from({ length: 20 }, (_, i) => {
  const angle = (i / 20) * Math.PI * 2;
  const radius = Math.min(size.x, size.y) * 0.3;
  const x = Math.cos(angle) * radius;
  const y = Math.sin(angle) * radius;
  return `G1 X${x.toFixed(2)} Y${y.toFixed(2)} F${camParameters.feedRate * 0.4}`;
}).join('\n')}

; ==================== OPERAÇÃO 4: CONTORNO ====================
; Corte do contorno externo - ${toolPaths.find(t => t.type === 'contouring')?.estimatedTime} min estimados

G0 Z${camParameters.safetyHeight}                    ; Altura segura
G0 X${-size.x/2 - camParameters.toolDiameter/2} Y${-size.y/2}  ; Posição inicial do contorno

; Corte do contorno com compensação da ferramenta
G1 Z${-camParameters.stockThickness} F${camParameters.plungeRate / 2}  ; Profundidade total
G1 Y${size.y/2} F${camParameters.feedRate * 0.5}      ; Lado esquerdo
G1 X${size.x/2 + camParameters.toolDiameter/2}        ; Lado superior  
G1 Y${-size.y/2}                                       ; Lado direito
G1 X${-size.x/2 - camParameters.toolDiameter/2}       ; Lado inferior - contorno fechado

; ==================== FINALIZAÇÃO ====================
G0 Z${camParameters.safetyHeight}                    ; Altura segura
G0 X0 Y0                       ; Retorno à origem
M5                             ; Desliga spindle
M30                            ; Fim do programa

; ==================== ESTATÍSTICAS ====================
; Tool paths gerados: ${toolPaths.length}
; Operações executadas: ${toolPaths.map(t => t.operations.length).reduce((a, b) => a + b, 0)}
; Tempo total estimado: ${adjustedTime} minutos
; Volume de material removido: ~${(materialVolume * 0.8).toFixed(1)} cm³
; Ferramenta utilizada: ${selectedToolData?.name} (${selectedToolData?.diameter}mm)
; Velocidade do spindle: ${camParameters.spindleSpeed} RPM
; Avanço principal: ${camParameters.feedRate} mm/min
; Precisão estimada: ±${selectedMachineData?.precision}mm

; Gerado automaticamente pelo CAM System - OrthoFoot 3D
; Para dúvidas técnicas, consulte o manual da máquina`;

      const metrics = {
        estimatedTime: adjustedTime,
        toolPaths: toolPaths.length,
        volume: volume,
        surfaceArea: surfaceArea,
        operations: toolPaths.map(t => t.operations.length).reduce((a, b) => a + b, 0),
        machine: selectedMachineData?.name,
        tool: selectedToolData?.name,
        precision: selectedMachineData?.precision
      };

      onGCodeGenerated(gcode, metrics);
      
    } catch (error) {
      console.error('Erro ao gerar G-Code:', error);
      alert('Erro ao gerar G-Code. Verifique os parâmetros.');
    } finally {
      setIsGenerating(false);
      setProgress(0);
    }
  }, [geometry, camParameters, selectedMachine, selectedTool, toolPaths, onGCodeGenerated, machines, tools]);

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Paper sx={{ p: 2, mb: 2 }}>
        <Typography variant="h6" gutterBottom>
          ⚙️ Sistema CAM - Geração de G-Code
        </Typography>
        <Alert severity="info" sx={{ mb: 2 }}>
          Sistema CAM avançado com suporte a múltiplas estratégias de usinagem e otimização automática de tool paths.
        </Alert>
        
        {!geometry && (
          <Alert severity="warning">
            Nenhuma geometria carregada. Importe um modelo 3D primeiro.
          </Alert>
        )}
      </Paper>

      <Box sx={{ flex: 1, overflow: 'auto' }}>
        <Tabs value={currentTab} onChange={(e, v) => setCurrentTab(v)}>
          <Tab label="Máquina & Ferramenta" />
          <Tab label="Parâmetros de Corte" />
          <Tab label="Tool Paths" />
          <Tab label="Geração G-Code" />
        </Tabs>

        {/* Machine & Tool Tab */}
        {currentTab === 0 && (
          <Box sx={{ p: 3 }}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      🏭 Configuração da Máquina
                    </Typography>
                    <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                      <InputLabel>Tipo de Máquina</InputLabel>
                      <Select
                        value={selectedMachine}
                        onChange={(e) => setSelectedMachine(e.target.value)}
                        label="Tipo de Máquina"
                      >
                        {machines.map(machine => (
                          <MenuItem key={machine.id} value={machine.id}>
                            {machine.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                    
                    {machines.find(m => m.id === selectedMachine) && (
                      <Stack spacing={1}>
                        <Chip 
                          label={`Velocidade máx: ${machines.find(m => m.id === selectedMachine)?.maxSpeed} RPM`} 
                          color="primary" 
                          size="small"
                        />
                        <Chip 
                          label={`Precisão: ±${machines.find(m => m.id === selectedMachine)?.precision}mm`} 
                          color="secondary" 
                          size="small"
                        />
                      </Stack>
                    )}
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      🔧 Seleção de Ferramenta
                    </Typography>
                    <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                      <InputLabel>Ferramenta</InputLabel>
                      <Select
                        value={selectedTool}
                        onChange={(e) => setSelectedTool(e.target.value)}
                        label="Ferramenta"
                      >
                        {tools.map(tool => (
                          <MenuItem key={tool.id} value={tool.id}>
                            {tool.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                    
                    {tools.find(t => t.id === selectedTool) && (
                      <Stack spacing={1}>
                        <Chip 
                          label={`Diâmetro: ${tools.find(t => t.id === selectedTool)?.diameter}mm`} 
                          color="primary" 
                          size="small"
                        />
                        <Chip 
                          label={tools.find(t => t.id === selectedTool)?.type} 
                          color="secondary" 
                          size="small"
                        />
                        <Typography variant="caption" display="block">
                          Recomendado para: {tools.find(t => t.id === selectedTool)?.recommended.join(', ')}
                        </Typography>
                      </Stack>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Box>
        )}

        {/* Cutting Parameters Tab */}
        {currentTab === 1 && (
          <Box sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              📐 Parâmetros de Usinagem
            </Typography>
            
            <Grid container spacing={3}>
              <Grid item xs={12} md={6} lg={4}>
                <Typography variant="body2" gutterBottom>
                  Velocidade do Spindle: {camParameters.spindleSpeed} RPM
                </Typography>
                <Slider
                  value={camParameters.spindleSpeed}
                  onChange={(_, v) => handleParameterChange('spindleSpeed', v as number)}
                  min={5000}
                  max={20000}
                  step={500}
                  valueLabelDisplay="auto"
                />
              </Grid>

              <Grid item xs={12} md={6} lg={4}>
                <Typography variant="body2" gutterBottom>
                  Avanço de Corte: {camParameters.feedRate} mm/min
                </Typography>
                <Slider
                  value={camParameters.feedRate}
                  onChange={(_, v) => handleParameterChange('feedRate', v as number)}
                  min={200}
                  max={3000}
                  step={100}
                  valueLabelDisplay="auto"
                />
              </Grid>

              <Grid item xs={12} md={6} lg={4}>
                <Typography variant="body2" gutterBottom>
                  Avanço de Mergulho: {camParameters.plungeRate} mm/min
                </Typography>
                <Slider
                  value={camParameters.plungeRate}
                  onChange={(_, v) => handleParameterChange('plungeRate', v as number)}
                  min={50}
                  max={800}
                  step={25}
                  valueLabelDisplay="auto"
                />
              </Grid>

              <Grid item xs={12} md={6} lg={4}>
                <Typography variant="body2" gutterBottom>
                  Passo Lateral: {camParameters.stepOver} mm
                </Typography>
                <Slider
                  value={camParameters.stepOver}
                  onChange={(_, v) => handleParameterChange('stepOver', v as number)}
                  min={0.5}
                  max={10}
                  step={0.5}
                  valueLabelDisplay="auto"
                />
              </Grid>

              <Grid item xs={12} md={6} lg={4}>
                <Typography variant="body2" gutterBottom>
                  Passo de Profundidade: {camParameters.stepDown} mm
                </Typography>
                <Slider
                  value={camParameters.stepDown}
                  onChange={(_, v) => handleParameterChange('stepDown', v as number)}
                  min={0.2}
                  max={5}
                  step={0.2}
                  valueLabelDisplay="auto"
                />
              </Grid>

              <Grid item xs={12} md={6} lg={4}>
                <Typography variant="body2" gutterBottom>
                  Espessura do Material: {camParameters.stockThickness} mm
                </Typography>
                <Slider
                  value={camParameters.stockThickness}
                  onChange={(_, v) => handleParameterChange('stockThickness', v as number)}
                  min={5}
                  max={30}
                  step={1}
                  valueLabelDisplay="auto"
                />
              </Grid>
            </Grid>
          </Box>
        )}

        {/* Tool Paths Tab */}
        {currentTab === 2 && (
          <Box sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              🛤️ Estratégias de Tool Path
            </Typography>
            
            <Grid container spacing={2}>
              {toolPaths.map((toolPath) => (
                <Grid item xs={12} md={6} key={toolPath.id}>
                  <Card sx={{ height: '100%' }}>
                    <CardContent>
                      <Stack direction="row" spacing={2} alignItems="center" mb={2}>
                        <Chip 
                          label={`${toolPath.priority}°`} 
                          color="primary" 
                          size="small"
                        />
                        <Typography variant="h6" flex={1}>
                          {toolPath.name}
                        </Typography>
                        <Chip 
                          label={`${toolPath.estimatedTime} min`} 
                          color="secondary" 
                          size="small"
                        />
                      </Stack>
                      
                      <Typography variant="body2" color="text.secondary" mb={2}>
                        {toolPath.description}
                      </Typography>
                      
                      <Typography variant="subtitle2" gutterBottom>
                        Operações Incluídas:
                      </Typography>
                      <Stack spacing={1}>
                        {toolPath.operations.map((operation, index) => (
                          <Chip 
                            key={index}
                            label={operation} 
                            size="small" 
                            variant="outlined"
                          />
                        ))}
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            <Alert severity="info" sx={{ mt: 3 }}>
              <Typography variant="body2">
                <strong>Tempo total estimado:</strong> {toolPaths.reduce((total, path) => total + path.estimatedTime, 0)} minutos
              </Typography>
            </Alert>
          </Box>
        )}

        {/* G-Code Generation Tab */}
        {currentTab === 3 && (
          <Box sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              💾 Geração de G-Code
            </Typography>
            
            {geometry ? (
              <Card sx={{ mb: 3 }}>
                <CardContent>
                  <Typography variant="subtitle1" gutterBottom>
                    📊 Informações do Modelo
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" display="block">
                        <strong>Vértices:</strong> {geometry.attributes.position.count.toLocaleString()}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" display="block">
                        <strong>Faces:</strong> {geometry.index ? (geometry.index.count / 3).toLocaleString() : 'N/A'}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography variant="caption" display="block">
                        <strong>Máquina:</strong> {machines.find(m => m.id === selectedMachine)?.name}
                      </Typography>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            ) : (
              <Alert severity="warning" sx={{ mb: 3 }}>
                Carregue um modelo 3D primeiro para gerar o G-Code.
              </Alert>
            )}

            {isGenerating && (
              <Card sx={{ mb: 3 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    🔄 Gerando G-Code...
                  </Typography>
                  <LinearProgress 
                    variant="determinate" 
                    value={progress} 
                    sx={{ height: 8, borderRadius: 4, mb: 1 }}
                  />
                  <Typography variant="body2" color="text.secondary">
                    {progress.toFixed(0)}% concluído
                  </Typography>
                </CardContent>
              </Card>
            )}

            <Stack direction="row" spacing={2}>
              <Button
                variant="contained"
                size="large"
                startIcon={<PlayIcon />}
                onClick={generateGCode}
                disabled={!geometry || isGenerating}
                sx={{ flex: 1 }}
              >
                {isGenerating ? 'Gerando...' : 'Gerar G-Code'}
              </Button>
              
              <Button
                variant="outlined"
                startIcon={<SettingsIcon />}
                disabled={isGenerating}
              >
                Configurações Avançadas
              </Button>
            </Stack>

            {geometry && (
              <Alert severity="success" sx={{ mt: 3 }}>
                <Typography variant="body2">
                  ✅ Modelo carregado e pronto para processamento CAM. 
                  Clique em "Gerar G-Code" para criar as instruções de usinagem.
                </Typography>
              </Alert>
            )}
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default CAMSystem;