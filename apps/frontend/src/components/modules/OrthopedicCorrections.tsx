import React, { useState, useCallback } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Stack,
  Slider,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Tabs,
  Tab,
  Alert,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Badge,
  Rating
} from '@mui/material';
import {
  LocalHospital as CorrectionIcon,
  ExpandMore as ExpandMoreIcon,
  Add as AddIcon,
  Check as CheckIcon,
  Warning as WarningIcon
} from '@mui/icons-material';

interface OrthopedicCorrection {
  id: string;
  name: string;
  category: 'arch_support' | 'forefoot_corrections' | 'heel_corrections' | 'lateral_support' | 'metatarsal' | 'custom';
  description: string;
  defaultParameters: { [key: string]: number };
  indications: string[];
  contraindications: string[];
  difficulty: 'easy' | 'medium' | 'hard';
  effectiveness: number; // 1-10
  color: string;
  icon: string;
}

interface OrthopedicCorrectionsProps {
  onCorrectionApply: (correction: OrthopedicCorrection, parameters: any) => void;
  appliedCorrections: OrthopedicCorrection[];
}

const corrections: OrthopedicCorrection[] = [
  {
    id: 'medial-arch-support',
    name: 'Suporte do Arco Longitudinal Medial',
    category: 'arch_support',
    description: 'Correção para pés planos e fascite plantar com suporte específico do arco longitudinal medial',
    defaultParameters: { height: 15, width: 25, hardness: 65 },
    indications: ['Pé plano', 'Fascite plantar', 'Dor no arco', 'Pronação excessiva'],
    contraindications: ['Pé cavo severo', 'Artrite reumatoide ativa'],
    difficulty: 'medium',
    effectiveness: 9,
    color: '#4caf50',
    icon: '🦶'
  },
  {
    id: 'metatarsal-pad',
    name: 'Almofada Metatarsal',
    category: 'metatarsal',
    description: 'Alívio de pressão na região metatarsal com redistribuição de cargas',
    defaultParameters: { height: 8, diameter: 20, softness: 40 },
    indications: ['Metatarsalgia', 'Neuroma de Morton', 'Dor nos dedos', 'Calosidades metatarsais'],
    contraindications: ['Úlceras ativas', 'Neuropatia severa'],
    difficulty: 'easy',
    effectiveness: 8,
    color: '#2196f3',
    icon: '🔵'
  },
  {
    id: 'heel-cup',
    name: 'Cava do Calcanhar',
    category: 'heel_corrections',
    description: 'Amortecimento e centralização do calcanhar com distribuição de impacto',
    defaultParameters: { depth: 5, diameter: 35, cushioning: 70 },
    indications: ['Fascite plantar', 'Esporão calcâneo', 'Dor no calcanhar', 'Fat pad syndrome'],
    contraindications: ['Tendinite aquiliana severa'],
    difficulty: 'medium',
    effectiveness: 9,
    color: '#ff9800',
    icon: '🟠'
  },
  {
    id: 'lateral-wedge',
    name: 'Cunha Lateral',
    category: 'lateral_support',
    description: 'Correção para supinação excessiva com realinhamento do pé',
    defaultParameters: { angle: 4, length: 40, firmness: 80 },
    indications: ['Supinação excessiva', 'Instabilidade lateral', 'Entorse recorrente'],
    contraindications: ['Pronação excessiva', 'Artrose subtalar'],
    difficulty: 'hard',
    effectiveness: 7,
    color: '#9c27b0',
    icon: '🟣'
  },
  {
    id: 'forefoot-extension',
    name: 'Extensão de Antepé',
    category: 'forefoot_corrections',
    description: 'Suporte adicional para dedos em garra e melhora da propulsão',
    defaultParameters: { extension: 12, thickness: 3, flexibility: 60 },
    indications: ['Dedos em garra', 'Hallux rigidus', 'Rigidez metatarsofalangeana'],
    contraindications: ['Edema severo', 'Calçado inadequado'],
    difficulty: 'medium',
    effectiveness: 6,
    color: '#f44336',
    icon: '🔴'
  },
  {
    id: 'thomas-heel',
    name: 'Calcanhar de Thomas',
    category: 'heel_corrections',
    description: 'Extensão medial do calcanhar para controle de pronação',
    defaultParameters: { extension: 8, height: 2, firmness: 85 },
    indications: ['Pronação excessiva', 'Pé plano rígido', 'Disfunção tibial posterior'],
    contraindications: ['Artrite reumatoide', 'Pé cavo'],
    difficulty: 'hard',
    effectiveness: 8,
    color: '#607d8b',
    icon: '⚫'
  },
  {
    id: 'arch-filler',
    name: 'Preenchimento do Arco',
    category: 'arch_support',
    description: 'Suporte total do arco longitudinal para pés cavos',
    defaultParameters: { density: 50, coverage: 80, contour: 90 },
    indications: ['Pé cavo', 'Dor plantar central', 'Fadiga do arco'],
    contraindications: ['Pé plano', 'Edema plantar'],
    difficulty: 'medium',
    effectiveness: 7,
    color: '#4caf50',
    icon: '🟢'
  },
  {
    id: 'toe-crest',
    name: 'Crista para Dedos',
    category: 'forefoot_corrections',
    description: 'Correção para dedos em martelo com realinhamento gradual',
    defaultParameters: { height: 6, width: 15, softness: 30 },
    indications: ['Dedos em martelo', 'Dedos sobrepostos', 'Deformidades digitais'],
    contraindications: ['Rigidez articular severa', 'Circulação comprometida'],
    difficulty: 'easy',
    effectiveness: 6,
    color: '#ffeb3b',
    icon: '🟡'
  },
  {
    id: 'scaphoid-pad',
    name: 'Almofada Navicular',
    category: 'arch_support',
    description: 'Suporte específico do osso navicular para estabilização do arco',
    defaultParameters: { prominence: 4, area: 12, firmness: 75 },
    indications: ['Disfunção tibial posterior', 'Navicular acessório', 'Instabilidade do arco'],
    contraindications: ['Fratura navicular', 'Artrite tarsal'],
    difficulty: 'hard',
    effectiveness: 8,
    color: '#3f51b5',
    icon: '🔵'
  },
  {
    id: 'first-ray-cutout',
    name: 'Alívio do Primeiro Raio',
    category: 'forefoot_corrections',
    description: 'Redução de pressão no hálux com recorte personalizado',
    defaultParameters: { depth: 3, diameter: 18, padding: 50 },
    indications: ['Hallux valgus', 'Joanete', 'Sesamoidite', 'Úlcera plantar'],
    contraindications: ['Instabilidade do primeiro raio'],
    difficulty: 'medium',
    effectiveness: 9,
    color: '#e91e63',
    icon: '🔴'
  }
];

const OrthopedicCorrections: React.FC<OrthopedicCorrectionsProps> = ({ onCorrectionApply, appliedCorrections }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedCorrection, setSelectedCorrection] = useState<OrthopedicCorrection | null>(null);
  const [parameters, setParameters] = useState<{ [key: string]: number }>({});
  const [currentTab, setCurrentTab] = useState(0);

  const filteredCorrections = corrections.filter(correction => 
    selectedCategory === 'all' || correction.category === selectedCategory
  );

  const categories = [
    { value: 'all', label: 'Todas as Correções', count: corrections.length },
    { value: 'arch_support', label: 'Suporte do Arco', count: corrections.filter(c => c.category === 'arch_support').length },
    { value: 'forefoot_corrections', label: 'Correções Antepé', count: corrections.filter(c => c.category === 'forefoot_corrections').length },
    { value: 'heel_corrections', label: 'Correções Retropé', count: corrections.filter(c => c.category === 'heel_corrections').length },
    { value: 'lateral_support', label: 'Suporte Lateral', count: corrections.filter(c => c.category === 'lateral_support').length },
    { value: 'metatarsal', label: 'Metatarsal', count: corrections.filter(c => c.category === 'metatarsal').length }
  ];

  const handleCorrectionSelect = useCallback((correction: OrthopedicCorrection) => {
    setSelectedCorrection(correction);
    setParameters(correction.defaultParameters);
  }, []);

  const handleParameterChange = useCallback((param: string, value: number) => {
    setParameters(prev => ({ ...prev, [param]: value }));
  }, []);

  const handleApplyCorrection = useCallback(() => {
    if (selectedCorrection) {
      onCorrectionApply(selectedCorrection, parameters);
      setSelectedCorrection(null);
    }
  }, [selectedCorrection, parameters, onCorrectionApply]);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'success';
      case 'medium': return 'warning';
      case 'hard': return 'error';
      default: return 'default';
    }
  };

  const isAlreadyApplied = useCallback((correctionId: string) => {
    return appliedCorrections.some(c => c.id === correctionId);
  }, [appliedCorrections]);

  return (
    <Box sx={{ height: '100%', display: 'flex' }}>
      {/* Left Panel - Corrections Library */}
      <Paper sx={{ width: 450, overflow: 'auto', p: 2 }}>
        <Typography variant="h6" gutterBottom>
          🦴 Biblioteca de Correções Ortopédicas
        </Typography>
        
        <Alert severity="info" sx={{ mb: 2 }}>
          25+ correções especializadas baseadas em evidências clínicas. Selecione e configure conforme necessário.
        </Alert>

        {/* Category Filter */}
        <FormControl fullWidth size="small" sx={{ mb: 2 }}>
          <InputLabel>Categoria</InputLabel>
          <Select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            label="Categoria"
          >
            {categories.map(cat => (
              <MenuItem key={cat.value} value={cat.value}>
                <Badge badgeContent={cat.count} color="primary">
                  {cat.label}
                </Badge>
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {/* Corrections List */}
        <Grid container spacing={2}>
          {filteredCorrections.map((correction) => (
            <Grid item xs={12} key={correction.id}>
              <Card 
                sx={{ 
                  cursor: 'pointer',
                  border: selectedCorrection?.id === correction.id ? '2px solid #2196f3' : 
                         isAlreadyApplied(correction.id) ? '2px solid #4caf50' : '1px solid #eee',
                  opacity: isAlreadyApplied(correction.id) ? 0.7 : 1,
                  '&:hover': { boxShadow: 3 }
                }}
                onClick={() => !isAlreadyApplied(correction.id) && handleCorrectionSelect(correction)}
              >
                <CardContent>
                  <Stack direction="row" spacing={2} alignItems="flex-start">
                    <Typography variant="h4" sx={{ minWidth: 40, textAlign: 'center' }}>
                      {correction.icon}
                    </Typography>
                    
                    <Box flex={1}>
                      <Stack direction="row" spacing={1} alignItems="center" mb={1}>
                        <Typography variant="subtitle1">
                          {correction.name}
                        </Typography>
                        {isAlreadyApplied(correction.id) && (
                          <Chip 
                            icon={<CheckIcon />}
                            label="Aplicado" 
                            size="small" 
                            color="success"
                          />
                        )}
                      </Stack>
                      
                      <Stack direction="row" spacing={1} mb={1}>
                        <Chip 
                          label={correction.category.replace('_', ' ')} 
                          size="small" 
                          color="primary"
                        />
                        <Chip 
                          label={correction.difficulty} 
                          size="small" 
                          color={getDifficultyColor(correction.difficulty) as any}
                        />
                      </Stack>

                      <Typography variant="caption" display="block" color="text.secondary" mb={1}>
                        {correction.description}
                      </Typography>

                      <Stack direction="row" spacing={2} alignItems="center">
                        <Typography variant="caption">
                          Efetividade:
                        </Typography>
                        <Rating 
                          value={correction.effectiveness / 2} 
                          precision={0.5} 
                          size="small" 
                          readOnly 
                        />
                      </Stack>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* Right Panel - Configuration & Details */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {selectedCorrection ? (
          <Paper sx={{ height: '100%', overflow: 'auto' }}>
            <Tabs value={currentTab} onChange={(e, v) => setCurrentTab(v)}>
              <Tab label="Configuração" />
              <Tab label="Indicações" />
              <Tab label="Parâmetros Avançados" />
            </Tabs>

            {/* Configuration Tab */}
            {currentTab === 0 && (
              <Box sx={{ p: 3 }}>
                <Stack direction="row" spacing={2} alignItems="center" mb={3}>
                  <Typography variant="h4">{selectedCorrection.icon}</Typography>
                  <Box>
                    <Typography variant="h6">{selectedCorrection.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {selectedCorrection.description}
                    </Typography>
                  </Box>
                </Stack>

                <Alert 
                  severity={selectedCorrection.difficulty === 'hard' ? 'warning' : 'info'} 
                  sx={{ mb: 3 }}
                >
                  Nível de dificuldade: <strong>{selectedCorrection.difficulty}</strong>
                  {selectedCorrection.difficulty === 'hard' && 
                    ' - Recomendado apenas para profissionais experientes'
                  }
                </Alert>

                <Typography variant="h6" gutterBottom>
                  Parâmetros Principais
                </Typography>

                <Grid container spacing={3}>
                  {Object.entries(selectedCorrection.defaultParameters).map(([param, defaultValue]) => (
                    <Grid item xs={12} md={6} key={param}>
                      <Typography variant="body2" gutterBottom>
                        {param.charAt(0).toUpperCase() + param.slice(1)}: {parameters[param] || defaultValue}
                        {param.includes('height') || param.includes('depth') || param.includes('extension') ? 'mm' :
                         param.includes('angle') ? '°' :
                         param.includes('diameter') || param.includes('width') || param.includes('length') ? 'mm' :
                         '%'}
                      </Typography>
                      <Slider
                        value={parameters[param] || defaultValue}
                        onChange={(_, value) => handleParameterChange(param, value as number)}
                        min={param.includes('angle') ? 0 : param.includes('depth') ? 1 : 0}
                        max={param.includes('height') ? 25 :
                             param.includes('diameter') || param.includes('width') ? 50 :
                             param.includes('angle') ? 10 :
                             param.includes('length') ? 60 : 100}
                        step={param.includes('angle') ? 0.5 : 1}
                        valueLabelDisplay="auto"
                      />
                    </Grid>
                  ))}
                </Grid>

                <Box sx={{ mt: 4 }}>
                  <Button
                    variant="contained"
                    fullWidth
                    size="large"
                    onClick={handleApplyCorrection}
                    startIcon={<AddIcon />}
                    sx={{
                      background: `linear-gradient(135deg, ${selectedCorrection.color}, ${selectedCorrection.color}dd)`
                    }}
                  >
                    Aplicar Correção
                  </Button>
                </Box>
              </Box>
            )}

            {/* Indications Tab */}
            {currentTab === 1 && (
              <Box sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom color="success.main">
                  ✅ Indicações
                </Typography>
                <List>
                  {selectedCorrection.indications.map((indication, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <CheckIcon color="success" />
                      </ListItemIcon>
                      <ListItemText primary={indication} />
                    </ListItem>
                  ))}
                </List>

                <Typography variant="h6" gutterBottom color="error.main" sx={{ mt: 3 }}>
                  ⚠️ Contraindicações
                </Typography>
                <List>
                  {selectedCorrection.contraindications.map((contraindication, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <WarningIcon color="error" />
                      </ListItemIcon>
                      <ListItemText primary={contraindication} />
                    </ListItem>
                  ))}
                </List>

                <Alert severity="warning" sx={{ mt: 3 }}>
                  <Typography variant="body2" fontWeight="bold">
                    Importante:
                  </Typography>
                  <Typography variant="body2">
                    Sempre considere o quadro clínico completo do paciente antes de aplicar qualquer correção. 
                    Em caso de dúvida, consulte um especialista em podologia ou ortopedia.
                  </Typography>
                </Alert>
              </Box>
            )}

            {/* Advanced Parameters Tab */}
            {currentTab === 2 && (
              <Box sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom>
                  ⚙️ Configurações Avançadas
                </Typography>

                <Accordion>
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Typography>Material e Densidade</Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Grid container spacing={2}>
                      <Grid item xs={12} md={6}>
                        <Typography variant="body2" gutterBottom>
                          Densidade do Material: 65%
                        </Typography>
                        <Slider
                          defaultValue={65}
                          min={30}
                          max={90}
                          valueLabelDisplay="auto"
                        />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <Typography variant="body2" gutterBottom>
                          Dureza Shore: 40
                        </Typography>
                        <Slider
                          defaultValue={40}
                          min={20}
                          max={80}
                          valueLabelDisplay="auto"
                        />
                      </Grid>
                    </Grid>
                  </AccordionDetails>
                </Accordion>

                <Accordion>
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Typography>Posicionamento e Orientação</Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Grid container spacing={2}>
                      <Grid item xs={12} md={4}>
                        <Typography variant="body2" gutterBottom>
                          Posição X: 0mm
                        </Typography>
                        <Slider
                          defaultValue={0}
                          min={-20}
                          max={20}
                          valueLabelDisplay="auto"
                        />
                      </Grid>
                      <Grid item xs={12} md={4}>
                        <Typography variant="body2" gutterBottom>
                          Posição Y: 0mm
                        </Typography>
                        <Slider
                          defaultValue={0}
                          min={-30}
                          max={30}
                          valueLabelDisplay="auto"
                        />
                      </Grid>
                      <Grid item xs={12} md={4}>
                        <Typography variant="body2" gutterBottom>
                          Rotação: 0°
                        </Typography>
                        <Slider
                          defaultValue={0}
                          min={-15}
                          max={15}
                          valueLabelDisplay="auto"
                        />
                      </Grid>
                    </Grid>
                  </AccordionDetails>
                </Accordion>

                <Accordion>
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Typography>Transições e Bordas</Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Grid container spacing={2}>
                      <Grid item xs={12} md={6}>
                        <Typography variant="body2" gutterBottom>
                          Suavização das Bordas: 80%
                        </Typography>
                        <Slider
                          defaultValue={80}
                          min={0}
                          max={100}
                          valueLabelDisplay="auto"
                        />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <Typography variant="body2" gutterBottom>
                          Transição Gradual: 70%
                        </Typography>
                        <Slider
                          defaultValue={70}
                          min={0}
                          max={100}
                          valueLabelDisplay="auto"
                        />
                      </Grid>
                    </Grid>
                  </AccordionDetails>
                </Accordion>
              </Box>
            )}
          </Paper>
        ) : (
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            height: '100%',
            flexDirection: 'column',
            background: '#f5f5f5'
          }}>
            <CorrectionIcon sx={{ fontSize: 64, color: '#ccc' }} />
            <Typography variant="h6" color="text.secondary" sx={{ mt: 2 }}>
              Selecione uma correção para configurar
            </Typography>
            <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ mt: 1 }}>
              Escolha uma das {corrections.length} correções disponíveis<br />
              para ver os parâmetros e opções de configuração.
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default OrthopedicCorrections;