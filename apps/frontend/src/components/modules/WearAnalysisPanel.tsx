import React from 'react';
import { Box, Typography, Paper, Grid, Card, CardContent, LinearProgress } from '@mui/material';
import { Timeline as TimelineIcon } from '@mui/icons-material';

const WearAnalysisPanel: React.FC<any> = ({ services, currentProject, currentPatient }) => {
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>Análise de Desgaste</Typography>
      
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Previsão de Vida Útil</Typography>
              <Box mb={2}>
                <Typography variant="body2" color="text.secondary">Desgaste Atual: 35%</Typography>
                <LinearProgress variant="determinate" value={35} />
              </Box>
              <Typography variant="body2">
                Vida útil estimada: <strong>4 meses</strong> restantes
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Pontos Críticos</Typography>
              <Typography variant="body2">• Região do calcanhar: desgaste acelerado</Typography>
              <Typography variant="body2">• Arco medial: dentro do esperado</Typography>
              <Typography variant="body2">• Antepé: leve assimetria detectada</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default WearAnalysisPanel;