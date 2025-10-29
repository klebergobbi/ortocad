import React from 'react';
import {
  Box,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Alert
} from '@mui/material';
import {
  CheckCircle as CheckIcon,
  Upload as ImportIcon,
  Category as TemplateIcon,
  LocalHospital as CorrectionIcon,
  Build as BuildIcon,
  Assessment as AssessmentIcon,
  AutoAwesome as AIIcon,
  Timeline as WearIcon,
  Healing as TherapyIcon,
  DataArray as DataIcon
} from '@mui/icons-material';

const SimpleModulePanel: React.FC = () => {
  const modules = [
    { name: 'Importação 3D', description: 'Processamento STL, PLY, OBJ', icon: <ImportIcon />, color: '#667eea' },
    { name: 'Biblioteca de Templates', description: 'Modelos de calçados', icon: <TemplateIcon />, color: '#4caf50' },
    { name: 'Correções Ortopédicas', description: 'Biblioteca biomecânica', icon: <CorrectionIcon />, color: '#ff6b6b' },
    { name: 'Sistema CAM', description: 'Geração G-Code', icon: <BuildIcon />, color: '#feca57' },
    { name: 'Controle de Qualidade', description: 'Validação ISO/FDA', icon: <AssessmentIcon />, color: '#a55eea' },
    { name: 'Assistente IA', description: 'Análise inteligente', icon: <AIIcon />, color: '#fd79a8' },
    { name: 'Análise de Desgaste', description: 'Predição de vida útil', icon: <WearIcon />, color: '#26de81' },
    { name: 'Designer Terapêutico', description: 'Calçados medicinais', icon: <TherapyIcon />, color: '#2196f3' },
    { name: 'Sistema Import/Export', description: 'Múltiplos formatos', icon: <DataIcon />, color: '#ff9800' }
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, color: '#2c3e50' }}>
        OrtoClean Professional
      </Typography>
      
      <Typography variant="body1" sx={{ mb: 4, color: '#7f8c8d' }}>
        Sistema integrado para design e manufatura de produtos ortopédicos
      </Typography>

      <Grid container spacing={3}>
        {modules.map((module, index) => (
          <Grid item xs={12} sm={6} md={4} key={index}>
            <Card 
              sx={{ 
                height: '100%',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: '0 8px 25px rgba(0,0,0,0.15)'
                }
              }}
            >
              <CardContent sx={{ textAlign: 'center', p: 3 }}>
                <Box 
                  sx={{ 
                    width: 64, 
                    height: 64, 
                    borderRadius: 2, 
                    background: `linear-gradient(135deg, ${module.color}, ${module.color}80)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 2
                  }}
                >
                  {React.cloneElement(module.icon, { 
                    sx: { color: '#fff', fontSize: 32 } 
                  })}
                </Box>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  {module.name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {module.description}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Box sx={{ mt: 4, p: 3, background: 'linear-gradient(135deg, #f8f9fa, #e9ecef)', borderRadius: 2 }}>
        <Typography variant="h6" gutterBottom sx={{ color: '#2c3e50', fontWeight: 600 }}>
          Sistema Profissional
        </Typography>
        <Typography variant="body2" sx={{ color: '#6c757d' }}>
          Plataforma completa para desenvolvimento de palmilhas, formas de calçados e produtos ortopédicos personalizados.
          Integração total desde a captura 3D até a manufatura final.
        </Typography>
      </Box>
    </Box>
  );
};

export default SimpleModulePanel;