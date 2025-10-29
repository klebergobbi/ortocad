import React from 'react';
import { Box, Typography, Paper, Button, Stack, Card, CardContent, Chip } from '@mui/material';
import { Psychology as AIIcon, AutoAwesome as AutoIcon } from '@mui/icons-material';

const AIAssistantPanel: React.FC<any> = ({ services, currentProject, currentPatient }) => {
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>Assistente IA</Typography>
      
      <Card>
        <CardContent>
          <Stack direction="row" spacing={2} alignItems="center" mb={3}>
            <AIIcon sx={{ fontSize: 40, color: 'primary.main' }} />
            <Box>
              <Typography variant="h6">Análise Inteligente</Typography>
              <Typography variant="body2" color="text.secondary">
                Sistema de IA para otimização de designs ortopédicos
              </Typography>
            </Box>
          </Stack>

          <Stack spacing={2}>
            <Button variant="contained" startIcon={<AutoIcon />} fullWidth>
              Otimizar Design Atual
            </Button>
            <Button variant="outlined" fullWidth>
              Sugerir Correções
            </Button>
            <Button variant="outlined" fullWidth>
              Análise Preditiva de Desgaste
            </Button>
            <Button variant="outlined" fullWidth>
              Recomendações Personalizadas
            </Button>
          </Stack>

          <Box mt={3}>
            <Typography variant="subtitle2" gutterBottom>Insights Recentes</Typography>
            <Stack spacing={1}>
              <Chip label="Arco medial pode ser otimizado em 15%" />
              <Chip label="Material EVA recomendado para este perfil" />
              <Chip label="Padrão de desgaste típico: 6 meses" />
            </Stack>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default AIAssistantPanel;