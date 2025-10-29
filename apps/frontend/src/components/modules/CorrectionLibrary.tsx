import React, { useState } from 'react';
import {
  Box, Grid, Card, CardContent, CardMedia, CardActions,
  Typography, Button, Chip, Stack, TextField, InputAdornment,
  ToggleButton, ToggleButtonGroup, Paper, IconButton, Tooltip
} from '@mui/material';
import {
  Search as SearchIcon, FilterList as FilterIcon,
  Favorite as FavoriteIcon, FavoriteBorder as FavoriteBorderIcon,
  Info as InfoIcon, Add as AddIcon, Preview as PreviewIcon
} from '@mui/icons-material';
// Mock correction library for demo
const mockCorrectionLib = {
  getAllCorrections: () => [
    { id: '1', name: 'Suporte do Arco Medial', category: 'arch_support', description: 'Suporte para arco longitudinal medial reduzindo pressão plantar', parameters: { height: 15, rigidity: 'medium' }, indications: ['pé plano', 'fascite plantar', 'dor no arco'], contraindications: ['arco muito alto'] },
    { id: '2', name: 'Almofada Metatarsal', category: 'forefoot_corrections', description: 'Alívio de pressão na região metatarsal', parameters: { height: 8, rigidity: 'soft' }, indications: ['metatarsalgia', 'calos'], contraindications: [] },
    { id: '3', name: 'Cava do Calcanhar', category: 'heel_corrections', description: 'Amortecimento e alívio do calcanhar', parameters: { depth: 5, rigidity: 'medium' }, indications: ['fascite plantar', 'esporão'], contraindications: ['calcanhar muito sensível'] },
    { id: '4', name: 'Elevação do Calcanhar', category: 'heel_corrections', description: 'Elevação para reduzir tensão no tendão de Aquiles', parameters: { height: 12, rigidity: 'firm' }, indications: ['tendinite de Aquiles', 'encurtamento'], contraindications: [] },
    { id: '5', name: 'Suporte Lateral', category: 'arch_support', description: 'Estabilização lateral do pé', parameters: { height: 10, rigidity: 'firm' }, indications: ['instabilidade lateral', 'entorses recorrentes'], contraindications: [] },
    { id: '6', name: 'Almofada para Dedos', category: 'forefoot_corrections', description: 'Proteção e separação dos dedos', parameters: { height: 6, rigidity: 'soft' }, indications: ['dedos em garra', 'calos interdigitais'], contraindications: [] }
  ]
};

interface CorrectionLibraryProps {
  services: any;
  currentProject?: any;
}

const CorrectionLibrary: React.FC<CorrectionLibraryProps> = ({ services, currentProject }) => {
  const allCorrections = mockCorrectionLib.getAllCorrections();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [selectedCorrection, setSelectedCorrection] = useState<any>(null);

  const categories = ['all', 'arch_support', 'heel_corrections', 'forefoot_corrections', 'custom'];

  const filteredCorrections = allCorrections.filter(correction => {
    const matchesSearch = correction.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          correction.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || correction.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const toggleFavorite = (correctionId: string) => {
    setFavorites(prev => 
      prev.includes(correctionId) 
        ? prev.filter(id => id !== correctionId)
        : [...prev, correctionId]
    );
  };

  const applyCorrection = (correction: any) => {
    console.log('Applying correction:', correction);
    // Apply to current project
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5" fontWeight="bold">
          Biblioteca de Correções Ortopédicas
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />}>
          Criar Nova Correção
        </Button>
      </Stack>

      {/* Search and Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <TextField
            fullWidth
            placeholder="Buscar correções..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              )
            }}
          />
          <ToggleButtonGroup
            value={selectedCategory}
            exclusive
            onChange={(e, value) => value && setSelectedCategory(value)}
          >
            {categories.map(cat => (
              <ToggleButton key={cat} value={cat}>
                {cat === 'all' ? 'Todas' : cat.replace('_', ' ')}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Stack>
      </Paper>

      {/* Corrections Grid */}
      <Grid container spacing={3}>
        {filteredCorrections.map((correction) => (
          <Grid item xs={12} md={6} lg={4} key={correction.id}>
            <Card>
              <CardMedia
                component="div"
                sx={{
                  height: 140,
                  background: `linear-gradient(135deg, ${
                    correction.category === 'arch_support' ? '#4ade80' :
                    correction.category === 'heel_corrections' ? '#60a5fa' :
                    '#fbbf24'
                  } 0%, ${
                    correction.category === 'arch_support' ? '#22c55e' :
                    correction.category === 'heel_corrections' ? '#3b82f6' :
                    '#f59e0b'
                  } 100%)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative'
                }}
              >
                <Typography variant="h3" sx={{ color: 'white', opacity: 0.3 }}>
                  {correction.name.charAt(0)}
                </Typography>
                <IconButton
                  sx={{ position: 'absolute', top: 8, right: 8, color: 'white' }}
                  onClick={() => toggleFavorite(correction.id)}
                >
                  {favorites.includes(correction.id) ? <FavoriteIcon /> : <FavoriteBorderIcon />}
                </IconButton>
              </CardMedia>
              
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  {correction.name}
                </Typography>
                
                <Stack direction="row" spacing={1} mb={2}>
                  <Chip label={correction.category.replace('_', ' ')} size="small" />
                  <Chip label={`${correction.parameters.height}mm`} size="small" variant="outlined" />
                  {correction.parameters.rigidity && (
                    <Chip label={`Rigidez: ${correction.parameters.rigidity}`} size="small" variant="outlined" />
                  )}
                </Stack>
                
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {correction.description}
                </Typography>
                
                <Typography variant="caption" display="block" sx={{ mb: 1 }}>
                  <strong>Indicações:</strong> {correction.indications.join(', ')}
                </Typography>
                
                {correction.contraindications && correction.contraindications.length > 0 && (
                  <Typography variant="caption" display="block" color="error">
                    <strong>Contraindicações:</strong> {correction.contraindications.join(', ')}
                  </Typography>
                )}
              </CardContent>
              
              <CardActions>
                <Button 
                  size="small" 
                  onClick={() => applyCorrection(correction)}
                  disabled={!currentProject}
                >
                  Aplicar
                </Button>
                <Button size="small" startIcon={<PreviewIcon />}>
                  Visualizar
                </Button>
                <Tooltip title="Mais informações">
                  <IconButton size="small">
                    <InfoIcon />
                  </IconButton>
                </Tooltip>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      {filteredCorrections.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary">
            Nenhuma correção encontrada
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Tente ajustar os filtros ou termo de busca
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default CorrectionLibrary;