import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  Avatar,
  Chip,
  Alert,
  LinearProgress,
  Tabs,
  Tab,
  Grid,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider
} from '@mui/material';
import {
  AutoAwesome as AIIcon,
  Person as UserIcon,
  Analytics as AnalyticsIcon,
  TipsAndUpdates as SuggestionIcon,
  Assessment as ReportIcon,
  Healing as BiomechIcon,
  Speed as OptimizationIcon,
  Warning as WarningIcon,
  CheckCircle as CheckIcon
} from '@mui/icons-material';

interface AIResponse {
  id: string;
  type: 'analysis' | 'suggestion' | 'optimization' | 'warning';
  content: string;
  confidence: number;
  timestamp: Date;
  biomechanicalData?: any;
  recommendations?: string[];
}

interface BiomechanicalAnalysis {
  footType: 'normal' | 'flat' | 'high_arch';
  gaitPattern: 'normal' | 'overpronation' | 'supination';
  pressureDistribution: {
    heel: number;
    midfoot: number;
    forefoot: number;
    toes: number;
  };
  asymmetryIndex: number;
  stabilityScore: number;
  recommendations: string[];
}

const AIAssistant: React.FC = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [chatMessages, setChatMessages] = useState<AIResponse[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentAnalysis, setCurrentAnalysis] = useState<BiomechanicalAnalysis | null>(null);

  // Simulate AI biomechanical analysis
  const simulateAnalysis = (): BiomechanicalAnalysis => {
    const footTypes = ['normal', 'flat', 'high_arch'] as const;
    const gaitPatterns = ['normal', 'overpronation', 'supination'] as const;
    
    const analysis: BiomechanicalAnalysis = {
      footType: footTypes[Math.floor(Math.random() * footTypes.length)],
      gaitPattern: gaitPatterns[Math.floor(Math.random() * gaitPatterns.length)],
      pressureDistribution: {
        heel: Math.round(20 + Math.random() * 15),
        midfoot: Math.round(10 + Math.random() * 20),
        forefoot: Math.round(30 + Math.random() * 20),
        toes: Math.round(5 + Math.random() * 15)
      },
      asymmetryIndex: Math.round((Math.random() * 20) * 10) / 10,
      stabilityScore: Math.round((70 + Math.random() * 30) * 10) / 10,
      recommendations: []
    };

    // Generate recommendations based on analysis
    if (analysis.footType === 'flat') {
      analysis.recommendations.push('Suporte medial longitudinal reforçado');
      analysis.recommendations.push('Material de alta densidade na região do arco');
    }
    if (analysis.footType === 'high_arch') {
      analysis.recommendations.push('Amortecimento extra na região do calcanhar');
      analysis.recommendations.push('Redistribuição de pressão no antepé');
    }
    if (analysis.gaitPattern === 'overpronation') {
      analysis.recommendations.push('Cunha supinadora lateral');
      analysis.recommendations.push('Controle de movimento na fase de apoio');
    }
    if (analysis.asymmetryIndex > 15) {
      analysis.recommendations.push('Correção de assimetria bilateral');
      analysis.recommendations.push('Equalização de comprimentos');
    }

    return analysis;
  };

  // Simulate AI chat responses
  const generateAIResponse = (userInput: string): AIResponse => {
    const responses = [
      {
        type: 'analysis' as const,
        content: `Baseado na análise biomecânica, identifico padrões de sobrecarga na região do antepé. Recomendo ajustar a curvatura metatarsal para melhor distribuição de pressão.`,
        confidence: 0.87
      },
      {
        type: 'suggestion' as const,
        content: `Sugiro implementar um sistema de amortecimento diferenciado na região do calcanhar, com dureza de 35-40 Shore A para otimizar o retorno de energia.`,
        confidence: 0.92
      },
      {
        type: 'optimization' as const,
        content: `Para melhor performance, ajuste a altura do arco longitudinal em 2-3mm e inclua uma cunha correctiva de 4° na região medial.`,
        confidence: 0.85
      },
      {
        type: 'warning' as const,
        content: `Atenção: As medições indicam possível instabilidade lateral. Recomendo reforço nas bordas e avaliação da largura da palmilha.`,
        confidence: 0.79
      }
    ];

    const randomResponse = responses[Math.floor(Math.random() * responses.length)];
    
    return {
      id: `ai_${Date.now()}`,
      ...randomResponse,
      timestamp: new Date(),
      biomechanicalData: currentAnalysis,
      recommendations: currentAnalysis?.recommendations || []
    };
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    // Add user message
    const userMessage: AIResponse = {
      id: `user_${Date.now()}`,
      type: 'analysis',
      content: inputMessage,
      confidence: 1.0,
      timestamp: new Date()
    };

    setChatMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsAnalyzing(true);

    // Simulate AI processing time
    setTimeout(() => {
      const aiResponse = generateAIResponse(inputMessage);
      setChatMessages(prev => [...prev, aiResponse]);
      setIsAnalyzing(false);
    }, 2000);
  };

  const runBiomechanicalAnalysis = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      const analysis = simulateAnalysis();
      setCurrentAnalysis(analysis);
      
      // Add analysis result to chat
      const aiMessage: AIResponse = {
        id: `analysis_${Date.now()}`,
        type: 'analysis',
        content: `Análise biomecânica concluída. Tipo de pé: ${analysis.footType}, Padrão de marcha: ${analysis.gaitPattern}. Pontuação de estabilidade: ${analysis.stabilityScore}/100.`,
        confidence: 0.94,
        timestamp: new Date(),
        biomechanicalData: analysis
      };
      
      setChatMessages(prev => [...prev, aiMessage]);
      setIsAnalyzing(false);
    }, 3000);
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.9) return 'success';
    if (confidence >= 0.8) return 'info';
    if (confidence >= 0.7) return 'warning';
    return 'error';
  };

  const getTypeIcon = (type: AIResponse['type']) => {
    switch (type) {
      case 'analysis': return <AnalyticsIcon />;
      case 'suggestion': return <SuggestionIcon />;
      case 'optimization': return <OptimizationIcon />;
      case 'warning': return <WarningIcon />;
      default: return <AIIcon />;
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <AIIcon color="primary" />
        IA Assistente Biomecânico
      </Typography>

      <Tabs value={activeTab} onChange={(_, newValue) => setActiveTab(newValue)} sx={{ mb: 3 }}>
        <Tab label="Chat IA" />
        <Tab label="Análise Biomecânica" />
        <Tab label="Otimizações" />
        <Tab label="Relatórios" />
      </Tabs>

      {activeTab === 0 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Paper sx={{ height: 500, display: 'flex', flexDirection: 'column' }}>
              <Box sx={{ p: 2, backgroundColor: 'primary.main', color: 'white' }}>
                <Typography variant="h6">Assistente IA - Consulta Técnica</Typography>
              </Box>
              
              <Box sx={{ flex: 1, p: 2, overflowY: 'auto' }}>
                {chatMessages.length === 0 && (
                  <Alert severity="info">
                    Faça perguntas sobre biomecânica, design de palmilhas ou análise de marcha
                  </Alert>
                )}
                
                {chatMessages.map((message, index) => (
                  <Box key={message.id} sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                      <Avatar sx={{ width: 32, height: 32 }}>
                        {message.id.startsWith('user_') ? <UserIcon /> : getTypeIcon(message.type)}
                      </Avatar>
                      
                      <Box sx={{ flex: 1 }}>
                        <Card variant="outlined">
                          <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                            <Typography variant="body1" paragraph>
                              {message.content}
                            </Typography>
                            
                            {!message.id.startsWith('user_') && (
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                                <Chip 
                                  label={`Confiança: ${Math.round(message.confidence * 100)}%`}
                                  size="small"
                                  color={getConfidenceColor(message.confidence)}
                                />
                                <Typography variant="caption" color="text.secondary">
                                  {message.timestamp.toLocaleTimeString()}
                                </Typography>
                              </Box>
                            )}
                            
                            {message.recommendations && message.recommendations.length > 0 && (
                              <Box sx={{ mt: 2 }}>
                                <Typography variant="subtitle2" gutterBottom>
                                  Recomendações:
                                </Typography>
                                <List dense>
                                  {message.recommendations.map((rec, i) => (
                                    <ListItem key={i}>
                                      <ListItemIcon>
                                        <CheckIcon color="success" />
                                      </ListItemIcon>
                                      <ListItemText primary={rec} />
                                    </ListItem>
                                  ))}
                                </List>
                              </Box>
                            )}
                          </CardContent>
                        </Card>
                      </Box>
                    </Box>
                  </Box>
                ))}
                
                {isAnalyzing && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 2 }}>
                    <Avatar sx={{ width: 32, height: 32 }}>
                      <AIIcon />
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        IA analisando...
                      </Typography>
                      <LinearProgress />
                    </Box>
                  </Box>
                )}
              </Box>
              
              <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Digite sua pergunta sobre biomecânica..."
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  />
                  <Button 
                    variant="contained" 
                    onClick={handleSendMessage}
                    disabled={isAnalyzing || !inputMessage.trim()}
                  >
                    Enviar
                  </Button>
                </Box>
              </Box>
            </Paper>
          </Grid>
          
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Análise Rápida
                </Typography>
                <Button
                  fullWidth
                  variant="outlined"
                  onClick={runBiomechanicalAnalysis}
                  disabled={isAnalyzing}
                  startIcon={<BiomechIcon />}
                >
                  {isAnalyzing ? 'Analisando...' : 'Análise Biomecânica'}
                </Button>
              </CardContent>
            </Card>
            
            {currentAnalysis && (
              <Card sx={{ mt: 2 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Última Análise
                  </Typography>
                  <Typography variant="body2" paragraph>
                    Tipo: {currentAnalysis.footType}<br />
                    Marcha: {currentAnalysis.gaitPattern}<br />
                    Estabilidade: {currentAnalysis.stabilityScore}/100
                  </Typography>
                </CardContent>
              </Card>
            )}
          </Grid>
        </Grid>
      )}

      {activeTab === 1 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <BiomechIcon />
                  Análise Biomecânica Avançada
                </Typography>
                
                <Button
                  fullWidth
                  variant="contained"
                  onClick={runBiomechanicalAnalysis}
                  disabled={isAnalyzing}
                  sx={{ mb: 3 }}
                >
                  {isAnalyzing ? 'Executando Análise...' : 'Iniciar Análise Completa'}
                </Button>
                
                {isAnalyzing && <LinearProgress sx={{ mb: 2 }} />}
                
                {currentAnalysis && (
                  <Box>
                    <Divider sx={{ mb: 2 }} />
                    
                    <Typography variant="subtitle1" gutterBottom>
                      Distribuição de Pressão
                    </Typography>
                    <Box sx={{ mb: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2">Calcanhar</Typography>
                        <Typography variant="body2">{currentAnalysis.pressureDistribution.heel}%</Typography>
                      </Box>
                      <LinearProgress 
                        variant="determinate" 
                        value={currentAnalysis.pressureDistribution.heel} 
                        sx={{ mb: 1 }}
                      />
                      
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2">Médio-pé</Typography>
                        <Typography variant="body2">{currentAnalysis.pressureDistribution.midfoot}%</Typography>
                      </Box>
                      <LinearProgress 
                        variant="determinate" 
                        value={currentAnalysis.pressureDistribution.midfoot} 
                        sx={{ mb: 1 }}
                      />
                      
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2">Antepé</Typography>
                        <Typography variant="body2">{currentAnalysis.pressureDistribution.forefoot}%</Typography>
                      </Box>
                      <LinearProgress 
                        variant="determinate" 
                        value={currentAnalysis.pressureDistribution.forefoot} 
                        sx={{ mb: 1 }}
                      />
                      
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2">Dedos</Typography>
                        <Typography variant="body2">{currentAnalysis.pressureDistribution.toes}%</Typography>
                      </Box>
                      <LinearProgress 
                        variant="determinate" 
                        value={currentAnalysis.pressureDistribution.toes} 
                      />
                    </Box>
                    
                    <Typography variant="subtitle1" gutterBottom>
                      Índices Biomecânicos
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                      <Chip 
                        label={`Assimetria: ${currentAnalysis.asymmetryIndex}%`}
                        color={currentAnalysis.asymmetryIndex > 15 ? 'warning' : 'success'}
                      />
                      <Chip 
                        label={`Estabilidade: ${currentAnalysis.stabilityScore}/100`}
                        color={currentAnalysis.stabilityScore > 80 ? 'success' : 'warning'}
                      />
                    </Box>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={6}>
            {currentAnalysis && currentAnalysis.recommendations.length > 0 && (
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Recomendações da IA
                  </Typography>
                  <List>
                    {currentAnalysis.recommendations.map((rec, index) => (
                      <ListItem key={index}>
                        <ListItemIcon>
                          <SuggestionIcon color="primary" />
                        </ListItemIcon>
                        <ListItemText primary={rec} />
                      </ListItem>
                    ))}
                  </List>
                </CardContent>
              </Card>
            )}
          </Grid>
        </Grid>
      )}

      {activeTab === 2 && (
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Alert severity="info" sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Otimizações Inteligentes
              </Typography>
              <Typography variant="body2">
                A IA identifica automaticamente oportunidades de melhoria no design baseada em dados biomecânicos
              </Typography>
            </Alert>
            
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Sugestões de Otimização Automática
                </Typography>
                
                <List>
                  <ListItem>
                    <ListItemIcon><OptimizationIcon color="primary" /></ListItemIcon>
                    <ListItemText 
                      primary="Otimização de Espessura"
                      secondary="Ajuste automático da espessura baseado na distribuição de peso - Economia de 15% de material"
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon><OptimizationIcon color="primary" /></ListItemIcon>
                    <ListItemText 
                      primary="Curvatura Adaptativa"
                      secondary="Ajuste inteligente da curvatura do arco longitudinal baseado na análise de pressão"
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon><OptimizationIcon color="primary" /></ListItemIcon>
                    <ListItemText 
                      primary="Seleção de Material IA"
                      secondary="Recomendação automática de materiais baseada no perfil biomecânico do usuário"
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon><OptimizationIcon color="primary" /></ListItemIcon>
                    <ListItemText 
                      primary="Correção Preditiva"
                      secondary="Identificação de correções necessárias baseada em padrões de desgaste previsto"
                    />
                  </ListItem>
                </List>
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
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <ReportIcon />
                  Relatórios de IA
                </Typography>
                
                <Typography variant="body2" color="text.secondary" paragraph>
                  Relatórios automáticos gerados pela análise de IA
                </Typography>
                
                <List>
                  <ListItem button>
                    <ListItemText 
                      primary="Relatório Biomecânico Completo"
                      secondary="Análise detalhada com recomendações técnicas - PDF"
                    />
                  </ListItem>
                  <ListItem button>
                    <ListItemText 
                      primary="Otimizações Aplicadas"
                      secondary="Histórico de melhorias sugeridas pela IA - Excel"
                    />
                  </ListItem>
                  <ListItem button>
                    <ListItemText 
                      primary="Análise Comparativa"
                      secondary="Comparação antes/depois das otimizações - Gráficos"
                    />
                  </ListItem>
                  <ListItem button>
                    <ListItemText 
                      primary="Validação de Conformidade"
                      secondary="Verificação automática de normas técnicas - Certificado"
                    />
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </Box>
  );
};

export default AIAssistant;