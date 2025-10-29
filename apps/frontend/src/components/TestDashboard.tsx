import React from 'react';
import { Typography, Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const TestDashboard: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" gutterBottom>
        OrtoCAD - Sistema Funcionando! 🎉
      </Typography>
      
      <Typography variant="body1" sx={{ mb: 3 }}>
        A aplicação foi reiniciada com sucesso. Os novos módulos Gensole foram temporariamente 
        desabilitados para resolver problemas de compilação.
      </Typography>
      
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <Button 
          variant="contained" 
          onClick={() => navigate('/insole-designer')}
        >
          Designer de Palmilhas
        </Button>
        
        <Button 
          variant="contained" 
          color="secondary"
          onClick={() => navigate('/last-designer')}
        >
          Design de Fôrmas
        </Button>
        
        <Button 
          variant="contained" 
          color="success"
          onClick={() => navigate('/scan')}
        >
          Escaneamento 3D
        </Button>
        
        <Button 
          variant="contained" 
          color="info"
          onClick={() => navigate('/technical-insole')}
        >
          Modelo Técnico da Palmilha
        </Button>
      </Box>
      
      <Box sx={{ mt: 4, p: 2, backgroundColor: '#f5f5f5', borderRadius: 1 }}>
        <Typography variant="h6" gutterBottom>
          Status dos Módulos
        </Typography>
        <Typography variant="body2" color="success.main">
          ✅ Dashboard Principal - Funcionando
        </Typography>
        <Typography variant="body2" color="success.main">
          ✅ Designer de Palmilhas - Funcionando
        </Typography>
        <Typography variant="body2" color="success.main">
          ✅ Design de Fôrmas - Funcionando
        </Typography>
        <Typography variant="body2" color="success.main">
          ✅ Escaneamento 3D - Funcionando
        </Typography>
        <Typography variant="body2" color="warning.main">
          ⚠️ Módulos Gensole - Temporariamente desabilitados para correção
        </Typography>
      </Box>
    </Box>
  );
};

export default TestDashboard;