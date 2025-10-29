import { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Card,
  CardContent,
  AppBar,
  Toolbar,
  IconButton,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
  Alert,
  LinearProgress,
} from '@mui/material';
import {
  ArrowBack,
  CloudUpload,
  Settings,
  Save,
  Build,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const shoeTypes = [
  { value: 'tenis', label: 'Tênis', description: 'Fôrma esportiva com bico arredondado' },
  { value: 'sapato-social-masc', label: 'Sapato Social Masculino', description: 'Fôrma clássica masculina' },
  { value: 'sapato-social-fem', label: 'Sapato Social Feminino', description: 'Fôrma clássica feminina' },
  { value: 'bota', label: 'Bota', description: 'Fôrma de cano alto' },
  { value: 'sandalia', label: 'Sandália', description: 'Fôrma aberta' },
];

const lastSizes = [
  { br: 33, eu: 33, us: 3, length: 210 },
  { br: 34, eu: 34, us: 4, length: 220 },
  { br: 35, eu: 35, us: 5, length: 230 },
  { br: 36, eu: 36, us: 6, length: 240 },
  { br: 37, eu: 37, us: 7, length: 250 },
  { br: 38, eu: 38, us: 8, length: 260 },
  { br: 39, eu: 39, us: 9, length: 270 },
  { br: 40, eu: 40, us: 10, length: 280 },
  { br: 41, eu: 41, us: 11, length: 290 },
  { br: 42, eu: 42, us: 12, length: 300 },
  { br: 43, eu: 43, us: 13, length: 310 },
  { br: 44, eu: 44, us: 14, length: 320 },
  { br: 45, eu: 45, us: 15, length: 330 },
];

export default function ShoeLastDesign() {
  const navigate = useNavigate();
  const [selectedShoeType, setSelectedShoeType] = useState('tenis');
  const [selectedSize, setSelectedSize] = useState(40);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);

  const selectedSizeData = lastSizes.find(size => size.br === selectedSize);

  const handleGenerateLast = () => {
    setIsGenerating(true);
    setProgress(0);
    
    // Simular processo de geração
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsGenerating(false);
          return 100;
        }
        return prev + Math.random() * 10;
      });
    }, 200);
  };

  return (
    <Box sx={{ display: 'flex', height: '100vh', flexDirection: 'column' }}>
      <AppBar position="static">
        <Toolbar>
          <IconButton
            edge="start"
            color="inherit"
            onClick={() => navigate('/')}
            sx={{ mr: 2 }}
          >
            <ArrowBack />
          </IconButton>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Design de Fôrmas - Criação Paramétrica de Lasts
          </Typography>
          <IconButton color="inherit">
            <CloudUpload />
          </IconButton>
          <IconButton color="inherit">
            <Settings />
          </IconButton>
          <IconButton color="inherit">
            <Save />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Box sx={{ flex: 1, p: 3 }}>
        <Grid container spacing={3}>
          {/* Painel de Controles */}
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 3, height: 'fit-content' }}>
              <Typography variant="h6" gutterBottom>
                <Build sx={{ mr: 1, verticalAlign: 'middle' }} />
                Configuração da Fôrma
              </Typography>
              
              <Divider sx={{ my: 2 }} />
              
              {/* Tipo de Calçado */}
              <FormControl fullWidth sx={{ mb: 3 }}>
                <InputLabel>Tipo de Calçado</InputLabel>
                <Select
                  value={selectedShoeType}
                  label="Tipo de Calçado"
                  onChange={(e) => setSelectedShoeType(e.target.value)}
                >
                  {shoeTypes.map(type => (
                    <MenuItem key={type.value} value={type.value}>
                      {type.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {selectedShoeType && (
                <Alert severity="info" sx={{ mb: 3 }}>
                  {shoeTypes.find(t => t.value === selectedShoeType)?.description}
                </Alert>
              )}
              
              {/* Tamanho */}
              <FormControl fullWidth sx={{ mb: 3 }}>
                <InputLabel>Tamanho BR</InputLabel>
                <Select
                  value={selectedSize}
                  label="Tamanho BR"
                  onChange={(e) => setSelectedSize(Number(e.target.value))}
                >
                  {lastSizes.map(size => (
                    <MenuItem key={size.br} value={size.br}>
                      {size.br} BR (EU: {size.eu}, US: {size.us})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {selectedSizeData && (
                <Box sx={{ mb: 3, p: 2, bgcolor: 'grey.100', borderRadius: 1 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    Especificações da Fôrma:
                  </Typography>
                  <Typography variant="body2">
                    Comprimento: {selectedSizeData.length}mm
                  </Typography>
                  <Typography variant="body2">
                    Largura estimada: {Math.round(selectedSizeData.length * 0.37)}mm
                  </Typography>
                  <Typography variant="body2">
                    Altura do peito: {Math.round(selectedSizeData.length * 0.21)}mm
                  </Typography>
                </Box>
              )}
              
              {/* Botão de Geração */}
              <Button
                variant="contained"
                color="primary"
                fullWidth
                size="large"
                onClick={handleGenerateLast}
                disabled={isGenerating}
                startIcon={<Build />}
              >
                {isGenerating ? 'Gerando Fôrma...' : 'Gerar Fôrma 3D'}
              </Button>
              
              {isGenerating && (
                <Box sx={{ mt: 2 }}>
                  <LinearProgress variant="determinate" value={progress} />
                  <Typography variant="caption" color="textSecondary" sx={{ mt: 1 }}>
                    Processando geometria paramétrica... {Math.round(progress)}%
                  </Typography>
                </Box>
              )}
            </Paper>
          </Grid>
          
          {/* Área de Visualização 3D */}
          <Grid item xs={12} md={8}>
            <Paper sx={{ p: 3, height: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Box textAlign="center">
                <Build sx={{ fontSize: 80, color: 'grey.400', mb: 2 }} />
                <Typography variant="h5" color="textSecondary" gutterBottom>
                  Visualizador 3D de Fôrmas
                </Typography>
                <Typography variant="body1" color="textSecondary" paragraph>
                  O visualizador 3D está em desenvolvimento. Aqui você poderá:
                </Typography>
                <Box sx={{ textAlign: 'left', maxWidth: 400, mx: 'auto' }}>
                  <Typography variant="body2" color="textSecondary" component="ul">
                    <li>Visualizar a fôrma gerada em 3D</li>
                    <li>Fazer ajustes paramétricos em tempo real</li>
                    <li>Comparar com escaneamentos do pé</li>
                    <li>Exportar para produção</li>
                  </Typography>
                </Box>
              </Box>
            </Paper>
          </Grid>
        </Grid>
        
        {/* Status de Desenvolvimento */}
        <Alert severity="warning" sx={{ mt: 3 }}>
          <Typography variant="subtitle2" gutterBottom>
            Módulo em Desenvolvimento Ativo
          </Typography>
          <Typography variant="body2">
            O sistema de design de fôrmas está sendo implementado com algoritmos de geometria paramétrica 
            baseados em antropometria do pé brasileiro. A integração com Three.js para visualização 3D 
            será disponibilizada na próxima versão.
          </Typography>
        </Alert>
      </Box>
    </Box>
  );
}