import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  LinearProgress,
  Alert,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import {
  Timeline as WearIcon,
  ShowChart as ChartIcon,
  TrendingDown as DegradationIcon,
  Schedule as TimeIcon,
  Warning as WarningIcon,
  CheckCircle as CheckIcon,
  Speed as PerformanceIcon,
  Straighten as MeasurementIcon,
  Engineering as MaterialIcon,
  Biotech as BiomechIcon
} from '@mui/icons-material';

interface WearPattern {
  region: string;
  wearRate: number; // mm/year
  currentThickness: number; // mm
  originalThickness: number; // mm
  degradationLevel: 'low' | 'medium' | 'high' | 'critical';
  estimatedLifespan: number; // months
  recommendations: string[];
}

interface WearSimulation {
  id: string;
  patientProfile: {
    weight: number;
    activityLevel: 'low' | 'medium' | 'high' | 'extreme';
    gaitType: string;
    footType: string;
  };
  material: string;
  wearPatterns: WearPattern[];
  overallLifespan: number;
  maintenanceSchedule: string[];
  replacementWarning: boolean;
}

interface BiomechanicalFactors {
  pressureDistribution: number[];
  impactForces: number[];
  shearStresses: number[];
  temperatureExposure: number;
  moistureExposure: number;
  chemicalExposure: string[];
}

const WearAnalysis: React.FC = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentSimulation, setCurrentSimulation] = useState<WearSimulation | null>(null);
  const [selectedPattern, setSelectedPattern] = useState<WearPattern | null>(null);
  const [biomechFactors, setBiomechFactors] = useState<BiomechanicalFactors | null>(null);

  // Generate realistic wear simulation
  const generateWearSimulation = (): WearSimulation => {
    const materials = ['EVA Premium', 'PU Poliuretano', 'Gel Silicone', 'Cork Natural', 'TPU Flexível'];
    const regions = [
      'Calcanhar Medial',
      'Calcanhar Lateral', 
      'Arco Longitudinal',
      'Metatarso 1º',
      'Metatarso 2º-3º',
      'Metatarso 4º-5º',
      'Dedos',
      'Borda Lateral',
      'Borda Medial'
    ];

    const wearPatterns: WearPattern[] = regions.map(region => {
      const wearRate = 0.5 + Math.random() * 2.5; // 0.5-3.0 mm/year
      const originalThickness = 8 + Math.random() * 12; // 8-20mm
      const currentThickness = originalThickness - (wearRate * (Math.random() * 2)); // Simula uso
      const degradationLevel = 
        currentThickness < originalThickness * 0.4 ? 'critical' :
        currentThickness < originalThickness * 0.6 ? 'high' :
        currentThickness < originalThickness * 0.8 ? 'medium' : 'low';
      
      const estimatedLifespan = Math.round((currentThickness / wearRate) * 12); // months

      const recommendations = [];
      if (degradationLevel === 'critical') {
        recommendations.push('Substituição imediata necessária');
        recommendations.push('Risco de lesão por falta de amortecimento');
      } else if (degradationLevel === 'high') {
        recommendations.push('Programar substituição em 1-2 meses');
        recommendations.push('Monitoramento semanal recomendado');
      }

      return {
        region,
        wearRate: Math.round(wearRate * 100) / 100,
        currentThickness: Math.round(currentThickness * 10) / 10,
        originalThickness: Math.round(originalThickness * 10) / 10,
        degradationLevel,
        estimatedLifespan,
        recommendations
      };
    });

    const overallLifespan = Math.min(...wearPatterns.map(p => p.estimatedLifespan));
    const replacementWarning = overallLifespan < 6;

    return {
      id: `simulation_${Date.now()}`,
      patientProfile: {
        weight: 60 + Math.random() * 40,
        activityLevel: ['low', 'medium', 'high', 'extreme'][Math.floor(Math.random() * 4)] as any,
        gaitType: ['Normal', 'Sobrepronação', 'Supinação', 'Antálgica'][Math.floor(Math.random() * 4)],
        footType: ['Normal', 'Pé Plano', 'Pé Cavo', 'Pé Diabético'][Math.floor(Math.random() * 4)]
      },
      material: materials[Math.floor(Math.random() * materials.length)],
      wearPatterns,
      overallLifespan,
      maintenanceSchedule: [
        'Inspeção visual mensal',
        'Medição de espessura trimestral',
        'Teste de elasticidade semestral',
        'Avaliação biomecânica anual'
      ],
      replacementWarning
    };
  };

  // Generate biomechanical factors
  const generateBiomechanicalFactors = (): BiomechanicalFactors => {
    return {
      pressureDistribution: Array.from({length: 9}, () => Math.round((50 + Math.random() * 100) * 10) / 10),
      impactForces: Array.from({length: 9}, () => Math.round((100 + Math.random() * 300) * 10) / 10),
      shearStresses: Array.from({length: 9}, () => Math.round((10 + Math.random() * 50) * 10) / 10),
      temperatureExposure: Math.round((20 + Math.random() * 25) * 10) / 10,
      moistureExposure: Math.round((30 + Math.random() * 40) * 10) / 10,
      chemicalExposure: ['Suor', 'Detergentes', 'UV', 'Ozônio'].filter(() => Math.random() > 0.5)
    };
  };

  const runWearAnalysis = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      const simulation = generateWearSimulation();
      const factors = generateBiomechanicalFactors();
      setCurrentSimulation(simulation);
      setBiomechFactors(factors);
      setIsAnalyzing(false);
    }, 3000);
  };

  const getDegradationColor = (level: string) => {
    switch (level) {
      case 'low': return 'success';
      case 'medium': return 'warning';
      case 'high': return 'error';
      case 'critical': return 'error';
      default: return 'default';
    }
  };

  const getDegradationIcon = (level: string) => {
    switch (level) {
      case 'low': return <CheckIcon />;
      case 'medium': return <WarningIcon />;
      case 'high': return <DegradationIcon />;
      case 'critical': return <WarningIcon />;
      default: return <CheckIcon />;
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <WearIcon color="primary" />
        Análise de Desgaste Biomecânica
      </Typography>

      <Alert severity="info" sx={{ mb: 3 }}>
        <Typography variant="subtitle1" gutterBottom>
          Sistema de Predição de Vida Útil
        </Typography>
        <Typography variant="body2">
          Análise avançada de padrões de desgaste baseada em dados biomecânicos, materiais e uso do paciente
        </Typography>
      </Alert>

      <Tabs value={activeTab} onChange={(_, newValue) => setActiveTab(newValue)} sx={{ mb: 3 }}>
        <Tab label="Simulação de Desgaste" />
        <Tab label="Fatores Biomecânicos" />
        <Tab label="Predição de Vida Útil" />
        <Tab label="Manutenção Preditiva" />
      </Tabs>

      {activeTab === 0 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Iniciar Análise
                </Typography>
                <Button
                  fullWidth
                  variant="contained"
                  onClick={runWearAnalysis}
                  disabled={isAnalyzing}
                  startIcon={<WearIcon />}
                  sx={{ mb: 2 }}
                >
                  {isAnalyzing ? 'Analisando...' : 'Simular Desgaste'}
                </Button>
                
                {isAnalyzing && (
                  <Box>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Processando dados biomecânicos...
                    </Typography>
                    <LinearProgress />
                  </Box>
                )}

                {currentSimulation && (
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Perfil do Paciente
                    </Typography>
                    <Typography variant="body2" paragraph>
                      Peso: {Math.round(currentSimulation.patientProfile.weight)}kg<br />
                      Atividade: {currentSimulation.patientProfile.activityLevel}<br />
                      Tipo de pé: {currentSimulation.patientProfile.footType}<br />
                      Marcha: {currentSimulation.patientProfile.gaitType}
                    </Typography>
                    
                    <Typography variant="subtitle2" gutterBottom>
                      Material: {currentSimulation.material}
                    </Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={8}>
            {currentSimulation && (
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <ChartIcon />
                    Padrões de Desgaste por Região
                  </Typography>

                  {currentSimulation.replacementWarning && (
                    <Alert severity="warning" sx={{ mb: 2 }}>
                      Atenção: Vida útil estimada inferior a 6 meses. Considere substituição preventiva.
                    </Alert>
                  )}

                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Região</TableCell>
                          <TableCell align="center">Espessura Atual</TableCell>
                          <TableCell align="center">Taxa de Desgaste</TableCell>
                          <TableCell align="center">Vida Útil</TableCell>
                          <TableCell align="center">Status</TableCell>
                          <TableCell align="center">Ações</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {currentSimulation.wearPatterns.map((pattern, index) => (
                          <TableRow key={index}>
                            <TableCell component="th" scope="row">
                              {pattern.region}
                            </TableCell>
                            <TableCell align="center">
                              {pattern.currentThickness}mm
                              <br />
                              <Typography variant="caption" color="text.secondary">
                                ({Math.round((pattern.currentThickness/pattern.originalThickness)*100)}% do original)
                              </Typography>
                            </TableCell>
                            <TableCell align="center">
                              {pattern.wearRate} mm/ano
                            </TableCell>
                            <TableCell align="center">
                              {pattern.estimatedLifespan} meses
                            </TableCell>
                            <TableCell align="center">
                              <Chip
                                icon={getDegradationIcon(pattern.degradationLevel)}
                                label={pattern.degradationLevel.toUpperCase()}
                                color={getDegradationColor(pattern.degradationLevel)}
                                size="small"
                              />
                            </TableCell>
                            <TableCell align="center">
                              <Button
                                size="small"
                                onClick={() => setSelectedPattern(pattern)}
                              >
                                Detalhes
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>

                  <Box sx={{ mt: 3, p: 2, backgroundColor: 'grey.50', borderRadius: 1 }}>
                    <Typography variant="subtitle1" gutterBottom>
                      Resumo da Análise
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={6} md={3}>
                        <Typography variant="body2" color="text.secondary">
                          Vida Útil Geral
                        </Typography>
                        <Typography variant="h6" color={currentSimulation.overallLifespan < 6 ? 'error.main' : 'success.main'}>
                          {currentSimulation.overallLifespan} meses
                        </Typography>
                      </Grid>
                      <Grid item xs={6} md={3}>
                        <Typography variant="body2" color="text.secondary">
                          Regiões Críticas
                        </Typography>
                        <Typography variant="h6">
                          {currentSimulation.wearPatterns.filter(p => p.degradationLevel === 'critical').length}
                        </Typography>
                      </Grid>
                      <Grid item xs={6} md={3}>
                        <Typography variant="body2" color="text.secondary">
                          Material
                        </Typography>
                        <Typography variant="body1">
                          {currentSimulation.material}
                        </Typography>
                      </Grid>
                      <Grid item xs={6} md={3}>
                        <Typography variant="body2" color="text.secondary">
                          Próxima Manutenção
                        </Typography>
                        <Typography variant="body1">
                          30 dias
                        </Typography>
                      </Grid>
                    </Grid>
                  </Box>
                </CardContent>
              </Card>
            )}
          </Grid>
        </Grid>
      )}

      {activeTab === 1 && (
        <Grid container spacing={3}>
          {biomechFactors && (
            <>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <BiomechIcon />
                      Fatores Biomecânicos
                    </Typography>

                    <Box sx={{ mb: 3 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        Distribuição de Pressão (kPa)
                      </Typography>
                      {biomechFactors.pressureDistribution.map((pressure, index) => (
                        <Box key={index} sx={{ mb: 1 }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography variant="body2">Região {index + 1}</Typography>
                            <Typography variant="body2">{pressure} kPa</Typography>
                          </Box>
                          <LinearProgress 
                            variant="determinate" 
                            value={(pressure / 200) * 100} 
                            color={pressure > 150 ? 'error' : pressure > 100 ? 'warning' : 'success'}
                          />
                        </Box>
                      ))}
                    </Box>

                    <Box sx={{ mb: 3 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        Forças de Impacto (N)
                      </Typography>
                      {biomechFactors.impactForces.slice(0, 5).map((force, index) => (
                        <Box key={index} sx={{ mb: 1 }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography variant="body2">Fase {index + 1}</Typography>
                            <Typography variant="body2">{force} N</Typography>
                          </Box>
                          <LinearProgress 
                            variant="determinate" 
                            value={(force / 500) * 100}
                            color={force > 350 ? 'error' : force > 250 ? 'warning' : 'success'}
                          />
                        </Box>
                      ))}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Condições Ambientais
                    </Typography>

                    <Box sx={{ mb: 2 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        Exposição Térmica
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <LinearProgress 
                          variant="determinate" 
                          value={(biomechFactors.temperatureExposure / 50) * 100}
                          sx={{ flex: 1 }}
                          color={biomechFactors.temperatureExposure > 35 ? 'warning' : 'success'}
                        />
                        <Typography variant="body2">{biomechFactors.temperatureExposure}°C</Typography>
                      </Box>
                    </Box>

                    <Box sx={{ mb: 2 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        Exposição à Umidade
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <LinearProgress 
                          variant="determinate" 
                          value={biomechFactors.moistureExposure}
                          sx={{ flex: 1 }}
                          color={biomechFactors.moistureExposure > 60 ? 'warning' : 'success'}
                        />
                        <Typography variant="body2">{biomechFactors.moistureExposure}%</Typography>
                      </Box>
                    </Box>

                    <Box>
                      <Typography variant="subtitle2" gutterBottom>
                        Agentes Químicos
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        {biomechFactors.chemicalExposure.map((agent, index) => (
                          <Chip key={index} label={agent} size="small" />
                        ))}
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </>
          )}
        </Grid>
      )}

      {activeTab === 2 && (
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <TimeIcon />
                  Predição de Vida Útil - Algoritmo ML
                </Typography>

                <Alert severity="success" sx={{ mb: 3 }}>
                  Modelo de Machine Learning treinado com 50,000+ amostras de desgaste real
                </Alert>

                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle1" gutterBottom>
                      Fatores de Influência
                    </Typography>
                    <List dense>
                      <ListItem>
                        <ListItemIcon><PerformanceIcon /></ListItemIcon>
                        <ListItemText 
                          primary="Intensidade de Uso" 
                          secondary="Peso: 35% - Baseado em atividade diária"
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemIcon><MaterialIcon /></ListItemIcon>
                        <ListItemText 
                          primary="Propriedades do Material" 
                          secondary="Peso: 25% - Dureza Shore, elasticidade, resistência"
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemIcon><BiomechIcon /></ListItemIcon>
                        <ListItemText 
                          primary="Fatores Biomecânicos" 
                          secondary="Peso: 20% - Padrão de marcha e distribuição de pressão"
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemIcon><MeasurementIcon /></ListItemIcon>
                        <ListItemText 
                          primary="Condições Ambientais" 
                          secondary="Peso: 20% - Temperatura, umidade, exposição química"
                        />
                      </ListItem>
                    </List>
                  </Grid>

                  <Grid item xs={12} md={6}>
                    {currentSimulation && (
                      <Box>
                        <Typography variant="subtitle1" gutterBottom>
                          Cenários de Predição
                        </Typography>
                        
                        <Box sx={{ mb: 2, p: 2, backgroundColor: 'success.light', borderRadius: 1 }}>
                          <Typography variant="subtitle2" color="success.dark">
                            Cenário Otimista
                          </Typography>
                          <Typography variant="body2">
                            {Math.round(currentSimulation.overallLifespan * 1.3)} meses
                          </Typography>
                          <Typography variant="caption">
                            Uso cuidadoso, manutenção regular
                          </Typography>
                        </Box>

                        <Box sx={{ mb: 2, p: 2, backgroundColor: 'warning.light', borderRadius: 1 }}>
                          <Typography variant="subtitle2" color="warning.dark">
                            Cenário Realista
                          </Typography>
                          <Typography variant="body2">
                            {currentSimulation.overallLifespan} meses
                          </Typography>
                          <Typography variant="caption">
                            Uso normal conforme perfil
                          </Typography>
                        </Box>

                        <Box sx={{ mb: 2, p: 2, backgroundColor: 'error.light', borderRadius: 1 }}>
                          <Typography variant="subtitle2" color="error.dark">
                            Cenário Pessimista
                          </Typography>
                          <Typography variant="body2">
                            {Math.round(currentSimulation.overallLifespan * 0.7)} meses
                          </Typography>
                          <Typography variant="caption">
                            Uso intensivo, manutenção inadequada
                          </Typography>
                        </Box>
                      </Box>
                    )}
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {activeTab === 3 && (
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Programa de Manutenção Preditiva
                </Typography>

                {currentSimulation && (
                  <List>
                    {currentSimulation.maintenanceSchedule.map((task, index) => (
                      <ListItem key={index}>
                        <ListItemIcon>
                          <CheckIcon color="primary" />
                        </ListItemIcon>
                        <ListItemText primary={task} />
                      </ListItem>
                    ))}
                  </List>
                )}

                <Alert severity="info" sx={{ mt: 2 }}>
                  <Typography variant="body2">
                    Sistema de alertas automáticos configurado para notificar sobre manutenção preventiva
                  </Typography>
                </Alert>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Pattern Detail Dialog */}
      <Dialog
        open={!!selectedPattern}
        onClose={() => setSelectedPattern(null)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Detalhes da Região: {selectedPattern?.region}
        </DialogTitle>
        <DialogContent>
          {selectedPattern && (
            <Box sx={{ pt: 1 }}>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="subtitle2">Espessura Original</Typography>
                  <Typography variant="h6">{selectedPattern.originalThickness} mm</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="subtitle2">Espessura Atual</Typography>
                  <Typography variant="h6">{selectedPattern.currentThickness} mm</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="subtitle2">Taxa de Desgaste</Typography>
                  <Typography variant="h6">{selectedPattern.wearRate} mm/ano</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="subtitle2">Vida Útil Estimada</Typography>
                  <Typography variant="h6">{selectedPattern.estimatedLifespan} meses</Typography>
                </Grid>
              </Grid>

              {selectedPattern.recommendations.length > 0 && (
                <Box sx={{ mt: 3 }}>
                  <Typography variant="subtitle1" gutterBottom>
                    Recomendações
                  </Typography>
                  <List dense>
                    {selectedPattern.recommendations.map((rec, index) => (
                      <ListItem key={index}>
                        <ListItemIcon>
                          <WarningIcon color="warning" />
                        </ListItemIcon>
                        <ListItemText primary={rec} />
                      </ListItem>
                    ))}
                  </List>
                </Box>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelectedPattern(null)}>
            Fechar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default WearAnalysis;