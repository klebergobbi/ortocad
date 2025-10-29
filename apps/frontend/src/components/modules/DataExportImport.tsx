import React from 'react';
import { Box, Typography, Paper, Button, Stack, Grid, Card, CardContent } from '@mui/material';
import { 
  CloudUpload as UploadIcon, 
  CloudDownload as DownloadIcon,
  Archive as ArchiveIcon,
  RestorePage as RestoreIcon
} from '@mui/icons-material';

const DataExportImport: React.FC<any> = ({ services, currentProject, currentPatient }) => {
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>Importação e Exportação de Dados</Typography>
      
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Exportar Dados</Typography>
              <Stack spacing={2}>
                <Button variant="contained" startIcon={<DownloadIcon />} fullWidth>
                  Exportar Projeto Atual
                </Button>
                <Button variant="outlined" startIcon={<ArchiveIcon />} fullWidth>
                  Backup Completo do Sistema
                </Button>
                <Button variant="outlined" startIcon={<DownloadIcon />} fullWidth>
                  Exportar Dados do Paciente
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Importar Dados</Typography>
              <Stack spacing={2}>
                <Button variant="contained" startIcon={<UploadIcon />} fullWidth>
                  Importar Projeto
                </Button>
                <Button variant="outlined" startIcon={<RestoreIcon />} fullWidth>
                  Restaurar Backup
                </Button>
                <Button variant="outlined" startIcon={<UploadIcon />} fullWidth>
                  Importar Dados de Paciente
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Paper sx={{ p: 3, mt: 3 }}>
        <Typography variant="h6" gutterBottom>Formatos Suportados</Typography>
        <Stack direction="row" spacing={2}>
          <Typography variant="body2">• STL</Typography>
          <Typography variant="body2">• OBJ</Typography>
          <Typography variant="body2">• PLY</Typography>
          <Typography variant="body2">• JSON</Typography>
          <Typography variant="body2">• G-CODE</Typography>
          <Typography variant="body2">• CSV</Typography>
        </Stack>
      </Paper>
    </Box>
  );
};

export default DataExportImport;