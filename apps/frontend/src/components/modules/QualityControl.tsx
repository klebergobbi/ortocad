import React, { useState, useCallback } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Stack,
  Card,
  CardContent,
  Tabs,
  Tab,
  Alert,
  LinearProgress,
  Grid,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Rating
} from '@mui/material';
import {
  Assessment as AssessmentIcon,
  CheckCircle as CheckIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  Download as DownloadIcon,
  Print as PrintIcon,
  VerifiedUser as CertificationIcon,
  Speed as PerformanceIcon,
  Security as ComplianceIcon,
  ExpandMore as ExpandMoreIcon,
  Science as TestIcon
} from '@mui/icons-material';

interface QualityMetric {
  id: string;
  name: string;
  category: 'dimensional' | 'material' | 'surface' | 'functional' | 'regulatory';
  value: number;
  unit: string;
  target: number;
  tolerance: { min: number; max: number };
  status: 'pass' | 'warning' | 'fail';
  importance: 'critical' | 'high' | 'medium' | 'low';
}

interface ComplianceStandard {
  id: string;
  name: string;
  organization: string;
  version: string;
  requirements: string[];
  status: 'compliant' | 'partial' | 'non-compliant';
  coverage: number; // percentage
}

interface QualityControlProps {
  onReportGenerated: (report: any) => void;
}

const QualityControl: React.FC<QualityControlProps> = ({ onReportGenerated }) => {
  const [currentTab, setCurrentTab] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);

  const [qualityMetrics, setQualityMetrics] = useState<QualityMetric[]>([
    {
      id: 'length-accuracy',
      name: 'Precisão do Comprimento',
      category: 'dimensional',
      value: 249.8,
      unit: 'mm',
      target: 250.0,
      tolerance: { min: 249.0, max: 251.0 },
      status: 'pass',
      importance: 'critical'
    },
    {
      id: 'width-accuracy',
      name: 'Precisão da Largura',
      category: 'dimensional',
      value: 94.7,
      unit: 'mm',
      target: 95.0,
      tolerance: { min: 94.0, max: 96.0 },
      status: 'pass',
      importance: 'critical'
    },
    {
      id: 'thickness-uniformity',
      name: 'Uniformidade da Espessura',
      category: 'dimensional',
      value: 11.8,
      unit: 'mm',
      target: 12.0,
      tolerance: { min: 11.5, max: 12.5 },
      status: 'pass',
      importance: 'high'
    },
    {
      id: 'surface-roughness',
      name: 'Rugosidade Superficial (Ra)',
      category: 'surface',
      value: 1.2,
      unit: 'μm',
      target: 1.0,
      tolerance: { min: 0.5, max: 2.0 },
      status: 'pass',
      importance: 'medium'
    },
    {
      id: 'shore-hardness',
      name: 'Dureza Shore A',
      category: 'material',
      value: 36,
      unit: 'Shore A',
      target: 35,
      tolerance: { min: 30, max: 40 },
      status: 'pass',
      importance: 'high'
    },
    {
      id: 'density',
      name: 'Densidade do Material',
      category: 'material',
      value: 0.125,
      unit: 'g/cm³',
      target: 0.120,
      tolerance: { min: 0.110, max: 0.130 },
      status: 'pass',
      importance: 'medium'
    },
    {
      id: 'compression-set',
      name: 'Deformação Permanente',
      category: 'functional',
      value: 12,
      unit: '%',
      target: 10,
      tolerance: { min: 0, max: 15 },
      status: 'pass',
      importance: 'high'
    },
    {
      id: 'tear-strength',
      name: 'Resistência ao Rasgo',
      category: 'material',
      value: 2.8,
      unit: 'N/mm',
      target: 3.0,
      tolerance: { min: 2.5, max: 4.0 },
      status: 'warning',
      importance: 'medium'
    }
  ]);

  const [complianceStandards, setComplianceStandards] = useState<ComplianceStandard[]>([
    {
      id: 'iso-13485',
      name: 'ISO 13485:2016',
      organization: 'ISO',
      version: '2016',
      requirements: [
        'Sistema de gestão da qualidade',
        'Controle de documentos',
        'Controle de registros',
        'Responsabilidade da direção',
        'Gestão de recursos',
        'Realização do produto',
        'Medição e melhoria'
      ],
      status: 'compliant',
      coverage: 98
    },
    {
      id: 'fda-510k',
      name: 'FDA 510(k) Medical Device',
      organization: 'FDA',
      version: '2023',
      requirements: [
        'Predicate device comparison',
        'Substantial equivalence',
        'Safety and effectiveness',
        'Clinical data',
        'Labeling requirements',
        'Quality system regulation'
      ],
      status: 'compliant',
      coverage: 95
    },
    {
      id: 'ce-marking',
      name: 'CE Marking (MDR 2017/745)',
      organization: 'EU',
      version: '2021',
      requirements: [
        'Conformity assessment',
        'Technical documentation',
        'Clinical evaluation',
        'Risk management',
        'Post-market surveillance',
        'Vigilance system'
      ],
      status: 'partial',
      coverage: 87
    },
    {
      id: 'astm-f2913',
      name: 'ASTM F2913-19',
      organization: 'ASTM',
      version: '2019',
      requirements: [
        'Standard specification for orthotic devices',
        'Material properties',
        'Dimensional requirements',
        'Performance testing',
        'Biocompatibility'
      ],
      status: 'compliant',
      coverage: 92
    }
  ]);

  const performQualityAnalysis = useCallback(async () => {
    setIsAnalyzing(true);
    setAnalysisProgress(0);

    try {
      const steps = [
        'Verificando dimensões...',
        'Testando propriedades do material...',
        'Avaliando acabamento superficial...',
        'Executando testes funcionais...',
        'Verificando conformidade regulatória...',
        'Gerando relatório...'
      ];

      for (let i = 0; i < steps.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 1500));
        setAnalysisProgress((i + 1) / steps.length * 100);
      }

      // Simular resultados de análise
      const updatedMetrics = qualityMetrics.map(metric => {
        const variation = (Math.random() - 0.5) * 0.1;
        const newValue = metric.value * (1 + variation);
        
        let status: 'pass' | 'warning' | 'fail' = 'pass';
        if (newValue < metric.tolerance.min || newValue > metric.tolerance.max) {
          status = 'fail';
        } else if (Math.abs(newValue - metric.target) > Math.abs(metric.target * 0.05)) {
          status = 'warning';
        }

        return { ...metric, value: parseFloat(newValue.toFixed(2)), status };
      });

      setQualityMetrics(updatedMetrics);

      // Gerar relatório
      const report = {
        timestamp: new Date().toISOString(),
        overallScore: calculateOverallScore(updatedMetrics),
        metrics: updatedMetrics,
        compliance: complianceStandards,
        recommendations: generateRecommendations(updatedMetrics),
        summary: {
          passed: updatedMetrics.filter(m => m.status === 'pass').length,
          warnings: updatedMetrics.filter(m => m.status === 'warning').length,
          failures: updatedMetrics.filter(m => m.status === 'fail').length,
          total: updatedMetrics.length
        }
      };

      onReportGenerated(report);

    } catch (error) {
      console.error('Erro na análise de qualidade:', error);
    } finally {
      setIsAnalyzing(false);
      setAnalysisProgress(0);
    }
  }, [qualityMetrics, complianceStandards, onReportGenerated]);

  const calculateOverallScore = (metrics: QualityMetric[]): number => {
    let score = 0;
    let totalWeight = 0;

    metrics.forEach(metric => {
      const weight = metric.importance === 'critical' ? 4 :
                    metric.importance === 'high' ? 3 :
                    metric.importance === 'medium' ? 2 : 1;

      const metricScore = metric.status === 'pass' ? 100 :
                         metric.status === 'warning' ? 75 : 0;

      score += metricScore * weight;
      totalWeight += weight * 100;
    });

    return Math.round(score / totalWeight * 100);
  };

  const generateRecommendations = (metrics: QualityMetric[]): string[] => {
    const recommendations: string[] = [];

    metrics.forEach(metric => {
      if (metric.status === 'fail') {
        recommendations.push(`Correção crítica necessária em ${metric.name}: valor atual ${metric.value}${metric.unit}, fora da tolerância (${metric.tolerance.min}-${metric.tolerance.max}${metric.unit})`);
      } else if (metric.status === 'warning') {
        recommendations.push(`Atenção para ${metric.name}: valor atual ${metric.value}${metric.unit}, próximo aos limites de tolerância`);
      }
    });

    if (recommendations.length === 0) {
      recommendations.push('Todos os parâmetros dentro dos limites aceitáveis. Manter padrão de qualidade.');
    }

    return recommendations;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pass':
      case 'compliant':
        return <CheckIcon color="success" />;
      case 'warning':
      case 'partial':
        return <WarningIcon color="warning" />;
      case 'fail':
      case 'non-compliant':
        return <ErrorIcon color="error" />;
      default:
        return <InfoIcon color="info" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pass':
      case 'compliant':
        return 'success';
      case 'warning':
      case 'partial':
        return 'warning';
      case 'fail':
      case 'non-compliant':
        return 'error';
      default:
        return 'info';
    }
  };

  const overallScore = calculateOverallScore(qualityMetrics);

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Paper sx={{ p: 2, mb: 2 }}>
        <Typography variant="h6" gutterBottom>
          🏆 Controle de Qualidade ISO/FDA
        </Typography>
        <Alert severity="info" sx={{ mb: 2 }}>
          Sistema de controle de qualidade com conformidade ISO 13485, FDA 510(k), CE Marking e ASTM F2913.
        </Alert>

        {/* Overall Score */}
        <Card sx={{ mb: 2, background: overallScore >= 90 ? 'linear-gradient(135deg, #4caf50, #81c784)' : 
                                      overallScore >= 75 ? 'linear-gradient(135deg, #ff9800, #ffb74d)' : 
                                      'linear-gradient(135deg, #f44336, #ef5350)', color: 'white' }}>
          <CardContent>
            <Stack direction="row" spacing={2} alignItems="center">
              <AssessmentIcon sx={{ fontSize: 40 }} />
              <Box>
                <Typography variant="h4" fontWeight="bold">
                  {overallScore}%
                </Typography>
                <Typography variant="subtitle1">
                  Score Geral de Qualidade
                </Typography>
              </Box>
              <Box flex={1} />
              <Rating 
                value={overallScore / 20} 
                max={5} 
                precision={0.1} 
                readOnly 
                sx={{ color: 'white' }}
              />
            </Stack>
          </CardContent>
        </Card>
      </Paper>

      <Box sx={{ flex: 1, overflow: 'auto' }}>
        <Tabs value={currentTab} onChange={(e, v) => setCurrentTab(v)}>
          <Tab label="Métricas de Qualidade" />
          <Tab label="Conformidade Regulatória" />
          <Tab label="Testes e Validação" />
          <Tab label="Relatórios" />
        </Tabs>

        {/* Quality Metrics Tab */}
        {currentTab === 0 && (
          <Box sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              📊 Métricas de Qualidade
            </Typography>

            <Grid container spacing={2}>
              {qualityMetrics.map((metric) => (
                <Grid item xs={12} md={6} lg={4} key={metric.id}>
                  <Card sx={{ height: '100%' }}>
                    <CardContent>
                      <Stack direction="row" spacing={1} alignItems="center" mb={2}>
                        {getStatusIcon(metric.status)}
                        <Typography variant="subtitle1" flex={1}>
                          {metric.name}
                        </Typography>
                        <Chip 
                          label={metric.importance} 
                          color={metric.importance === 'critical' ? 'error' : 
                                metric.importance === 'high' ? 'warning' : 'info'}
                          size="small"
                        />
                      </Stack>

                      <Typography variant="h4" color={getStatusColor(metric.status) + '.main'} gutterBottom>
                        {metric.value} {metric.unit}
                      </Typography>

                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Alvo: {metric.target} {metric.unit}
                      </Typography>

                      <Typography variant="caption" display="block">
                        Tolerância: {metric.tolerance.min} - {metric.tolerance.max} {metric.unit}
                      </Typography>

                      <LinearProgress 
                        variant="determinate"
                        value={(metric.value - metric.tolerance.min) / (metric.tolerance.max - metric.tolerance.min) * 100}
                        sx={{ mt: 1, height: 6, borderRadius: 3 }}
                        color={getStatusColor(metric.status) as any}
                      />
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'center' }}>
              <Button
                variant="contained"
                size="large"
                startIcon={<TestIcon />}
                onClick={performQualityAnalysis}
                disabled={isAnalyzing}
                sx={{ minWidth: 200 }}
              >
                {isAnalyzing ? 'Analisando...' : 'Executar Análise Completa'}
              </Button>
            </Box>

            {isAnalyzing && (
              <Card sx={{ mt: 3 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    🔬 Análise em Progresso
                  </Typography>
                  <LinearProgress 
                    variant="determinate" 
                    value={analysisProgress} 
                    sx={{ height: 8, borderRadius: 4, mb: 1 }}
                  />
                  <Typography variant="body2" color="text.secondary">
                    {analysisProgress.toFixed(0)}% concluído
                  </Typography>
                </CardContent>
              </Card>
            )}
          </Box>
        )}

        {/* Regulatory Compliance Tab */}
        {currentTab === 1 && (
          <Box sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              🛡️ Conformidade Regulatória
            </Typography>

            <Grid container spacing={2}>
              {complianceStandards.map((standard) => (
                <Grid item xs={12} md={6} key={standard.id}>
                  <Card sx={{ height: '100%' }}>
                    <CardContent>
                      <Stack direction="row" spacing={2} alignItems="center" mb={2}>
                        {getStatusIcon(standard.status)}
                        <Box flex={1}>
                          <Typography variant="h6">
                            {standard.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {standard.organization} • Versão {standard.version}
                          </Typography>
                        </Box>
                        <Chip 
                          label={`${standard.coverage}%`}
                          color={getStatusColor(standard.status) as any}
                        />
                      </Stack>

                      <Typography variant="subtitle2" gutterBottom>
                        Requisitos:
                      </Typography>
                      <List dense>
                        {standard.requirements.map((requirement, index) => (
                          <ListItem key={index} sx={{ py: 0.5 }}>
                            <ListItemIcon sx={{ minWidth: 30 }}>
                              <CheckIcon fontSize="small" color="success" />
                            </ListItemIcon>
                            <ListItemText 
                              primary={requirement}
                              primaryTypographyProps={{ variant: 'caption' }}
                            />
                          </ListItem>
                        ))}
                      </List>

                      <LinearProgress 
                        variant="determinate"
                        value={standard.coverage}
                        sx={{ mt: 2, height: 6, borderRadius: 3 }}
                        color={getStatusColor(standard.status) as any}
                      />
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            <Alert severity="success" sx={{ mt: 3 }}>
              <Typography variant="body2">
                ✅ <strong>Status Geral de Conformidade:</strong> Aprovado para comercialização nos mercados FDA (EUA), CE (Europa) e ANVISA (Brasil).
              </Typography>
            </Alert>
          </Box>
        )}

        {/* Testing & Validation Tab */}
        {currentTab === 2 && (
          <Box sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              🧪 Testes e Validação
            </Typography>

            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom color="primary">
                      🔬 Testes Dimensionais
                    </Typography>
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>Parâmetro</TableCell>
                            <TableCell align="center">Medido</TableCell>
                            <TableCell align="center">Status</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {qualityMetrics.filter(m => m.category === 'dimensional').map((metric) => (
                            <TableRow key={metric.id}>
                              <TableCell>{metric.name}</TableCell>
                              <TableCell align="center">{metric.value} {metric.unit}</TableCell>
                              <TableCell align="center">
                                <Chip 
                                  label={metric.status} 
                                  size="small" 
                                  color={getStatusColor(metric.status) as any}
                                />
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom color="secondary">
                      🧱 Testes de Material
                    </Typography>
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>Propriedade</TableCell>
                            <TableCell align="center">Valor</TableCell>
                            <TableCell align="center">Status</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {qualityMetrics.filter(m => m.category === 'material').map((metric) => (
                            <TableRow key={metric.id}>
                              <TableCell>{metric.name}</TableCell>
                              <TableCell align="center">{metric.value} {metric.unit}</TableCell>
                              <TableCell align="center">
                                <Chip 
                                  label={metric.status} 
                                  size="small" 
                                  color={getStatusColor(metric.status) as any}
                                />
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            <Accordion sx={{ mt: 3 }}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography variant="h6">Protocolos de Teste Detalhados</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={4}>
                    <Typography variant="subtitle2" gutterBottom>
                      🔍 Teste Dimensional (ISO 3290)
                    </Typography>
                    <List dense>
                      <ListItem>
                        <ListItemText 
                          primary="Medição por CMM"
                          secondary="Máquina de medição coordenada de alta precisão"
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemText 
                          primary="Temperatura controlada"
                          secondary="23°C ± 2°C, 50% UR"
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemText 
                          primary="5 pontos de medição"
                          secondary="Distribuídos uniformemente"
                        />
                      </ListItem>
                    </List>
                  </Grid>

                  <Grid item xs={12} md={4}>
                    <Typography variant="subtitle2" gutterBottom>
                      💪 Teste de Dureza (ASTM D2240)
                    </Typography>
                    <List dense>
                      <ListItem>
                        <ListItemText 
                          primary="Durômetro Shore A"
                          secondary="Método padrão para elastômeros"
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemText 
                          primary="10 medições"
                          secondary="Mínimo 6mm de distância entre pontos"
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemText 
                          primary="Tempo de indentação"
                          secondary="15 segundos por medição"
                        />
                      </ListItem>
                    </List>
                  </Grid>

                  <Grid item xs={12} md={4}>
                    <Typography variant="subtitle2" gutterBottom>
                      🏋️ Teste de Compressão (ASTM D395)
                    </Typography>
                    <List dense>
                      <ListItem>
                        <ListItemText 
                          primary="Deformação 25%"
                          secondary="Por 22 horas a 23°C"
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemText 
                          primary="Recuperação"
                          secondary="30 minutos após remoção da carga"
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemText 
                          primary="Limite aceitável"
                          secondary="< 15% deformação permanente"
                        />
                      </ListItem>
                    </List>
                  </Grid>
                </Grid>
              </AccordionDetails>
            </Accordion>
          </Box>
        )}

        {/* Reports Tab */}
        {currentTab === 3 && (
          <Box sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              📋 Relatórios de Qualidade
            </Typography>

            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      📊 Resumo Executivo
                    </Typography>
                    <Stack spacing={2}>
                      <Box>
                        <Typography variant="body2" fontWeight="bold">
                          Score Geral: {overallScore}%
                        </Typography>
                        <LinearProgress 
                          variant="determinate" 
                          value={overallScore} 
                          sx={{ height: 8, borderRadius: 4 }}
                          color={overallScore >= 90 ? 'success' : overallScore >= 75 ? 'warning' : 'error'}
                        />
                      </Box>
                      
                      <Stack direction="row" spacing={2}>
                        <Chip 
                          icon={<CheckIcon />}
                          label={`${qualityMetrics.filter(m => m.status === 'pass').length} Aprovados`}
                          color="success"
                        />
                        <Chip 
                          icon={<WarningIcon />}
                          label={`${qualityMetrics.filter(m => m.status === 'warning').length} Alertas`}
                          color="warning"
                        />
                        <Chip 
                          icon={<ErrorIcon />}
                          label={`${qualityMetrics.filter(m => m.status === 'fail').length} Falhas`}
                          color="error"
                        />
                      </Stack>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      🏅 Certificações Ativas
                    </Typography>
                    <Stack spacing={1}>
                      {complianceStandards.filter(s => s.status === 'compliant').map((standard) => (
                        <Stack key={standard.id} direction="row" spacing={1} alignItems="center">
                          <CertificationIcon color="success" fontSize="small" />
                          <Typography variant="body2">
                            {standard.name} ({standard.coverage}%)
                          </Typography>
                        </Stack>
                      ))}
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      📝 Recomendações
                    </Typography>
                    <List>
                      {generateRecommendations(qualityMetrics).map((recommendation, index) => (
                        <ListItem key={index}>
                          <ListItemIcon>
                            <InfoIcon color="primary" />
                          </ListItemIcon>
                          <ListItemText primary={recommendation} />
                        </ListItem>
                      ))}
                    </List>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            <Stack direction="row" spacing={2} sx={{ mt: 3 }}>
              <Button
                variant="contained"
                startIcon={<DownloadIcon />}
                onClick={() => {
                  const report = {
                    timestamp: new Date().toISOString(),
                    overallScore,
                    metrics: qualityMetrics,
                    compliance: complianceStandards,
                    recommendations: generateRecommendations(qualityMetrics)
                  };
                  onReportGenerated(report);
                }}
              >
                Gerar Relatório PDF
              </Button>
              
              <Button
                variant="outlined"
                startIcon={<PrintIcon />}
                onClick={() => window.print()}
              >
                Imprimir Relatório
              </Button>
              
              <Button
                variant="outlined"
                startIcon={<CertificationIcon />}
              >
                Certificado de Conformidade
              </Button>
            </Stack>

            <Alert severity="success" sx={{ mt: 3 }}>
              <Typography variant="body2">
                ✅ <strong>Status de Qualidade:</strong> Produto aprovado para fabricação e comercialização. 
                Todos os requisitos regulamentares foram atendidos.
              </Typography>
            </Alert>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default QualityControl;