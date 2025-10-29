import { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Grid,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
} from '@mui/material';
import { insoleTemplates, applyTemplate, InsoleTemplate } from '../ThreeD/InsoleTemplates';

interface TemplateSelectorProps {
  onApplyTemplate: (elements: any[]) => void;
  onClearElements: () => void;
}

export default function TemplateSelector({ onApplyTemplate, onClearElements }: TemplateSelectorProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<InsoleTemplate | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const handleTemplateSelect = (template: InsoleTemplate) => {
    setSelectedTemplate(template);
    setPreviewOpen(true);
  };

  const handleApplyTemplate = () => {
    if (selectedTemplate) {
      const elements = applyTemplate(selectedTemplate);
      onApplyTemplate(elements);
      setPreviewOpen(false);
      setSelectedTemplate(null);
    }
  };

  const handleClearAndApply = () => {
    onClearElements();
    setTimeout(() => handleApplyTemplate(), 100);
  };

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Templates de Palmilhas
      </Typography>
      
      <Typography variant="body2" color="textSecondary" paragraph>
        Escolha um template baseado na patologia do paciente
      </Typography>

      <Grid container spacing={2}>
        {insoleTemplates.map((template) => (
          <Grid item xs={12} key={template.id}>
            <Card 
              variant="outlined"
              sx={{ 
                cursor: 'pointer',
                '&:hover': { boxShadow: 2 },
                transition: 'box-shadow 0.2s'
              }}
              onClick={() => handleTemplateSelect(template)}
            >
              <CardContent sx={{ p: 2 }}>
                <Typography variant="subtitle1" gutterBottom>
                  {template.name}
                </Typography>
                
                <Typography variant="body2" color="textSecondary" paragraph>
                  {template.description}
                </Typography>
                
                <Box display="flex" gap={0.5} flexWrap="wrap">
                  {template.indication.map((indication) => (
                    <Chip
                      key={indication}
                      label={indication}
                      size="small"
                      variant="outlined"
                      color="primary"
                    />
                  ))}
                </Box>
                
                <Typography variant="caption" color="textSecondary" sx={{ mt: 1, display: 'block' }}>
                  {template.elements.length} elementos • Clique para visualizar
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Preview Dialog */}
      <Dialog 
        open={previewOpen} 
        onClose={() => setPreviewOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Preview: {selectedTemplate?.name}
        </DialogTitle>
        
        <DialogContent>
          <Typography variant="body1" paragraph>
            {selectedTemplate?.description}
          </Typography>
          
          <Typography variant="h6" gutterBottom>
            Indicações:
          </Typography>
          <Box display="flex" gap={1} flexWrap="wrap" mb={2}>
            {selectedTemplate?.indication.map((indication) => (
              <Chip
                key={indication}
                label={indication}
                size="small"
                color="primary"
              />
            ))}
          </Box>
          
          <Typography variant="h6" gutterBottom>
            Elementos incluídos:
          </Typography>
          <List dense>
            {selectedTemplate?.elements.map((element, index) => (
              <ListItem key={index}>
                <ListItemText
                  primary={getElementDisplayName(element.type)}
                  secondary={`Espessura: ${element.thickness}mm • Shore: ${element.shoreValue} • Posição: (${element.position.x}, ${element.position.y})`}
                />
              </ListItem>
            ))}
          </List>
        </DialogContent>
        
        <DialogActions>
          <Button onClick={() => setPreviewOpen(false)}>
            Cancelar
          </Button>
          <Button onClick={handleApplyTemplate} variant="outlined">
            Adicionar aos Existentes
          </Button>
          <Button onClick={handleClearAndApply} variant="contained">
            Substituir Tudo
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

function getElementDisplayName(type: string): string {
  const names: Record<string, string> = {
    // Elementos básicos
    'heel-cup': 'Concha Calcânea',
    'arch-support': 'Suporte de Arco Longitudinal',
    'metatarsal-pad': 'Almofada Metatarsal',
    'lateral-wedge': 'Cunha Lateral',
    'medial-wedge': 'Cunha Medial',
    'dancer-pad': 'Almofada Sesamoide',
    'heel-lift': 'Elevação Calcânea',
    
    // Elementos específicos por patologia
    'morton-pad': 'Almofada para Morton',
    'metatarsal-bar': 'Barra Metatarsal',
    'heel-ring': 'Anel Calcâneo',
    'total-contact': 'Contato Total',
    'medial-arch-support': 'Suporte Arco Medial',
    'toe-separator': 'Separador de Dedos',
    'sesamoid-relief': 'Alívio Sesamóide',
    'achilles-relief': 'Alívio Aquiles',
    'protective-dome': 'Domo Protetor',
    'lateral-filling': 'Preenchimento Lateral',
    'forefoot-rocker': 'Balancim Anterior',
    'ankle-support': 'Suporte de Tornozelo',
    'shock-absorber': 'Absorvedor de Impacto',
    'stabilizer': 'Estabilizador',
  };
  return names[type] || type;
}