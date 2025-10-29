import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  Chip,
  Alert,
  Tabs,
  Tab,
  Slider,
  Switch,
  FormControlLabel,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  LinearProgress
} from '@mui/material';
import {
  Healing as TherapyIcon,
  LocalHospital as MedicalIcon,
  Tune as CustomizeIcon,
  Palette as DesignIcon,
  Construction as BuildIcon,
  CheckCircle as CheckIcon,
  Warning as WarningIcon,
  Security as SafetyIcon
} from '@mui/icons-material';

interface TherapeuticCondition {
  id: string;
  name: string;
  description: string;
  requirements: string[];
  contraindications: string[];
  recommendedFeatures: string[];
}

interface SlipperDesign {
  id: string;
  name: string;
  therapeuticPurpose: string;
  targetConditions: string[];
  materials: {
    sole: string;
    upper: string;
    lining: string;
    cushioning: string;
  };
  features: {
    antiSlip: boolean;
    antibacterial: boolean;
    breathable: boolean;
    washable: boolean;
    adjustableStraps: boolean;
    extraWide: boolean;
    seamless: boolean;
    compressionRelief: boolean;
  };
  specifications: {
    soleThickness: number;
    heelHeight: number;
    toeBoxHeight: number;
    arch: number;
    cushioningLevel: number;
    firmness: number;
  };
  compliance: string[];
  estimatedCost: number;
  productionTime: number;
}

const TherapeuticSlipperDesigner: React.FC = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [selectedConditions, setSelectedConditions] = useState<string[]>([]);
  const [currentDesign, setCurrentDesign] = useState<SlipperDesign | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const therapeuticConditions: TherapeuticCondition[] = [
    {
      id: 'diabetic_foot',
      name: 'Pé Diabético',
      description: 'Pacientes com diabetes que necessitam cuidados especiais nos pés',
      requirements: ['Sem costuras internas', 'Material respirável', 'Proteção total', 'Fácil calce'],
      contraindications: ['Materiais duros', 'Costuras salientes', 'Ajuste apertado'],
      recommendedFeatures: ['Extra profundo', 'Material antimicrobiano', 'Sola rígida', 'Fechamento ajustável']
    },
    {
      id: 'plantar_fasciitis',
      name: 'Fascite Plantar',
      description: 'Inflamação da fáscia plantar causando dor no calcanhar',
      requirements: ['Suporte de arco', 'Amortecimento no calcanhar', 'Estabilidade'],
      contraindications: ['Sola plana', 'Falta de suporte', 'Material muito mole'],
      recommendedFeatures: ['Arco anatômico', 'Gel no calcanhar', 'Contorno rígido']
    },
    {
      id: 'arthritis',
      name: 'Artrite/Artrose',
      description: 'Condições articulares que causam dor e rigidez',
      requirements: ['Fácil calce', 'Amortecimento superior', 'Redução de impacto'],
      contraindications: ['Calce difícil', 'Material rígido', 'Falta de amortecimento'],
      recommendedFeatures: ['Velcro ou elástico', 'Memory foam', 'Sola flexível']
    },
    {
      id: 'post_surgery',
      name: 'Pós-Cirúrgico',
      description: 'Recuperação após cirurgias nos pés ou tornozelos',
      requirements: ['Proteção total', 'Fácil higienização', 'Ajuste sem pressão'],
      contraindications: ['Pressão em pontos cirúrgicos', 'Material não lavável'],
      recommendedFeatures: ['Material hospitalar', 'Lavável em máquina', 'Ajuste variável']
    },
    {
      id: 'elderly',
      name: 'Idosos/Mobilidade Reduzida',
      description: 'Pessoas idosas com dificuldades de mobilidade',
      requirements: ['Anti-derrapante', 'Fácil calce', 'Estabilidade', 'Conforto'],
      contraindications: ['Sola lisa', 'Calce complicado', 'Falta de suporte'],
      recommendedFeatures: ['Sola antiderrapante', 'Sem cadarços', 'Suporte lateral']
    },
    {
      id: 'neuropathy',
      name: 'Neuropatia Periférica',
      description: 'Perda de sensibilidade nos pés',
      requirements: ['Proteção extra', 'Inspeção visual fácil', 'Material macio'],
      contraindications: ['Pontos de pressão', 'Material opaco', 'Costuras internas'],
      recommendedFeatures: ['Design sem costuras', 'Material translúcido', 'Proteção 360°']
    }
  ];

  const generateTherapeuticDesign = () => {
    setIsGenerating(true);
    
    setTimeout(() => {
      const selectedConditionObjects = therapeuticConditions.filter(c => 
        selectedConditions.includes(c.id)
      );
      
      const materials = {
        sole: selectedConditions.includes('diabetic_foot') ? 'TPU Médico Antimicrobiano' : 
              selectedConditions.includes('elderly') ? 'Borracha Antiderrapante Premium' : 
              'EVA Terapêutico Densidade Dupla',
        upper: selectedConditions.includes('post_surgery') ? 'Tecido Hospitalar Lavável' :
               selectedConditions.includes('diabetic_foot') ? 'Mesh Antimicrobiano Seamless' :
               'Lycra Respirável Antibacteriana',
        lining: 'Bamboo Fiber Hipoalergênico',
        cushioning: selectedConditions.includes('arthritis') ? 'Memory Foam Viscoelástico' :
                   selectedConditions.includes('plantar_fasciitis') ? 'Gel Terapêutico + EVA' :
                   'Espuma Ortopédica Dupla Densidade'
      };

      const features = {
        antiSlip: selectedConditions.includes('elderly') || selectedConditions.includes('post_surgery'),
        antibacterial: selectedConditions.includes('diabetic_foot') || selectedConditions.includes('post_surgery'),
        breathable: true,
        washable: selectedConditions.includes('post_surgery') || selectedConditions.includes('diabetic_foot'),
        adjustableStraps: selectedConditions.includes('arthritis') || selectedConditions.includes('post_surgery'),
        extraWide: selectedConditions.includes('diabetic_foot') || selectedConditions.includes('neuropathy'),
        seamless: selectedConditions.includes('diabetic_foot') || selectedConditions.includes('neuropathy'),
        compressionRelief: selectedConditions.includes('neuropathy') || selectedConditions.includes('diabetic_foot')
      };

      const specifications = {
        soleThickness: selectedConditions.includes('plantar_fasciitis') ? 25 : 
                      selectedConditions.includes('arthritis') ? 30 : 20,
        heelHeight: selectedConditions.includes('plantar_fasciitis') ? 15 : 10,
        toeBoxHeight: selectedConditions.includes('diabetic_foot') ? 25 : 
                     selectedConditions.includes('neuropathy') ? 23 : 18,
        arch: selectedConditions.includes('plantar_fasciitis') ? 85 : 70,
        cushioningLevel: selectedConditions.includes('arthritis') ? 95 : 80,
        firmness: selectedConditions.includes('diabetic_foot') ? 30 : 
                 selectedConditions.includes('plantar_fasciitis') ? 70 : 50
      };

      const compliance = [];
      if (selectedConditions.includes('diabetic_foot')) {
        compliance.push('PDAC A5513 (Diabetic Shoes)', 'ISO 20344 Medical', 'FDA Class I');
      }
      if (selectedConditions.includes('post_surgery')) {
        compliance.push('ISO 14971 Medical Risk', 'ANVISA Classe I');
      }
      compliance.push('ISO 20344 Safety', 'CE Medical Device');

      const design: SlipperDesign = {
        id: `design_${Date.now()}`,
        name: `Chinelo Terapêutico ${selectedConditionObjects.map(c => c.name).join(' + ')}`,
        therapeuticPurpose: selectedConditionObjects.map(c => c.description).join(' | '),
        targetConditions: selectedConditions,
        materials,
        features,
        specifications,
        compliance,
        estimatedCost: 85 + (selectedConditions.length * 25),
        productionTime: 4 + (selectedConditions.length * 1.5)
      };

      setCurrentDesign(design);
      setIsGenerating(false);
    }, 3000);
  };

  const updateSpecification = (key: keyof SlipperDesign['specifications'], value: number) => {
    if (currentDesign) {
      setCurrentDesign({
        ...currentDesign,
        specifications: {
          ...currentDesign.specifications,
          [key]: value
        }
      });
    }
  };

  const toggleFeature = (key: keyof SlipperDesign['features']) => {
    if (currentDesign) {
      setCurrentDesign({
        ...currentDesign,
        features: {
          ...currentDesign.features,
          [key]: !currentDesign.features[key]
        }
      });
    }
  };

  const getComplianceColor = (compliance: string) => {
    if (compliance.includes('FDA') || compliance.includes('ANVISA')) return 'error';
    if (compliance.includes('ISO')) return 'warning';
    return 'info';
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <TherapyIcon color="primary" />
        Designer de Chinelos Terapêuticos
      </Typography>

      <Alert severity="info" sx={{ mb: 3 }}>
        <Typography variant="subtitle1" gutterBottom>
          Sistema Especializado para Calçados Medicinais
        </Typography>
        <Typography variant="body2">
          Design automatizado de chinelos terapêuticos baseado em condições médicas específicas e requisitos clínicos
        </Typography>
      </Alert>

      <Tabs value={activeTab} onChange={(_, newValue) => setActiveTab(newValue)} sx={{ mb: 3 }}>
        <Tab label="Seleção de Condições" />
        <Tab label="Design Automático" />
        <Tab label="Customização Avançada" />
        <Tab label="Conformidade Médica" />
      </Tabs>

      {activeTab === 0 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Typography variant="h6" gutterBottom>
              Selecione as Condições Terapêuticas
            </Typography>
            
            <Grid container spacing={2}>
              {therapeuticConditions.map((condition) => (
                <Grid item xs={12} md={6} key={condition.id}>
                  <Card 
                    variant={selectedConditions.includes(condition.id) ? "outlined" : "elevation"}
                    sx={{ 
                      cursor: 'pointer',
                      border: selectedConditions.includes(condition.id) ? 2 : 1,
                      borderColor: selectedConditions.includes(condition.id) ? 'primary.main' : 'grey.300'
                    }}
                    onClick={() => {
                      if (selectedConditions.includes(condition.id)) {
                        setSelectedConditions(prev => prev.filter(id => id !== condition.id));
                      } else {
                        setSelectedConditions(prev => [...prev, condition.id]);
                      }
                    }}
                  >
                    <CardContent>
                      <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <MedicalIcon color={selectedConditions.includes(condition.id) ? 'primary' : 'action'} />
                        {condition.name}
                        {selectedConditions.includes(condition.id) && <CheckIcon color="primary" />}
                      </Typography>
                      
                      <Typography variant="body2" color="text.secondary" paragraph>
                        {condition.description}
                      </Typography>
                      
                      <Typography variant="subtitle2" gutterBottom>
                        Requisitos Principais:
                      </Typography>
                      <List dense>
                        {condition.requirements.slice(0, 3).map((req, index) => (
                          <ListItem key={index} sx={{ pl: 0 }}>
                            <ListItemIcon sx={{ minWidth: 30 }}>
                              <CheckIcon color="success" fontSize="small" />
                            </ListItemIcon>
                            <ListItemText primary={req} />
                          </ListItem>
                        ))}
                      </List>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Condições Selecionadas
                </Typography>
                
                {selectedConditions.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    Nenhuma condição selecionada
                  </Typography>
                ) : (
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 3 }}>
                    {selectedConditions.map(conditionId => {
                      const condition = therapeuticConditions.find(c => c.id === conditionId);
                      return condition ? (
                        <Chip
                          key={conditionId}
                          label={condition.name}
                          onDelete={() => setSelectedConditions(prev => prev.filter(id => id !== conditionId))}
                          color="primary"
                        />
                      ) : null;
                    })}
                  </Box>
                )}

                <Button
                  fullWidth
                  variant="contained"
                  onClick={generateTherapeuticDesign}
                  disabled={selectedConditions.length === 0 || isGenerating}
                  startIcon={<DesignIcon />}
                >
                  {isGenerating ? 'Gerando Design...' : 'Gerar Design Terapêutico'}
                </Button>

                {isGenerating && (
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Analisando requisitos médicos...
                    </Typography>
                    <LinearProgress />
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {activeTab === 1 && currentDesign && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Card>
              <CardContent>
                <Typography variant="h5" gutterBottom>
                  {currentDesign.name}
                </Typography>
                
                <Typography variant="body1" color="text.secondary" paragraph>
                  {currentDesign.therapeuticPurpose}
                </Typography>

                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Typography variant="h6" gutterBottom>
                      Materiais Selecionados
                    </Typography>
                    <List>
                      <ListItem>
                        <ListItemIcon><BuildIcon /></ListItemIcon>
                        <ListItemText 
                          primary="Sola" 
                          secondary={currentDesign.materials.sole}
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemIcon><BuildIcon /></ListItemIcon>
                        <ListItemText 
                          primary="Cabedal" 
                          secondary={currentDesign.materials.upper}
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemIcon><BuildIcon /></ListItemIcon>
                        <ListItemText 
                          primary="Forro" 
                          secondary={currentDesign.materials.lining}
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemIcon><BuildIcon /></ListItemIcon>
                        <ListItemText 
                          primary="Amortecimento" 
                          secondary={currentDesign.materials.cushioning}
                        />
                      </ListItem>
                    </List>
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <Typography variant="h6" gutterBottom>
                      Características Terapêuticas
                    </Typography>
                    <List>
                      {Object.entries(currentDesign.features).map(([key, value]) => (
                        <ListItem key={key}>
                          <ListItemIcon>
                            {value ? <CheckIcon color="success" /> : <WarningIcon color="disabled" />}
                          </ListItemIcon>
                          <ListItemText 
                            primary={key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                          />
                        </ListItem>
                      ))}
                    </List>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Resumo do Projeto
                </Typography>
                
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Custo Estimado
                  </Typography>
                  <Typography variant="h5" color="primary.main">
                    R$ {currentDesign.estimatedCost.toFixed(2)}
                  </Typography>
                </Box>

                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Tempo de Produção
                  </Typography>
                  <Typography variant="h5" color="info.main">
                    {currentDesign.productionTime.toFixed(1)}h
                  </Typography>
                </Box>

                <Divider sx={{ my: 2 }} />

                <Button
                  fullWidth
                  variant="contained"
                  onClick={() => setActiveTab(2)}
                  startIcon={<CustomizeIcon />}
                >
                  Personalizar Design
                </Button>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {activeTab === 2 && currentDesign && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Ajustes de Especificações
                </Typography>

                <Box sx={{ mb: 3 }}>
                  <Typography variant="body2" gutterBottom>
                    Espessura da Sola: {currentDesign.specifications.soleThickness}mm
                  </Typography>
                  <Slider
                    value={currentDesign.specifications.soleThickness}
                    onChange={(_, value) => updateSpecification('soleThickness', value as number)}
                    min={10}
                    max={35}
                    marks={[
                      { value: 15, label: 'Mínimo' },
                      { value: 25, label: 'Padrão' },
                      { value: 35, label: 'Máximo' }
                    ]}
                  />
                </Box>

                <Box sx={{ mb: 3 }}>
                  <Typography variant="body2" gutterBottom>
                    Altura do Calcanhar: {currentDesign.specifications.heelHeight}mm
                  </Typography>
                  <Slider
                    value={currentDesign.specifications.heelHeight}
                    onChange={(_, value) => updateSpecification('heelHeight', value as number)}
                    min={0}
                    max={20}
                  />
                </Box>

                <Box sx={{ mb: 3 }}>
                  <Typography variant="body2" gutterBottom>
                    Suporte do Arco: {currentDesign.specifications.arch}%
                  </Typography>
                  <Slider
                    value={currentDesign.specifications.arch}
                    onChange={(_, value) => updateSpecification('arch', value as number)}
                    min={0}
                    max={100}
                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Características Personalizadas
                </Typography>

                {Object.entries(currentDesign.features).map(([key, value]) => (
                  <FormControlLabel
                    key={key}
                    control={
                      <Switch
                        checked={value}
                        onChange={() => toggleFeature(key as keyof SlipperDesign['features'])}
                      />
                    }
                    label={key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                  />
                ))}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {activeTab === 3 && currentDesign && (
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <SafetyIcon />
                  Conformidade e Certificações Médicas
                </Typography>

                <Alert severity="warning" sx={{ mb: 3 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    Atenção: Dispositivos Médicos
                  </Typography>
                  <Typography variant="body2">
                    Este design atende requisitos de dispositivos médicos Classe I. Validação clínica requerida.
                  </Typography>
                </Alert>

                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle1" gutterBottom>
                    Certificações Necessárias
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    {currentDesign.compliance.map((cert, index) => (
                      <Chip
                        key={index}
                        label={cert}
                        color={getComplianceColor(cert)}
                        icon={<SafetyIcon />}
                      />
                    ))}
                  </Box>
                </Box>

                <Typography variant="subtitle1" gutterBottom>
                  Especificações Técnicas Detalhadas
                </Typography>
                
                <Grid container spacing={3}>
                  <Grid item xs={12} md={4}>
                    <List dense>
                      <ListItem>
                        <ListItemText 
                          primary="Espessura da Sola" 
                          secondary={`${currentDesign.specifications.soleThickness} mm`}
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemText 
                          primary="Altura do Calcanhar" 
                          secondary={`${currentDesign.specifications.heelHeight} mm`}
                        />
                      </ListItem>
                    </List>
                  </Grid>
                  
                  <Grid item xs={12} md={4}>
                    <List dense>
                      <ListItem>
                        <ListItemText 
                          primary="Suporte do Arco" 
                          secondary={`${currentDesign.specifications.arch}%`}
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemText 
                          primary="Nível de Amortecimento" 
                          secondary={`${currentDesign.specifications.cushioningLevel}%`}
                        />
                      </ListItem>
                    </List>
                  </Grid>
                  
                  <Grid item xs={12} md={4}>
                    <List dense>
                      {Object.entries(currentDesign.materials).slice(0, 2).map(([key, value]) => (
                        <ListItem key={key}>
                          <ListItemText 
                            primary={key.charAt(0).toUpperCase() + key.slice(1)} 
                            secondary={value}
                          />
                        </ListItem>
                      ))}
                    </List>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </Box>
  );
};

export default TherapeuticSlipperDesigner;