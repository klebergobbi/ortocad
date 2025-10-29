import React, { useState } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Slider,
  Switch,
  FormControlLabel,
  Card,
  CardContent,
  Divider,
  Chip,
  Button,
} from '@mui/material';
import HyperRealisticInsoleModel from '../components/ThreeD/HyperRealisticInsoleModel';
import { ThreeDRotation, Refresh, SaveAlt } from '@mui/icons-material';

const RealisticInsoles: React.FC = () => {
  // State for insole properties
  const [size, setSize] = useState<number>(40);
  const [foot, setFoot] = useState<'left' | 'right'>('right');
  const [shoeType, setShoeType] = useState<'tenis' | 'sapato-feminino' | 'sapato-masculino' | 'chinelo' | 'tres-quartos'>('tenis');
  const [materialType, setMaterialType] = useState<'eva' | 'pu' | 'gel' | 'latex' | 'cork' | 'memory' | 'carbon' | 'tpu'>('eva');
  const [density, setDensity] = useState<'soft' | 'medium' | 'firm'>('medium');
  const [thickness, setThickness] = useState<number>(15);
  const [customColor, setCustomColor] = useState<string>('#4A90E2');
  const [showWireframe, setShowWireframe] = useState<boolean>(false);
  const [showTexture, setShowTexture] = useState<boolean>(true);

  // Material properties information
  const materialInfo: Record<string, { name: string; description: string; durability: number; comfort: number }> = {
    eva: {
      name: 'EVA (Etil Vinil Acetato)',
      description: 'Leve e flexível, ideal para uso diário',
      durability: 3,
      comfort: 4,
    },
    pu: {
      name: 'Poliuretano (PU)',
      description: 'Equilibrio entre conforto e durabilidade',
      durability: 4,
      comfort: 4,
    },
    gel: {
      name: 'Gel de Silicone',
      description: 'Máximo amortecimento e absorção de impacto',
      durability: 4,
      comfort: 5,
    },
    latex: {
      name: 'Látex Natural',
      description: 'Flexível e adaptável, hipoalergênico',
      durability: 3,
      comfort: 4,
    },
    cork: {
      name: 'Cortiça',
      description: 'Natural e respirável, ótimo suporte',
      durability: 5,
      comfort: 3,
    },
    memory: {
      name: 'Memory Foam',
      description: 'Molda-se ao pé, conforto personalizado',
      durability: 3,
      comfort: 5,
    },
    carbon: {
      name: 'Fibra de Carbono',
      description: 'Ultra resistente, uso esportivo',
      durability: 5,
      comfort: 3,
    },
    tpu: {
      name: 'TPU (Poliuretano Termoplástico)',
      description: 'Alta durabilidade e suporte',
      durability: 5,
      comfort: 3,
    },
  };

  const handleReset = () => {
    setSize(40);
    setFoot('right');
    setShoeType('tenis');
    setMaterialType('eva');
    setDensity('medium');
    setThickness(15);
    setCustomColor('#4A90E2');
    setShowWireframe(false);
    setShowTexture(true);
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="body2" color="text.secondary">
          Visualize e personalize palmilhas ortopédicas com precisão anatômica baseada em dados antropométricos brasileiros
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* 3D Viewer */}
        <Grid item xs={12} lg={8}>
          <Paper sx={{ p: 3, height: '700px', position: 'relative' }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
              Visualização Realista
            </Typography>
            <Box sx={{ width: '100%', height: 'calc(100% - 48px)', borderRadius: 2, overflow: 'hidden', position: 'relative' }}>
              <HyperRealisticInsoleModel
                size={size}
                foot={foot}
                shoeType={shoeType}
                materialType={materialType}
                density={density}
                thickness={thickness}
                customColor={customColor}
                showWireframe={showWireframe}
                showTexture={showTexture}
              />
            </Box>
          </Paper>
        </Grid>

        {/* Controls Panel */}
        <Grid item xs={12} lg={4}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
              Configurações
            </Typography>

            {/* Size */}
            <FormControl fullWidth sx={{ mb: 3 }}>
              <InputLabel>Tamanho (BR)</InputLabel>
              <Select
                value={size}
                label="Tamanho (BR)"
                onChange={(e) => setSize(Number(e.target.value))}
              >
                {[34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48].map((s) => (
                  <MenuItem key={s} value={s}>
                    {s}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Foot */}
            <FormControl fullWidth sx={{ mb: 3 }}>
              <InputLabel>Pé</InputLabel>
              <Select
                value={foot}
                label="Pé"
                onChange={(e) => setFoot(e.target.value as 'left' | 'right')}
              >
                <MenuItem value="right">Direito</MenuItem>
                <MenuItem value="left">Esquerdo</MenuItem>
              </Select>
            </FormControl>

            {/* Shoe Type */}
            <FormControl fullWidth sx={{ mb: 3 }}>
              <InputLabel>Tipo de Calçado</InputLabel>
              <Select
                value={shoeType}
                label="Tipo de Calçado"
                onChange={(e) => setShoeType(e.target.value as any)}
              >
                <MenuItem value="tenis">Tênis</MenuItem>
                <MenuItem value="sapato-masculino">Sapato Masculino</MenuItem>
                <MenuItem value="sapato-feminino">Sapato Feminino</MenuItem>
                <MenuItem value="chinelo">Chinelo</MenuItem>
                <MenuItem value="tres-quartos">Três Quartos</MenuItem>
              </Select>
            </FormControl>

            {/* Material Type */}
            <FormControl fullWidth sx={{ mb: 3 }}>
              <InputLabel>Material</InputLabel>
              <Select
                value={materialType}
                label="Material"
                onChange={(e) => setMaterialType(e.target.value as any)}
              >
                <MenuItem value="eva">EVA</MenuItem>
                <MenuItem value="pu">Poliuretano (PU)</MenuItem>
                <MenuItem value="gel">Gel de Silicone</MenuItem>
                <MenuItem value="latex">Látex Natural</MenuItem>
                <MenuItem value="cork">Cortiça</MenuItem>
                <MenuItem value="memory">Memory Foam</MenuItem>
                <MenuItem value="carbon">Fibra de Carbono</MenuItem>
                <MenuItem value="tpu">TPU</MenuItem>
              </Select>
            </FormControl>

            {/* Density */}
            <FormControl fullWidth sx={{ mb: 3 }}>
              <InputLabel>Densidade</InputLabel>
              <Select
                value={density}
                label="Densidade"
                onChange={(e) => setDensity(e.target.value as any)}
              >
                <MenuItem value="soft">Macia</MenuItem>
                <MenuItem value="medium">Média</MenuItem>
                <MenuItem value="firm">Firme</MenuItem>
              </Select>
            </FormControl>

            {/* Thickness */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Espessura: {thickness}mm
              </Typography>
              <Slider
                value={thickness}
                onChange={(_, value) => setThickness(value as number)}
                min={5}
                max={30}
                step={1}
                marks={[
                  { value: 5, label: '5mm' },
                  { value: 15, label: '15mm' },
                  { value: 30, label: '30mm' },
                ]}
              />
            </Box>

            {/* Color */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Cor Personalizada
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                <input
                  type="color"
                  value={customColor}
                  onChange={(e) => setCustomColor(e.target.value)}
                  style={{ width: 60, height: 40, border: 'none', borderRadius: 4, cursor: 'pointer' }}
                />
                <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                  {customColor}
                </Typography>
              </Box>
            </Box>

            <Divider sx={{ my: 3 }} />

            {/* Display Options */}
            <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 2 }}>
              Opções de Visualização
            </Typography>
            <FormControlLabel
              control={
                <Switch
                  checked={showWireframe}
                  onChange={(e) => setShowWireframe(e.target.checked)}
                />
              }
              label="Mostrar Wireframe"
              sx={{ mb: 1 }}
            />
            <FormControlLabel
              control={
                <Switch
                  checked={showTexture}
                  onChange={(e) => setShowTexture(e.target.checked)}
                />
              }
              label="Mostrar Textura"
            />

            <Divider sx={{ my: 3 }} />

            {/* Action Buttons */}
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                variant="outlined"
                startIcon={<Refresh />}
                onClick={handleReset}
                fullWidth
              >
                Resetar
              </Button>
              <Button
                variant="contained"
                startIcon={<SaveAlt />}
                fullWidth
              >
                Salvar
              </Button>
            </Box>
          </Paper>

          {/* Material Info Card */}
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                {materialInfo[materialType].name}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                {materialInfo[materialType].description}
              </Typography>

              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">Durabilidade</Typography>
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Box
                        key={i}
                        sx={{
                          width: 8,
                          height: 20,
                          bgcolor: i <= materialInfo[materialType].durability ? 'primary.main' : 'grey.300',
                          borderRadius: 0.5,
                        }}
                      />
                    ))}
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2">Conforto</Typography>
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Box
                        key={i}
                        sx={{
                          width: 8,
                          height: 20,
                          bgcolor: i <= materialInfo[materialType].comfort ? 'success.main' : 'grey.300',
                          borderRadius: 0.5,
                        }}
                      />
                    ))}
                  </Box>
                </Box>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                <Chip label={`Tamanho ${size}`} size="small" color="primary" />
                <Chip label={foot === 'right' ? 'Direito' : 'Esquerdo'} size="small" />
                <Chip label={`${thickness}mm`} size="small" />
                <Chip
                  label={
                    density === 'soft' ? 'Macia' :
                    density === 'medium' ? 'Média' : 'Firme'
                  }
                  size="small"
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default RealisticInsoles;
