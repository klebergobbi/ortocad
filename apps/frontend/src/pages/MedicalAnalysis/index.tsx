import React, { useState } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Button,
  Card,
  CardContent,
  CardActions,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Alert,
  AlertTitle,
  LinearProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
  Avatar,
  AvatarGroup,
  Tooltip,
  Badge,
  Stack,
} from '@mui/material';
import {
  CameraAlt,
  Upload,
  Analytics,
  Assessment,
  PlayArrow,
  Pause,
  Stop,
  Save,
  Print,
  Share,
  CheckCircle,
  Warning,
  Error as ErrorIcon,
  ExpandMore,
  DirectionsWalk,
  Straighten,
  Speed,
  Timeline,
  ThreeDRotation,
  Biotech,
  Psychology,
  LocalHospital,
  Science,
  Assignment,
  Description,
  PhotoCamera,
  Videocam,
  AttachFile,
  CloudUpload,
  Download,
} from '@mui/icons-material';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid as ThreeGrid } from '@react-three/drei';
import { Line, Bar, Radar, Scatter } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip as ChartTooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  ChartTooltip,
  Legend
);

interface AnalysisResult {
  id: string;
  type: string;
  value: number;
  unit: string;
  status: 'normal' | 'warning' | 'critical';
  reference: string;
}

const MedicalAnalysis: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [selectedTab, setSelectedTab] = useState(0);
  const [analysisType, setAnalysisType] = useState('gait');
  const [isCapturing, setIsCapturing] = useState(false);
  const [openResults, setOpenResults] = useState(false);

  const steps = [
    'Seleção do Paciente',
    'Captura de Dados',
    'Processamento',
    'Análise',
    'Resultados',
  ];

  const analysisTypes = [
    { value: 'gait', label: 'Análise de Marcha', icon: <DirectionsWalk /> },
    { value: 'posture', label: 'Análise Postural', icon: <Straighten /> },
    { value: 'pressure', label: 'Baropodometria', icon: <Speed /> },
    { value: 'biomechanics', label: 'Biomecânica', icon: <Timeline /> },
  ];

  const analysisResults: AnalysisResult[] = [
    {
      id: '1',
      type: 'Cadência',
      value: 112,
      unit: 'passos/min',
      status: 'normal',
      reference: '100-130',
    },
    {
      id: '2',
      type: 'Velocidade',
      value: 1.2,
      unit: 'm/s',
      status: 'normal',
      reference: '1.0-1.4',
    },
    {
      id: '3',
      type: 'Comprimento do Passo',
      value: 58,
      unit: 'cm',
      status: 'warning',
      reference: '60-80',
    },
    {
      id: '4',
      type: 'Largura do Passo',
      value: 12,
      unit: 'cm',
      status: 'normal',
      reference: '8-15',
    },
    {
      id: '5',
      type: 'Ângulo de Pronação',
      value: 18,
      unit: 'graus',
      status: 'critical',
      reference: '5-15',
    },
    {
      id: '6',
      type: 'Tempo de Apoio',
      value: 62,
      unit: '%',
      status: 'normal',
      reference: '60-65',
    },
  ];

  // Dados para gráficos
  const pressureMapData = {
    labels: ['Antepé', 'Mediopé', 'Retropé', 'Lateral', 'Medial'],
    datasets: [
      {
        label: 'Pé Esquerdo',
        data: [65, 45, 78, 55, 60],
        backgroundColor: 'rgba(255, 99, 132, 0.5)',
        borderColor: 'rgb(255, 99, 132)',
        pointBackgroundColor: 'rgb(255, 99, 132)',
      },
      {
        label: 'Pé Direito',
        data: [70, 42, 75, 58, 62],
        backgroundColor: 'rgba(54, 162, 235, 0.5)',
        borderColor: 'rgb(54, 162, 235)',
        pointBackgroundColor: 'rgb(54, 162, 235)',
      },
    ],
  };

  const gaitCycleData = {
    labels: ['0%', '10%', '20%', '30%', '40%', '50%', '60%', '70%', '80%', '90%', '100%'],
    datasets: [
      {
        label: 'Flexão/Extensão Joelho',
        data: [0, 15, 20, 10, 5, 0, 35, 60, 40, 20, 0],
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        tension: 0.4,
      },
      {
        label: 'Flexão/Extensão Tornozelo',
        data: [0, -5, -10, -5, 0, 5, 10, 0, -15, -10, 0],
        borderColor: 'rgb(255, 206, 86)',
        backgroundColor: 'rgba(255, 206, 86, 0.2)',
        tension: 0.4,
      },
    ],
  };

  const handleNext = () => {
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const handleStartCapture = () => {
    setIsCapturing(!isCapturing);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'normal':
        return 'success';
      case 'warning':
        return 'warning';
      case 'critical':
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'normal':
        return <CheckCircle color="success" />;
      case 'warning':
        return <Warning color="warning" />;
      case 'critical':
        return <ErrorIcon color="error" />;
      default:
        return null;
    }
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
          Análise Médica
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Avaliação biomecânica e análise de marcha avançada
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Main Content */}
        <Grid item xs={12} md={8}>
          {/* Analysis Type Selection */}
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Tipo de Análise
            </Typography>
            <Grid container spacing={2}>
              {analysisTypes.map((type) => (
                <Grid item xs={12} sm={6} md={3} key={type.value}>
                  <Card
                    sx={{
                      cursor: 'pointer',
                      border: analysisType === type.value ? 2 : 1,
                      borderColor: analysisType === type.value ? 'primary.main' : 'divider',
                      transition: 'all 0.3s',
                      '&:hover': {
                        borderColor: 'primary.main',
                        transform: 'translateY(-2px)',
                      },
                    }}
                    onClick={() => setAnalysisType(type.value)}
                  >
                    <CardContent sx={{ textAlign: 'center' }}>
                      <Box sx={{ color: analysisType === type.value ? 'primary.main' : 'text.secondary' }}>
                        {React.cloneElement(type.icon, { sx: { fontSize: 40 } })}
                      </Box>
                      <Typography variant="body2" sx={{ mt: 1 }}>
                        {type.label}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Paper>

          {/* Stepper */}
          <Paper sx={{ p: 3, mb: 3 }}>
            <Stepper activeStep={activeStep} orientation="vertical">
              {steps.map((label, index) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                  <StepContent>
                    {index === 0 && (
                      <Box>
                        <FormControl fullWidth sx={{ mb: 2 }}>
                          <InputLabel>Selecione o Paciente</InputLabel>
                          <Select label="Selecione o Paciente">
                            <MenuItem value="1">João Silva Santos</MenuItem>
                            <MenuItem value="2">Maria Oliveira Costa</MenuItem>
                            <MenuItem value="3">Pedro Henrique Lima</MenuItem>
                          </Select>
                        </FormControl>
                        <Alert severity="info" sx={{ mb: 2 }}>
                          <AlertTitle>Informações do Paciente</AlertTitle>
                          João Silva Santos - 39 anos - Fascite Plantar
                        </Alert>
                      </Box>
                    )}

                    {index === 1 && (
                      <Box>
                        <Grid container spacing={2} sx={{ mb: 2 }}>
                          <Grid item xs={12} sm={4}>
                            <Button
                              fullWidth
                              variant="outlined"
                              startIcon={<PhotoCamera />}
                            >
                              Captura Estática
                            </Button>
                          </Grid>
                          <Grid item xs={12} sm={4}>
                            <Button
                              fullWidth
                              variant="outlined"
                              startIcon={<Videocam />}
                            >
                              Captura Dinâmica
                            </Button>
                          </Grid>
                          <Grid item xs={12} sm={4}>
                            <Button
                              fullWidth
                              variant="outlined"
                              startIcon={<Upload />}
                            >
                              Importar Dados
                            </Button>
                          </Grid>
                        </Grid>
                        <Box
                          sx={{
                            border: 2,
                            borderColor: isCapturing ? 'error.main' : 'divider',
                            borderStyle: 'dashed',
                            borderRadius: 2,
                            p: 4,
                            textAlign: 'center',
                            bgcolor: isCapturing ? 'error.light' : 'grey.50',
                            transition: 'all 0.3s',
                          }}
                        >
                          {isCapturing ? (
                            <>
                              <Badge badgeContent="REC" color="error" sx={{ mb: 2 }}>
                                <Videocam sx={{ fontSize: 60 }} />
                              </Badge>
                              <Typography variant="h6">Capturando...</Typography>
                              <LinearProgress sx={{ mt: 2 }} />
                            </>
                          ) : (
                            <>
                              <CameraAlt sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
                              <Typography variant="h6" color="text.secondary">
                                Área de Captura
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                Posicione o paciente e inicie a captura
                              </Typography>
                            </>
                          )}
                        </Box>
                        <Box sx={{ mt: 2, display: 'flex', gap: 1, justifyContent: 'center' }}>
                          <Button
                            variant={isCapturing ? 'outlined' : 'contained'}
                            color={isCapturing ? 'error' : 'primary'}
                            startIcon={isCapturing ? <Stop /> : <PlayArrow />}
                            onClick={handleStartCapture}
                          >
                            {isCapturing ? 'Parar' : 'Iniciar'} Captura
                          </Button>
                        </Box>
                      </Box>
                    )}

                    {index === 2 && (
                      <Box>
                        <Alert severity="info" sx={{ mb: 2 }}>
                          Processando dados capturados...
                        </Alert>
                        <LinearProgress variant="determinate" value={75} sx={{ mb: 2 }} />
                        <List>
                          <ListItem>
                            <ListItemIcon>
                              <CheckCircle color="success" />
                            </ListItemIcon>
                            <ListItemText primary="Calibração do sistema" />
                          </ListItem>
                          <ListItem>
                            <ListItemIcon>
                              <CheckCircle color="success" />
                            </ListItemIcon>
                            <ListItemText primary="Detecção de pontos anatômicos" />
                          </ListItem>
                          <ListItem>
                            <ListItemIcon>
                              <CheckCircle color="success" />
                            </ListItemIcon>
                            <ListItemText primary="Análise de movimento" />
                          </ListItem>
                          <ListItem>
                            <ListItemIcon>
                              <LinearProgress sx={{ width: 20 }} />
                            </ListItemIcon>
                            <ListItemText primary="Cálculo de parâmetros..." />
                          </ListItem>
                        </List>
                      </Box>
                    )}

                    {index === 3 && (
                      <Box>
                        <Tabs value={selectedTab} onChange={(e, v) => setSelectedTab(v)} sx={{ mb: 2 }}>
                          <Tab label="Parâmetros" />
                          <Tab label="Gráficos" />
                          <Tab label="Visualização 3D" />
                        </Tabs>

                        {selectedTab === 0 && (
                          <TableContainer>
                            <Table size="small">
                              <TableHead>
                                <TableRow>
                                  <TableCell>Parâmetro</TableCell>
                                  <TableCell>Valor</TableCell>
                                  <TableCell>Referência</TableCell>
                                  <TableCell>Status</TableCell>
                                </TableRow>
                              </TableHead>
                              <TableBody>
                                {analysisResults.map((result) => (
                                  <TableRow key={result.id}>
                                    <TableCell>{result.type}</TableCell>
                                    <TableCell>
                                      {result.value} {result.unit}
                                    </TableCell>
                                    <TableCell>{result.reference}</TableCell>
                                    <TableCell>
                                      <Chip
                                        icon={getStatusIcon(result.status)}
                                        label={result.status}
                                        color={getStatusColor(result.status)}
                                        size="small"
                                      />
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </TableContainer>
                        )}

                        {selectedTab === 1 && (
                          <Box>
                            <Typography variant="subtitle2" sx={{ mb: 2 }}>
                              Ciclo da Marcha
                            </Typography>
                            <Line data={gaitCycleData} height={100} />
                          </Box>
                        )}

                        {selectedTab === 2 && (
                          <Box sx={{ height: 300, bgcolor: 'grey.100' }}>
                            <Canvas>
                              <OrbitControls />
                              <ambientLight intensity={0.5} />
                              <directionalLight position={[10, 10, 5]} />
                              <ThreeGrid infiniteGrid />
                              <mesh>
                                <boxGeometry args={[1, 2, 0.5]} />
                                <meshStandardMaterial color="orange" />
                              </mesh>
                            </Canvas>
                          </Box>
                        )}
                      </Box>
                    )}

                    {index === 4 && (
                      <Box>
                        <Alert severity="success" sx={{ mb: 2 }}>
                          <AlertTitle>Análise Concluída</AlertTitle>
                          Foram identificadas 2 alterações que requerem atenção
                        </Alert>
                        <Grid container spacing={2}>
                          <Grid item xs={12}>
                            <Card>
                              <CardContent>
                                <Typography variant="h6" sx={{ mb: 2 }}>
                                  Diagnóstico Biomecânico
                                </Typography>
                                <List>
                                  <ListItem>
                                    <ListItemIcon>
                                      <Warning color="warning" />
                                    </ListItemIcon>
                                    <ListItemText
                                      primary="Redução do comprimento do passo"
                                      secondary="Valor abaixo do esperado para a idade"
                                    />
                                  </ListItem>
                                  <ListItem>
                                    <ListItemIcon>
                                      <ErrorIcon color="error" />
                                    </ListItemIcon>
                                    <ListItemText
                                      primary="Hiperpronação detectada"
                                      secondary="Ângulo de pronação acima de 15 graus"
                                    />
                                  </ListItem>
                                </List>
                              </CardContent>
                            </Card>
                          </Grid>
                          <Grid item xs={12}>
                            <Card>
                              <CardContent>
                                <Typography variant="h6" sx={{ mb: 2 }}>
                                  Recomendações
                                </Typography>
                                <List>
                                  <ListItem>
                                    <ListItemIcon>
                                      <Assignment />
                                    </ListItemIcon>
                                    <ListItemText primary="Palmilha ortopédica com suporte de arco médio" />
                                  </ListItem>
                                  <ListItem>
                                    <ListItemIcon>
                                      <LocalHospital />
                                    </ListItemIcon>
                                    <ListItemText primary="Fisioterapia para fortalecimento muscular" />
                                  </ListItem>
                                  <ListItem>
                                    <ListItemIcon>
                                      <Psychology />
                                    </ListItemIcon>
                                    <ListItemText primary="Reavaliação em 30 dias" />
                                  </ListItem>
                                </List>
                              </CardContent>
                            </Card>
                          </Grid>
                        </Grid>
                      </Box>
                    )}

                    <Box sx={{ mt: 2 }}>
                      <Button
                        variant="contained"
                        onClick={handleNext}
                        sx={{ mr: 1 }}
                      >
                        {index === steps.length - 1 ? 'Finalizar' : 'Próximo'}
                      </Button>
                      <Button
                        disabled={index === 0}
                        onClick={handleBack}
                      >
                        Voltar
                      </Button>
                    </Box>
                  </StepContent>
                </Step>
              ))}
            </Stepper>
          </Paper>
        </Grid>

        {/* Sidebar */}
        <Grid item xs={12} md={4}>
          {/* Quick Stats */}
          <Paper sx={{ p: 2, mb: 3 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Estatísticas Rápidas
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="primary">
                    247
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Análises Realizadas
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={6}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="success.main">
                    92%
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Taxa de Precisão
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Paper>

          {/* Pressure Map */}
          <Paper sx={{ p: 2, mb: 3 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Mapa de Pressão
            </Typography>
            <Radar data={pressureMapData} height={200} />
          </Paper>

          {/* Recent Analyses */}
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Análises Recentes
            </Typography>
            <List>
              <ListItem>
                <ListItemIcon>
                  <Avatar sx={{ width: 32, height: 32 }}>JS</Avatar>
                </ListItemIcon>
                <ListItemText
                  primary="João Silva"
                  secondary="Marcha - Hoje, 14:00"
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <Avatar sx={{ width: 32, height: 32 }}>MO</Avatar>
                </ListItemIcon>
                <ListItemText
                  primary="Maria Oliveira"
                  secondary="Postura - Hoje, 10:30"
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <Avatar sx={{ width: 32, height: 32 }}>PH</Avatar>
                </ListItemIcon>
                <ListItemText
                  primary="Pedro Henrique"
                  secondary="Baropodometria - Ontem"
                />
              </ListItem>
            </List>
            <Button fullWidth sx={{ mt: 1 }}>
              Ver Todas
            </Button>
          </Paper>

          {/* Actions */}
          <Paper sx={{ p: 2, mt: 3 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Ações Rápidas
            </Typography>
            <Stack spacing={1}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<Save />}
              >
                Salvar Análise
              </Button>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<Print />}
              >
                Imprimir Relatório
              </Button>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<Share />}
              >
                Compartilhar
              </Button>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<Download />}
              >
                Exportar Dados
              </Button>
            </Stack>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default MedicalAnalysis;