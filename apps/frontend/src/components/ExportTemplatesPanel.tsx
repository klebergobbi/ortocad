import React, { useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  TextField,
  Chip,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Stepper,
  Step,
  StepLabel,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider
} from '@mui/material';
import {
  FileDownload,
  Print,
  CloudUpload,
  Save,
  Settings,
  ExpandMore,
  CheckCircle,
  Warning,
  Info,
  Build,
  Description,
  QrCode,
  Timeline,
  PictureAsPdf,
  Inventory
} from '@mui/icons-material';

interface ExportTemplate {
  id: string;
  name: string;
  description: string;
  format: 'stl' | 'obj' | 'ply' | 'step' | 'pdf' | 'techfeet';
  category: 'medical' | 'manufacturing' | 'analysis' | 'documentation';
  settings: {
    resolution: 'low' | 'medium' | 'high' | 'ultra';
    units: 'mm' | 'cm' | 'inches';
    includeCorrections: boolean;
    includeMeasurements: boolean;
    includeAnalysis: boolean;
  };
  compatibility: string[];
  estimatedSize: string;
}

interface ExportTemplatesPanelProps {
  onExport: (template: ExportTemplate, customSettings?: any) => void;
  materialType: string;
  size: number;
  corrections: any[];
}

const exportTemplates: ExportTemplate[] = [
  {
    id: 'techfeet-professional',
    name: 'TechFeet Professional',
    description: 'Formato nativo para impressoras TechFeet com todas as correções',
    format: 'techfeet',
    category: 'manufacturing',
    settings: {
      resolution: 'ultra',
      units: 'mm',
      includeCorrections: true,
      includeMeasurements: true,
      includeAnalysis: true
    },
    compatibility: ['TechFeet Printer Pro', 'TechFeet Studio', 'TechFeet Desktop'],
    estimatedSize: '2.5 MB'
  },
  {
    id: 'stl-high-quality',
    name: 'STL Alta Qualidade',
    description: 'Arquivo STL otimizado para impressão 3D profissional',
    format: 'stl',
    category: 'manufacturing',
    settings: {
      resolution: 'high',
      units: 'mm',
      includeCorrections: true,
      includeMeasurements: false,
      includeAnalysis: false
    },
    compatibility: ['Formlabs', 'Ultimaker', 'Prusa', 'Stratasys'],
    estimatedSize: '8.2 MB'
  },
  {
    id: 'step-cad',
    name: 'STEP CAD/CAM',
    description: 'Formato STEP para sistemas CAD/CAM industriais',
    format: 'step',
    category: 'manufacturing',
    settings: {
      resolution: 'ultra',
      units: 'mm',
      includeCorrections: true,
      includeMeasurements: true,
      includeAnalysis: false
    },
    compatibility: ['SolidWorks', 'AutoCAD', 'Fusion 360', 'Inventor'],
    estimatedSize: '1.8 MB'
  },
  {
    id: 'medical-report',
    name: 'Relatório Médico Completo',
    description: 'PDF com análise biomecânica, medições e recomendações',
    format: 'pdf',
    category: 'medical',
    settings: {
      resolution: 'high',
      units: 'mm',
      includeCorrections: true,
      includeMeasurements: true,
      includeAnalysis: true
    },
    compatibility: ['Adobe Reader', 'Sistemas Hospitalares', 'Prontuário Eletrônico'],
    estimatedSize: '850 KB'
  },
  {
    id: 'analysis-data',
    name: 'Dados de Análise',
    description: 'Dados estruturados para análise científica e pesquisa',
    format: 'obj',
    category: 'analysis',
    settings: {
      resolution: 'medium',
      units: 'mm',
      includeCorrections: false,
      includeMeasurements: true,
      includeAnalysis: true
    },
    compatibility: ['MATLAB', 'Python', 'R', 'Excel'],
    estimatedSize: '450 KB'
  },
  {
    id: 'production-package',
    name: 'Pacote de Produção',
    description: 'Kit completo com STL, documentação e QR code',
    format: 'stl',
    category: 'manufacturing',
    settings: {
      resolution: 'high',
      units: 'mm',
      includeCorrections: true,
      includeMeasurements: true,
      includeAnalysis: true
    },
    compatibility: ['Produção em Massa', 'Controle de Qualidade'],
    estimatedSize: '12.5 MB'
  }
];

const ExportTemplatesPanel: React.FC<ExportTemplatesPanelProps> = ({
  onExport,
  materialType,
  size,
  corrections
}) => {
  const [selectedTemplate, setSelectedTemplate] = useState<ExportTemplate | null>(null);
  const [customSettings, setCustomSettings] = useState<any>({});
  const [exportDialog, setExportDialog] = useState(false);
  const [exportStep, setExportStep] = useState(0);
  const [exportProgress, setExportProgress] = useState(0);

  const handleTemplateSelect = (template: ExportTemplate) => {
    setSelectedTemplate(template);
    setCustomSettings(template.settings);
    setExportDialog(true);
  };

  const handleExport = () => {
    if (!selectedTemplate) return;

    setExportStep(1);
    setExportProgress(0);

    // Simular processo de exportação
    const progressInterval = setInterval(() => {
      setExportProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          setExportStep(2);
          setTimeout(() => {
            onExport(selectedTemplate, customSettings);
            setExportDialog(false);
            setExportStep(0);
            setExportProgress(0);
          }, 1500);
          return 100;
        }
        return prev + 20;
      });
    }, 500);
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'medical': return <Description />;
      case 'manufacturing': return <Build />;
      case 'analysis': return <Timeline />;
      case 'documentation': return <PictureAsPdf />;
      default: return <Inventory />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'medical': return '#4caf50';
      case 'manufacturing': return '#2196f3';
      case 'analysis': return '#ff9800';
      case 'documentation': return '#9c27b0';
      default: return '#607d8b';
    }
  };

  const getFormatColor = (format: string) => {
    switch (format) {
      case 'techfeet': return '#e91e63';
      case 'stl': return '#3f51b5';
      case 'step': return '#00bcd4';
      case 'pdf': return '#f44336';
      case 'obj': return '#8bc34a';
      default: return '#9e9e9e';
    }
  };

  const exportSteps = ['Configuração', 'Processamento', 'Concluído'];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h6" sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
        <FileDownload />
        Templates de Exportação TechFeet
      </Typography>

      <Grid container spacing={3}>
        {exportTemplates.map((template) => (
          <Grid item xs={12} md={6} lg={4} key={template.id}>
            <Card
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                '&:hover': { boxShadow: 6 },
                border: `2px solid ${getCategoryColor(template.category)}20`
              }}
            >
              <CardContent sx={{ flexGrow: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  {getCategoryIcon(template.category)}
                  <Typography variant="h6" component="h3">
                    {template.name}
                  </Typography>
                </Box>

                <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                  {template.description}
                </Typography>

                <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
                  <Chip
                    label={template.format.toUpperCase()}
                    size="small"
                    sx={{
                      bgcolor: getFormatColor(template.format),
                      color: 'white',
                      fontWeight: 'bold'
                    }}
                  />
                  <Chip
                    label={template.category}
                    size="small"
                    variant="outlined"
                    sx={{ borderColor: getCategoryColor(template.category) }}
                  />
                </Stack>

                <Typography variant="caption" color="textSecondary" sx={{ display: 'block', mb: 1 }}>
                  <strong>Tamanho estimado:</strong> {template.estimatedSize}
                </Typography>

                <Typography variant="caption" color="textSecondary" sx={{ display: 'block', mb: 1 }}>
                  <strong>Resolução:</strong> {template.settings.resolution}
                </Typography>

                <Box sx={{ mt: 2 }}>
                  <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 'bold' }}>
                    Compatibilidade:
                  </Typography>
                  {template.compatibility.slice(0, 2).map((comp, index) => (
                    <Typography key={index} variant="caption" color="textSecondary" sx={{ display: 'block' }}>
                      • {comp}
                    </Typography>
                  ))}
                  {template.compatibility.length > 2 && (
                    <Typography variant="caption" color="textSecondary">
                      +{template.compatibility.length - 2} mais...
                    </Typography>
                  )}
                </Box>
              </CardContent>

              <CardActions>
                <Button
                  fullWidth
                  variant="contained"
                  onClick={() => handleTemplateSelect(template)}
                  startIcon={template.format === 'techfeet' ? <Print /> : <FileDownload />}
                  sx={{
                    bgcolor: getCategoryColor(template.category),
                    '&:hover': {
                      bgcolor: getCategoryColor(template.category) + 'dd'
                    }
                  }}
                >
                  {template.format === 'techfeet' ? 'Imprimir' : 'Exportar'}
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Dialog de Exportação */}
      <Dialog
        open={exportDialog}
        onClose={() => setExportDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {selectedTemplate?.name}
        </DialogTitle>

        <DialogContent>
          <Stepper activeStep={exportStep} sx={{ mb: 3 }}>
            {exportSteps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {exportStep === 0 && selectedTemplate && (
            <Box>
              <Alert severity="info" sx={{ mb: 3 }}>
                Configurando exportação para {selectedTemplate.name}
              </Alert>

              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Resolução</InputLabel>
                    <Select
                      value={customSettings.resolution || 'high'}
                      label="Resolução"
                      onChange={(e) => setCustomSettings({
                        ...customSettings,
                        resolution: e.target.value
                      })}
                    >
                      <MenuItem value="low">Baixa (rápido)</MenuItem>
                      <MenuItem value="medium">Média (balanceado)</MenuItem>
                      <MenuItem value="high">Alta (recomendado)</MenuItem>
                      <MenuItem value="ultra">Ultra (melhor qualidade)</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Unidades</InputLabel>
                    <Select
                      value={customSettings.units || 'mm'}
                      label="Unidades"
                      onChange={(e) => setCustomSettings({
                        ...customSettings,
                        units: e.target.value
                      })}
                    >
                      <MenuItem value="mm">Milímetros (mm)</MenuItem>
                      <MenuItem value="cm">Centímetros (cm)</MenuItem>
                      <MenuItem value="inches">Polegadas (in)</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="subtitle2" sx={{ mb: 2 }}>
                    Incluir nos dados de exportação:
                  </Typography>

                  <Stack spacing={1}>
                    <Box>
                      <input
                        type="checkbox"
                        id="corrections"
                        checked={customSettings.includeCorrections || false}
                        onChange={(e) => setCustomSettings({
                          ...customSettings,
                          includeCorrections: e.target.checked
                        })}
                      />
                      <label htmlFor="corrections" style={{ marginLeft: 8 }}>
                        Correções ortopédicas ({corrections.length} aplicadas)
                      </label>
                    </Box>

                    <Box>
                      <input
                        type="checkbox"
                        id="measurements"
                        checked={customSettings.includeMeasurements || false}
                        onChange={(e) => setCustomSettings({
                          ...customSettings,
                          includeMeasurements: e.target.checked
                        })}
                      />
                      <label htmlFor="measurements" style={{ marginLeft: 8 }}>
                        Medições antropométricas
                      </label>
                    </Box>

                    <Box>
                      <input
                        type="checkbox"
                        id="analysis"
                        checked={customSettings.includeAnalysis || false}
                        onChange={(e) => setCustomSettings({
                          ...customSettings,
                          includeAnalysis: e.target.checked
                        })}
                      />
                      <label htmlFor="analysis" style={{ marginLeft: 8 }}>
                        Análise biomecânica
                      </label>
                    </Box>
                  </Stack>
                </Grid>

                <Grid item xs={12}>
                  <Accordion>
                    <AccordionSummary expandIcon={<ExpandMore />}>
                      <Typography>Detalhes do arquivo</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                      <List dense>
                        <ListItem>
                          <ListItemIcon><Info /></ListItemIcon>
                          <ListItemText
                            primary="Material"
                            secondary={materialType.toUpperCase()}
                          />
                        </ListItem>
                        <ListItem>
                          <ListItemIcon><Info /></ListItemIcon>
                          <ListItemText
                            primary="Tamanho"
                            secondary={`${size} BR`}
                          />
                        </ListItem>
                        <ListItem>
                          <ListItemIcon><Info /></ListItemIcon>
                          <ListItemText
                            primary="Formato"
                            secondary={selectedTemplate.format.toUpperCase()}
                          />
                        </ListItem>
                        <ListItem>
                          <ListItemIcon><Info /></ListItemIcon>
                          <ListItemText
                            primary="Tamanho estimado"
                            secondary={selectedTemplate.estimatedSize}
                          />
                        </ListItem>
                      </List>
                    </AccordionDetails>
                  </Accordion>
                </Grid>
              </Grid>
            </Box>
          )}

          {exportStep === 1 && (
            <Box textAlign="center" sx={{ py: 4 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Processando exportação...
              </Typography>
              <Box sx={{ width: '100%', mb: 2 }}>
                <div style={{
                  width: '100%',
                  height: 8,
                  backgroundColor: '#e0e0e0',
                  borderRadius: 4,
                  overflow: 'hidden'
                }}>
                  <div style={{
                    width: `${exportProgress}%`,
                    height: '100%',
                    backgroundColor: '#2196f3',
                    transition: 'width 0.3s ease'
                  }} />
                </div>
              </Box>
              <Typography variant="caption" color="textSecondary">
                {exportProgress}% concluído
              </Typography>
            </Box>
          )}

          {exportStep === 2 && (
            <Box textAlign="center" sx={{ py: 4 }}>
              <CheckCircle sx={{ fontSize: 64, color: '#4caf50', mb: 2 }} />
              <Typography variant="h6" sx={{ mb: 1 }}>
                Exportação concluída!
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Arquivo pronto para download ou impressão
              </Typography>
            </Box>
          )}
        </DialogContent>

        <DialogActions>
          {exportStep === 0 && (
            <>
              <Button onClick={() => setExportDialog(false)}>
                Cancelar
              </Button>
              <Button
                variant="contained"
                onClick={handleExport}
                startIcon={selectedTemplate?.format === 'techfeet' ? <Print /> : <FileDownload />}
              >
                {selectedTemplate?.format === 'techfeet' ? 'Imprimir' : 'Exportar'}
              </Button>
            </>
          )}

          {exportStep === 2 && (
            <Button
              variant="contained"
              onClick={() => setExportDialog(false)}
              startIcon={<CheckCircle />}
            >
              Finalizar
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ExportTemplatesPanel;