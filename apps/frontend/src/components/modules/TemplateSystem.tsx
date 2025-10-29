import React, { useState, useMemo } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  CardMedia,
  List,
  ListItem,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
  TextField,
  Slider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Alert,
  IconButton,
  Tooltip,
  Divider,
  CardActions
} from '@mui/material';
import {
  Category as TemplateIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  Add as AddIcon,
  ContentCopy as CopyIcon,
  Delete as DeleteIcon,
  Straighten as RulerIcon,
  Palette as CustomizeIcon,
  CheckCircle as CheckIcon
} from '@mui/icons-material';
import * as THREE from 'three';

interface Template {
  id: string;
  name: string;
  category: string;
  description: string;
  thumbnail: string;
  parameters: {
    length: { min: number; max: number; default: number; value?: number };
    width: { min: number; max: number; default: number; value?: number };
    height: { min: number; max: number; default: number; value?: number };
    archHeight: { min: number; max: number; default: number; value?: number };
    heelHeight: { min: number; max: number; default: number; value?: number };
    toeBox: { min: number; max: number; default: number; value?: number };
  };
  features: string[];
  applications: string[];
  geometry?: THREE.BufferGeometry;
  customizable: boolean;
  medicalGrade: boolean;
}

const TemplateSystem: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState(0);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [editDialog, setEditDialog] = useState(false);
  const [customizeDialog, setCustomizeDialog] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const predefinedTemplates: Template[] = [
    {
      id: 'insole_basic',
      name: 'Palmilha Básica',
      category: 'palmilhas',
      description: 'Template padrão para palmilhas ortopédicas básicas',
      thumbnail: '🦶',
      parameters: {
        length: { min: 200, max: 320, default: 260 },
        width: { min: 80, max: 120, default: 95 },
        height: { min: 3, max: 15, default: 8 },
        archHeight: { min: 10, max: 30, default: 18 },
        heelHeight: { min: 5, max: 20, default: 12 },
        toeBox: { min: 15, max: 35, default: 25 }
      },
      features: ['Suporte do arco', 'Amortecimento do calcanhar', 'Base antiderrapante'],
      applications: ['Pé plano', 'Fascite plantar', 'Uso geral'],
      customizable: true,
      medicalGrade: true
    },
    {
      id: 'insole_sport',
      name: 'Palmilha Esportiva',
      category: 'palmilhas',
      description: 'Template otimizado para atividades esportivas',
      thumbnail: '🏃',
      parameters: {
        length: { min: 220, max: 300, default: 270 },
        width: { min: 85, max: 115, default: 100 },
        height: { min: 5, max: 18, default: 12 },
        archHeight: { min: 15, max: 35, default: 22 },
        heelHeight: { min: 8, max: 25, default: 18 },
        toeBox: { min: 20, max: 40, default: 30 }
      },
      features: ['Alta absorção de impacto', 'Ventilação', 'Controle de movimento'],
      applications: ['Corrida', 'Esportes de impacto', 'Treinamento'],
      customizable: true,
      medicalGrade: false
    },
    {
      id: 'last_casual',
      name: 'Forma Casual',
      category: 'formas',
      description: 'Forma padrão para calçados casuais',
      thumbnail: '👞',
      parameters: {
        length: { min: 240, max: 320, default: 280 },
        width: { min: 90, max: 130, default: 105 },
        height: { min: 60, max: 100, default: 80 },
        archHeight: { min: 20, max: 40, default: 28 },
        heelHeight: { min: 15, max: 35, default: 25 },
        toeBox: { min: 25, max: 45, default: 35 }
      },
      features: ['Formato anatômico', 'Conforto prolongado', 'Durabilidade'],
      applications: ['Sapatos casuais', 'Tênis urbanos', 'Mocassins'],
      customizable: true,
      medicalGrade: false
    },
    {
      id: 'last_formal',
      name: 'Forma Social',
      category: 'formas',
      description: 'Forma elegante para calçados sociais',
      thumbnail: '👔',
      parameters: {
        length: { min: 250, max: 310, default: 275 },
        width: { min: 85, max: 115, default: 95 },
        height: { min: 55, max: 85, default: 70 },
        archHeight: { min: 18, max: 35, default: 25 },
        heelHeight: { min: 20, max: 45, default: 30 },
        toeBox: { min: 20, max: 35, default: 28 }
      },
      features: ['Perfil elegante', 'Acabamento refinado', 'Proporções clássicas'],
      applications: ['Sapatos sociais', 'Oxford', 'Derby'],
      customizable: true,
      medicalGrade: false
    },
    {
      id: 'midsole_running',
      name: 'Entressola Corrida',
      category: 'entressolas',
      description: 'Entressola otimizada para performance em corrida',
      thumbnail: '⚡',
      parameters: {
        length: { min: 220, max: 300, default: 265 },
        width: { min: 80, max: 120, default: 95 },
        height: { min: 20, max: 45, default: 32 },
        archHeight: { min: 5, max: 15, default: 8 },
        heelHeight: { min: 25, max: 50, default: 38 },
        toeBox: { min: 10, max: 25, default: 15 }
      },
      features: ['Retorno de energia', 'Leveza extrema', 'Respirabilidade'],
      applications: ['Tênis de corrida', 'Running shoes', 'Maratona'],
      customizable: true,
      medicalGrade: false
    },
    {
      id: 'therapeutic_diabetic',
      name: 'Palmilha Diabética',
      category: 'terapêuticas',
      description: 'Template especial para pacientes diabéticos',
      thumbnail: '🏥',
      parameters: {
        length: { min: 210, max: 320, default: 270 },
        width: { min: 85, max: 130, default: 105 },
        height: { min: 8, max: 20, default: 12 },
        archHeight: { min: 12, max: 25, default: 16 },
        heelHeight: { min: 8, max: 18, default: 12 },
        toeBox: { min: 25, max: 45, default: 35 }
      },
      features: ['Redução de pressão', 'Material antimicrobiano', 'Alívio de pontos críticos'],
      applications: ['Pé diabético', 'Úlceras plantares', 'Neuropatia'],
      customizable: true,
      medicalGrade: true
    }
  ];

  const categories = [
    { id: 'all', name: 'Todas', count: predefinedTemplates.length },
    { id: 'palmilhas', name: 'Palmilhas', count: predefinedTemplates.filter(t => t.category === 'palmilhas').length },
    { id: 'formas', name: 'Formas', count: predefinedTemplates.filter(t => t.category === 'formas').length },
    { id: 'entressolas', name: 'Entressolas', count: predefinedTemplates.filter(t => t.category === 'entressolas').length },
    { id: 'terapêuticas', name: 'Terapêuticas', count: predefinedTemplates.filter(t => t.category === 'terapêuticas').length }
  ];

  const filteredTemplates = useMemo(() => {
    return predefinedTemplates.filter(template => {
      const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           template.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchTerm, selectedCategory]);

  const generateGeometry = (template: Template): THREE.BufferGeometry => {
    const params = template.parameters;
    
    switch (template.category) {
      case 'palmilhas':
        // Generate insole-like geometry
        const insoleShape = new THREE.Shape();
        const length = params.length.value || params.length.default;
        const width = params.width.value || params.width.default;
        
        // Create foot-like outline
        insoleShape.moveTo(0, 0);
        insoleShape.lineTo(length * 0.7, 0);
        insoleShape.quadraticCurveTo(length, width * 0.3, length, width * 0.6);
        insoleShape.quadraticCurveTo(length * 0.9, width, length * 0.6, width);
        insoleShape.quadraticCurveTo(length * 0.3, width * 1.1, 0, width * 0.8);
        insoleShape.quadraticCurveTo(-width * 0.2, width * 0.4, 0, 0);
        
        return new THREE.ExtrudeGeometry(insoleShape, {
          depth: params.height.value || params.height.default,
          bevelEnabled: true,
          bevelSize: 2,
          bevelThickness: 1
        });
        
      case 'formas':
        // Generate last-like geometry
        return new THREE.CapsuleGeometry(
          (params.width.value || params.width.default) / 4,
          (params.length.value || params.length.default) / 2,
          8, 16
        );
        
      case 'entressolas':
        // Generate midsole geometry
        return new THREE.BoxGeometry(
          params.length.value || params.length.default,
          params.height.value || params.height.default,
          params.width.value || params.width.default
        );
        
      default:
        return new THREE.BoxGeometry(50, 10, 100);
    }
  };

  const customizeTemplate = (template: Template) => {
    setSelectedTemplate({ ...template });
    setCustomizeDialog(true);
  };

  const saveCustomizedTemplate = () => {
    if (!selectedTemplate) return;
    
    // Generate new geometry with custom parameters
    const geometry = generateGeometry(selectedTemplate);
    setSelectedTemplate({ ...selectedTemplate, geometry });
    setCustomizeDialog(false);
    
    // In a real app, this would save to a database or state management
    console.log('Template customizado salvo:', selectedTemplate);
  };

  const duplicateTemplate = (template: Template) => {
    const newTemplate: Template = {
      ...template,
      id: `${template.id}_copy_${Date.now()}`,
      name: `${template.name} (Cópia)`,
    };
    
    console.log('Template duplicado:', newTemplate);
  };

  const exportTemplate = (template: Template) => {
    const templateData = JSON.stringify(template, null, 2);
    const blob = new Blob([templateData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `template_${template.name.toLowerCase().replace(/\s+/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleParameterChange = (paramName: string, value: number) => {
    if (!selectedTemplate) return;
    
    setSelectedTemplate({
      ...selectedTemplate,
      parameters: {
        ...selectedTemplate.parameters,
        [paramName]: {
          ...selectedTemplate.parameters[paramName as keyof typeof selectedTemplate.parameters],
          value
        }
      }
    });
  };

  return (
    <Box sx={{ height: '100%', overflow: 'auto' }}>
      {/* Header */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Typography variant="h5" gutterBottom>
          Sistema de Templates - Biblioteca Completa
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Biblioteca de templates parametrizáveis para palmilhas, formas e entressolas
        </Typography>
      </Paper>

      {/* Search and Filters */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              placeholder="Buscar templates..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              size="small"
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth size="small">
              <InputLabel>Categoria</InputLabel>
              <Select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                label="Categoria"
              >
                {categories.map((cat) => (
                  <MenuItem key={cat.id} value={cat.id}>
                    {cat.name} ({cat.count})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={() => setEditDialog(true)}
            >
              Novo Template
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Templates Grid */}
      <Grid container spacing={2}>
        {filteredTemplates.map((template) => (
          <Grid item xs={12} sm={6} md={4} key={template.id}>
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <CardContent sx={{ flex: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h4" sx={{ mr: 1 }}>
                    {template.thumbnail}
                  </Typography>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="h6" gutterBottom>
                      {template.name}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 0.5, mb: 1 }}>
                      <Chip 
                        label={template.category} 
                        size="small" 
                        color="primary" 
                        variant="outlined"
                      />
                      {template.medicalGrade && (
                        <Chip 
                          label="Médico" 
                          size="small" 
                          color="error"
                        />
                      )}
                    </Box>
                  </Box>
                </Box>
                
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {template.description}
                </Typography>

                <Typography variant="subtitle2" gutterBottom>
                  Características:
                </Typography>
                <Box sx={{ mb: 2 }}>
                  {template.features.slice(0, 2).map((feature, idx) => (
                    <Chip 
                      key={idx}
                      label={feature}
                      size="small"
                      variant="outlined"
                      sx={{ mr: 0.5, mb: 0.5 }}
                    />
                  ))}
                  {template.features.length > 2 && (
                    <Chip 
                      label={`+${template.features.length - 2}`}
                      size="small"
                      color="info"
                    />
                  )}
                </Box>

                <Typography variant="subtitle2" gutterBottom>
                  Dimensões Padrão:
                </Typography>
                <Typography variant="caption" display="block">
                  C: {template.parameters.length.default}mm
                </Typography>
                <Typography variant="caption" display="block">
                  L: {template.parameters.width.default}mm
                </Typography>
                <Typography variant="caption" display="block">
                  A: {template.parameters.height.default}mm
                </Typography>
              </CardContent>

              <CardActions>
                <Button
                  size="small"
                  startIcon={<CustomizeIcon />}
                  onClick={() => customizeTemplate(template)}
                  disabled={!template.customizable}
                >
                  Customizar
                </Button>
                <IconButton
                  size="small"
                  onClick={() => duplicateTemplate(template)}
                >
                  <CopyIcon />
                </IconButton>
                <IconButton
                  size="small"
                  onClick={() => exportTemplate(template)}
                >
                  <SaveIcon />
                </IconButton>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      {filteredTemplates.length === 0 && (
        <Paper sx={{ p: 4, textAlign: 'center', mt: 2 }}>
          <Typography variant="h6" color="text.secondary">
            Nenhum template encontrado
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Tente alterar os filtros de busca
          </Typography>
        </Paper>
      )}

      {/* Customize Dialog */}
      <Dialog
        open={customizeDialog}
        onClose={() => setCustomizeDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Customizar Template: {selectedTemplate?.name}
        </DialogTitle>
        <DialogContent>
          {selectedTemplate && (
            <Box sx={{ mt: 2 }}>
              <Alert severity="info" sx={{ mb: 3 }}>
                Ajuste os parâmetros abaixo para personalizar o template
              </Alert>

              <Grid container spacing={3}>
                {Object.entries(selectedTemplate.parameters).map(([paramName, config]) => (
                  <Grid item xs={12} md={6} key={paramName}>
                    <Box>
                      <Typography variant="subtitle2" gutterBottom>
                        {paramName === 'length' ? 'Comprimento' :
                         paramName === 'width' ? 'Largura' :
                         paramName === 'height' ? 'Altura' :
                         paramName === 'archHeight' ? 'Altura do Arco' :
                         paramName === 'heelHeight' ? 'Altura do Calcanhar' :
                         paramName === 'toeBox' ? 'Caixa dos Dedos' : paramName}
                        : {config.value || config.default}mm
                      </Typography>
                      <Slider
                        value={config.value || config.default}
                        onChange={(e, value) => handleParameterChange(paramName, value as number)}
                        min={config.min}
                        max={config.max}
                        step={1}
                        marks={[
                          { value: config.min, label: `${config.min}mm` },
                          { value: config.max, label: `${config.max}mm` }
                        ]}
                        valueLabelDisplay="auto"
                      />
                    </Box>
                  </Grid>
                ))}
              </Grid>

              <Divider sx={{ my: 3 }} />

              <Typography variant="h6" gutterBottom>
                Preview das Mudanças
              </Typography>
              <Paper sx={{ p: 2, bgcolor: 'grey.50', textAlign: 'center' }}>
                <Typography variant="h2">{selectedTemplate.thumbnail}</Typography>
                <Typography variant="body2" color="text.secondary">
                  Modelo 3D seria renderizado aqui com as novas dimensões
                </Typography>
              </Paper>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCustomizeDialog(false)}>
            Cancelar
          </Button>
          <Button variant="contained" onClick={saveCustomizedTemplate}>
            Salvar Customização
          </Button>
        </DialogActions>
      </Dialog>

      {/* Create New Template Dialog */}
      <Dialog
        open={editDialog}
        onClose={() => setEditDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Criar Novo Template
        </DialogTitle>
        <DialogContent>
          <Alert severity="info" sx={{ mb: 2 }}>
            Funcionalidade de criação de templates customizados
          </Alert>
          <TextField
            fullWidth
            label="Nome do Template"
            sx={{ mb: 2 }}
          />
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Categoria</InputLabel>
            <Select label="Categoria">
              <MenuItem value="palmilhas">Palmilhas</MenuItem>
              <MenuItem value="formas">Formas</MenuItem>
              <MenuItem value="entressolas">Entressolas</MenuItem>
              <MenuItem value="terapêuticas">Terapêuticas</MenuItem>
            </Select>
          </FormControl>
          <TextField
            fullWidth
            multiline
            rows={3}
            label="Descrição"
            sx={{ mb: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialog(false)}>
            Cancelar
          </Button>
          <Button variant="contained">
            Criar Template
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default TemplateSystem;