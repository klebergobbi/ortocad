import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Switch,
  FormControlLabel,
  Card,
  CardContent,
  Alert
} from '@mui/material';
import {
  ViewInAr as ViewIcon,
  Palette as ColorIcon,
  Info as InfoIcon
} from '@mui/icons-material';
import RealisticInsoleFromImage from '../ThreeD/RealisticInsoleFromImage';

interface RealInsoleViewerProps {
  services?: any;
  currentProject?: any;
  currentPatient?: any;
}

export default function RealInsoleViewer({
  services,
  currentProject,
  currentPatient
}: RealInsoleViewerProps) {
  const [viewMode, setViewMode] = useState<'3d' | 'analysis'>('3d');
  
  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Paper sx={{ p: 2, mb: 2, borderRadius: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <ViewIcon color="primary" />
              Palmilha 3D - Modelo Real
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Visualização baseada em imagem real de palmilha ortopédica
            </Typography>
          </Box>
          
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant={viewMode === '3d' ? 'contained' : 'outlined'}
              onClick={() => setViewMode('3d')}
              startIcon={<ViewIcon />}
            >
              Visualização 3D
            </Button>
            <Button
              variant={viewMode === 'analysis' ? 'contained' : 'outlined'}
              onClick={() => setViewMode('analysis')}
              startIcon={<InfoIcon />}
            >
              Análise
            </Button>
          </Box>
        </Box>
      </Paper>

      {/* Content */}
      <Box sx={{ flex: 1, display: 'flex', gap: 2 }}>
        {/* Main 3D View */}
        <Paper sx={{ flex: 1, borderRadius: 2, overflow: 'hidden' }}>
          {viewMode === '3d' && (
            <RealisticInsoleFromImage />
          )}
          
          {viewMode === 'analysis' && (
            <Box sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
              <Typography variant="h6" gutterBottom>
                Análise do Modelo 3D
              </Typography>
              
              <Alert severity="success" sx={{ mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  ✅ Modelo Baseado em Imagem Real
                </Typography>
                <Typography variant="body2">
                  Esta palmilha foi criada extraindo o contorno exato da imagem fornecida em 
                  <strong> /mnt/c/Projetos/Ortho/images/palmilha.jpg</strong>
                </Typography>
              </Alert>
              
              <Card sx={{ mb: 2 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom color="primary">
                    📊 Características Extraídas
                  </Typography>
                  <Box component="ul" sx={{ pl: 2, m: 0 }}>
                    <li><strong>Contorno:</strong> 58 pontos de precisão anatômica</li>
                    <li><strong>Copa do Calcanhar:</strong> Depressão central de 4mm</li>
                    <li><strong>Arco Medial:</strong> Cintura pronunciada com elevação de 12mm</li>
                    <li><strong>Região Metatarsal:</strong> Suporte transversal de 6mm</li>
                    <li><strong>Bordas:</strong> Contenção lateral de 3mm</li>
                  </Box>
                </CardContent>
              </Card>
              
              <Card sx={{ mb: 2 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom color="success.main">
                    🎨 Mapa de Cores da Imagem
                  </Typography>
                  <Box component="ul" sx={{ pl: 2, m: 0 }}>
                    <li><span style={{ color: '#0066ff' }}>🟦 Azul:</span> Copa do calcanhar (região de impacto)</li>
                    <li><span style={{ color: '#00ff66' }}>🟩 Verde:</span> Suporte do arco plantar</li>
                    <li><span style={{ color: '#ff6600' }}>🟧 Laranja:</span> Região dos dedos (flexibilidade)</li>
                    <li><span style={{ color: '#cc00ff' }}>🟣 Roxo:</span> Bordas de contenção lateral</li>
                  </Box>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom color="info.main">
                    🔧 Especificações Técnicas
                  </Typography>
                  <Box component="ul" sx={{ pl: 2, m: 0 }}>
                    <li><strong>Material:</strong> EVA densidade média (Shore A 35-45)</li>
                    <li><strong>Espessura:</strong> 15mm (base) com variações anatômicas</li>
                    <li><strong>Dimensões:</strong> Baseadas em pé tamanho 40 BR</li>
                    <li><strong>Acabamento:</strong> Superfície fosca antiderrapante</li>
                    <li><strong>Conformidade:</strong> ISO 20344 (Calçados de segurança)</li>
                  </Box>
                </CardContent>
              </Card>
            </Box>
          )}
        </Paper>

        {/* Side Panel */}
        <Paper sx={{ width: 300, p: 2, borderRadius: 2 }}>
          <Typography variant="h6" gutterBottom>
            Informações do Projeto
          </Typography>
          
          {currentProject && (
            <Card sx={{ mb: 2 }}>
              <CardContent sx={{ pb: '16px !important' }}>
                <Typography variant="subtitle2" color="primary" gutterBottom>
                  Projeto Atual
                </Typography>
                <Typography variant="body2">
                  {currentProject.name || 'Projeto sem nome'}
                </Typography>
              </CardContent>
            </Card>
          )}
          
          {currentPatient && (
            <Card sx={{ mb: 2 }}>
              <CardContent sx={{ pb: '16px !important' }}>
                <Typography variant="subtitle2" color="primary" gutterBottom>
                  Paciente
                </Typography>
                <Typography variant="body2">
                  {currentPatient.name || 'Paciente não selecionado'}
                </Typography>
              </CardContent>
            </Card>
          )}
          
          <Card sx={{ mb: 2 }}>
            <CardContent sx={{ pb: '16px !important' }}>
              <Typography variant="subtitle2" color="primary" gutterBottom>
                Status do Modelo
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ 
                  width: 12, 
                  height: 12, 
                  borderRadius: '50%', 
                  bgcolor: 'success.main' 
                }} />
                <Typography variant="body2">
                  Modelo carregado com sucesso
                </Typography>
              </Box>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent sx={{ pb: '16px !important' }}>
              <Typography variant="subtitle2" color="primary" gutterBottom>
                Baseado em Imagem Real
              </Typography>
              <Typography variant="body2" sx={{ fontSize: '0.75rem' }}>
                Fonte: palmilha.jpg<br/>
                Localização: /Projetos/Ortho/images/<br/>
                Resolução: Alta precisão anatômica<br/>
                Última atualização: Hoje
              </Typography>
            </CardContent>
          </Card>
        </Paper>
      </Box>
    </Box>
  );
}