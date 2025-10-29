import React, { useState } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Button, LinearProgress,
  Stack, Chip, Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, IconButton, Avatar, Stepper, Step, StepLabel
} from '@mui/material';
import {
  Print as PrintIcon, Pause as PauseIcon, PlayArrow as PlayIcon,
  Stop as StopIcon, Settings as SettingsIcon, Download as DownloadIcon,
  Timer as TimerIcon, Speed as SpeedIcon, Engineering as EngineeringIcon
} from '@mui/icons-material';
// Mock G-code generator
const mockGCodeGenerator = {
  generateGCode: async () => `; G-Code gerado pelo OrthoFoot 3D Clone
G21 ; unidades em mm
G90 ; coordenadas absolutas
M3 S12000 ; liga spindle
G0 Z5 ; posição segura
G0 X0 Y0 ; origem
; Operação de desbaste
G1 Z-1 F500
G1 X50 F1000
G1 Y50
G1 X0
G1 Y0
; Finaliza
G0 Z5
M5 ; desliga spindle
M30 ; fim do programa`
};

interface ManufacturingModuleProps {
  services: any;
  currentProject?: any;
}

const ManufacturingModule: React.FC<ManufacturingModuleProps> = ({ services, currentProject }) => {
  const [queue, setQueue] = useState([
    { id: '1', name: 'Palmilha João Silva', status: 'printing', progress: 65, timeRemaining: '45 min', machine: 'CNC #1' },
    { id: '2', name: 'Forma Maria Santos', status: 'queued', progress: 0, timeRemaining: '2h 15min', machine: 'CNC #2' },
    { id: '3', name: 'Chinelo Ana Costa', status: 'preparing', progress: 15, timeRemaining: '1h 30min', machine: 'CNC #1' }
  ]);

  const [machines] = useState([
    { id: 'cnc1', name: 'CNC #1', status: 'running', job: 'Palmilha João Silva', progress: 65 },
    { id: 'cnc2', name: 'CNC #2', status: 'idle', job: null, progress: 0 },
    { id: '3d1', name: '3D Printer #1', status: 'maintenance', job: null, progress: 0 }
  ]);

  const [activeStep] = useState(2);
  const steps = ['Importação', 'Preparação', 'Geração G-Code', 'Produção', 'Finalização'];

  const handleGenerateGCode = async () => {
    const gcode = await mockGCodeGenerator.generateGCode();
    
    // Download G-code
    const blob = new Blob([gcode], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gcode_${Date.now()}.nc`;
    a.click();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running': case 'printing': return 'success';
      case 'idle': case 'queued': return 'info';
      case 'maintenance': case 'error': return 'error';
      case 'preparing': return 'warning';
      default: return 'default';
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5" fontWeight="bold">
          Módulo de Manufatura
        </Typography>
        <Stack direction="row" spacing={2}>
          <Button variant="outlined" startIcon={<SettingsIcon />}>
            Configurações
          </Button>
          <Button variant="contained" startIcon={<DownloadIcon />} onClick={handleGenerateGCode}>
            Gerar G-Code
          </Button>
        </Stack>
      </Stack>

      {/* Production Steps */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Stepper activeStep={activeStep}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </Paper>

      {/* Machine Status */}
      <Typography variant="h6" gutterBottom>
        Status das Máquinas
      </Typography>
      <Grid container spacing={3} mb={3}>
        {machines.map((machine) => (
          <Grid item xs={12} md={4} key={machine.id}>
            <Card>
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Avatar sx={{ bgcolor: getStatusColor(machine.status) + '.light' }}>
                      <EngineeringIcon />
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle1" fontWeight="medium">
                        {machine.name}
                      </Typography>
                      <Chip 
                        label={machine.status} 
                        size="small" 
                        color={getStatusColor(machine.status) as any}
                      />
                    </Box>
                  </Stack>
                  <Stack direction="row">
                    {machine.status === 'running' && (
                      <>
                        <IconButton size="small">
                          <PauseIcon />
                        </IconButton>
                        <IconButton size="small">
                          <StopIcon />
                        </IconButton>
                      </>
                    )}
                    {machine.status === 'idle' && (
                      <IconButton size="small" color="primary">
                        <PlayIcon />
                      </IconButton>
                    )}
                  </Stack>
                </Stack>
                
                {machine.job && (
                  <>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {machine.job}
                    </Typography>
                    <LinearProgress 
                      variant="determinate" 
                      value={machine.progress} 
                      sx={{ mb: 1 }}
                    />
                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="caption">{machine.progress}%</Typography>
                      <Typography variant="caption">~45 min restantes</Typography>
                    </Stack>
                  </>
                )}
                
                {machine.status === 'idle' && (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                    Máquina disponível para produção
                  </Typography>
                )}
                
                {machine.status === 'maintenance' && (
                  <Typography variant="body2" color="error" sx={{ mt: 2 }}>
                    Em manutenção - Previsão: 2 horas
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Production Queue */}
      <Typography variant="h6" gutterBottom>
        Fila de Produção
      </Typography>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Projeto</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Progresso</TableCell>
              <TableCell>Tempo Restante</TableCell>
              <TableCell>Máquina</TableCell>
              <TableCell>Ações</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {queue.map((item) => (
              <TableRow key={item.id}>
                <TableCell>
                  <Typography variant="body2" fontWeight="medium">
                    {item.name}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip 
                    label={item.status} 
                    size="small" 
                    color={getStatusColor(item.status) as any}
                  />
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <LinearProgress 
                      variant="determinate" 
                      value={item.progress} 
                      sx={{ width: 100 }}
                    />
                    <Typography variant="caption">{item.progress}%</Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <TimerIcon fontSize="small" color="action" />
                    <Typography variant="body2">{item.timeRemaining}</Typography>
                  </Stack>
                </TableCell>
                <TableCell>{item.machine}</TableCell>
                <TableCell>
                  <Stack direction="row" spacing={1}>
                    {item.status === 'printing' && (
                      <>
                        <IconButton size="small">
                          <PauseIcon />
                        </IconButton>
                        <IconButton size="small">
                          <StopIcon />
                        </IconButton>
                      </>
                    )}
                    {item.status === 'queued' && (
                      <IconButton size="small" color="primary">
                        <PlayIcon />
                      </IconButton>
                    )}
                    <IconButton size="small">
                      <SettingsIcon />
                    </IconButton>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Production Stats */}
      <Grid container spacing={3} mt={3}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Stack spacing={1}>
                <Typography color="text.secondary" variant="body2">
                  Taxa de Produção
                </Typography>
                <Stack direction="row" alignItems="baseline" spacing={1}>
                  <Typography variant="h4">3.2</Typography>
                  <Typography variant="body2">unidades/hora</Typography>
                </Stack>
                <Stack direction="row" spacing={1} alignItems="center">
                  <SpeedIcon fontSize="small" color="success" />
                  <Typography variant="caption" color="success.main">
                    +15% hoje
                  </Typography>
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Stack spacing={1}>
                <Typography color="text.secondary" variant="body2">
                  Material Usado
                </Typography>
                <Stack direction="row" alignItems="baseline" spacing={1}>
                  <Typography variant="h4">245</Typography>
                  <Typography variant="body2">gramas hoje</Typography>
                </Stack>
                <LinearProgress variant="determinate" value={65} sx={{ mt: 1 }} />
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Stack spacing={1}>
                <Typography color="text.secondary" variant="body2">
                  Tempo Médio
                </Typography>
                <Stack direction="row" alignItems="baseline" spacing={1}>
                  <Typography variant="h4">1.8</Typography>
                  <Typography variant="body2">horas/unidade</Typography>
                </Stack>
                <Typography variant="caption" color="text.secondary">
                  Otimizado em 12%
                </Typography>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Stack spacing={1}>
                <Typography color="text.secondary" variant="body2">
                  Taxa de Sucesso
                </Typography>
                <Stack direction="row" alignItems="baseline" spacing={1}>
                  <Typography variant="h4" color="success.main">98%</Typography>
                </Stack>
                <Typography variant="caption" color="text.secondary">
                  2 falhas em 100 produções
                </Typography>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ManufacturingModule;