import React from 'react';
import { Box, Container, Typography, Paper } from '@mui/material';
import TechFeetDesigner from '../components/TechFeetDesigner/TechFeetDesigner';

const TechFeetDesignerPage: React.FC = () => {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f8fafc' }}>
      {/* Header */}
      <Paper elevation={1} sx={{ borderRadius: 0, mb: 0 }}>
        <Container maxWidth="xl">
          <Box sx={{ py: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a202c' }}>
                TechFeet Designer
              </Typography>
              <Typography variant="subtitle1" sx={{ color: '#718096' }}>
                Sistema Profissional de Design de Palmilhas 3D
              </Typography>
            </Box>
            <Box sx={{ textAlign: 'right' }}>
              <Typography variant="caption" sx={{ display: 'block', color: '#718096' }}>
                Compatible with
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#2b6cb0' }}>
                TechFeet Printer
              </Typography>
            </Box>
          </Box>
        </Container>
      </Paper>

      {/* Designer Interface */}
      <TechFeetDesigner />
    </Box>
  );
};

export default TechFeetDesignerPage;