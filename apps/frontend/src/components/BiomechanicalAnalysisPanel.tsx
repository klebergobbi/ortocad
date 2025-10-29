import React from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Stack,
  Divider
} from '@mui/material';
import {
  StraightenOutlined,
  HeightOutlined,
  SquareFootOutlined,
  SpeedOutlined,
  BalanceOutlined,
  FitnessCenterOutlined,
  Analytics,
  Assessment
} from '@mui/icons-material';

interface BiomechanicalData {
  measurements: {
    length: number;
    width: number;
    volume: number;
    density: number;
    surfaceArea: number;
    centerOfMass: { x: number; y: number; z: number };
  };
  materialAnalysis: {
    compressionResistance: number;
    durabilityScore: number;
    comfortIndex: number;
    supportLevel: number;
  };
  pronation: { angle: number; classification: string; recommendation: string };
  archHeight: { measurement: number; classification: string; recommendation: string };
  foreFootLoading: { percentage: number; classification: string; recommendation: string };
  gaitPhase: { heel: number; midstance: number; propulsion: number };
}

interface BiomechanicalAnalysisPanelProps {
  data: BiomechanicalData;
  materialType: string;
  size: number;
}

const BiomechanicalAnalysisPanel: React.FC<BiomechanicalAnalysisPanelProps> = ({
  data,
  materialType,
  size
}) => {
  const getScoreColor = (score: number) => {
    if (score >= 90) return '#4caf50';
    if (score >= 70) return '#ff9800';
    if (score >= 50) return '#f44336';
    return '#9e9e9e';
  };

  const getClassificationColor = (classification: string) => {
    switch (classification.toLowerCase()) {
      case 'normal': return '#4caf50';
      case 'leve': return '#8bc34a';
      case 'moderado': return '#ff9800';
      case 'alto': return '#f44336';
      case 'baixo': return '#2196f3';
      default: return '#9e9e9e';
    }
  };

  return (
    <Box sx={{ p: 3, bgcolor: '#f5f5f5', borderRadius: 2 }}>
      <Typography variant="h6" sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
        <Assessment />
        Análise Biomecânica Detalhada
      </Typography>

      <Grid container spacing={3}>
        {/* Medições Físicas */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                <StraightenOutlined />
                Medições Precisas
              </Typography>

              <Stack spacing={2}>
                <Box>
                  <Typography variant="body2" color="textSecondary">
                    <HeightOutlined sx={{ mr: 1, fontSize: 16 }} />
                    Comprimento: {data.measurements.length.toFixed(1)} mm
                  </Typography>
                </Box>

                <Box>
                  <Typography variant="body2" color="textSecondary">
                    <SquareFootOutlined sx={{ mr: 1, fontSize: 16 }} />
                    Largura: {data.measurements.width.toFixed(1)} mm
                  </Typography>
                </Box>

                <Box>
                  <Typography variant="body2" color="textSecondary">
                    Volume: {data.measurements.volume.toFixed(2)} cm³
                  </Typography>
                </Box>

                <Box>
                  <Typography variant="body2" color="textSecondary">
                    Densidade: {data.measurements.density.toFixed(3)} g/cm³
                  </Typography>
                </Box>

                <Box>
                  <Typography variant="body2" color="textSecondary">
                    Área Superficial: {data.measurements.surfaceArea.toFixed(1)} cm²
                  </Typography>
                </Box>

                <Box>
                  <Typography variant="body2" color="textSecondary">
                    Centro de Massa: ({data.measurements.centerOfMass.x.toFixed(1)}, {data.measurements.centerOfMass.y.toFixed(1)}, {data.measurements.centerOfMass.z.toFixed(1)}) mm
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Análise de Material */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                <FitnessCenterOutlined />
                Propriedades do Material
              </Typography>

              <Stack spacing={2}>
                <Box>
                  <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                    Resistência à Compressão
                  </Typography>
                  <LinearProgress
                    variant="determinate"
                    value={data.materialAnalysis.compressionResistance}
                    sx={{
                      height: 8,
                      '& .MuiLinearProgress-bar': {
                        backgroundColor: getScoreColor(data.materialAnalysis.compressionResistance)
                      }
                    }}
                  />
                  <Typography variant="caption" color="textSecondary">
                    {data.materialAnalysis.compressionResistance}%
                  </Typography>
                </Box>

                <Box>
                  <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                    Durabilidade
                  </Typography>
                  <LinearProgress
                    variant="determinate"
                    value={data.materialAnalysis.durabilityScore}
                    sx={{
                      height: 8,
                      '& .MuiLinearProgress-bar': {
                        backgroundColor: getScoreColor(data.materialAnalysis.durabilityScore)
                      }
                    }}
                  />
                  <Typography variant="caption" color="textSecondary">
                    {data.materialAnalysis.durabilityScore}%
                  </Typography>
                </Box>

                <Box>
                  <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                    Índice de Conforto
                  </Typography>
                  <LinearProgress
                    variant="determinate"
                    value={data.materialAnalysis.comfortIndex}
                    sx={{
                      height: 8,
                      '& .MuiLinearProgress-bar': {
                        backgroundColor: getScoreColor(data.materialAnalysis.comfortIndex)
                      }
                    }}
                  />
                  <Typography variant="caption" color="textSecondary">
                    {data.materialAnalysis.comfortIndex}%
                  </Typography>
                </Box>

                <Box>
                  <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                    Nível de Suporte
                  </Typography>
                  <LinearProgress
                    variant="determinate"
                    value={data.materialAnalysis.supportLevel}
                    sx={{
                      height: 8,
                      '& .MuiLinearProgress-bar': {
                        backgroundColor: getScoreColor(data.materialAnalysis.supportLevel)
                      }
                    }}
                  />
                  <Typography variant="caption" color="textSecondary">
                    {data.materialAnalysis.supportLevel}%
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Análise Biomecânica */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                <BalanceOutlined />
                Análise Biomecânica
              </Typography>

              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell><strong>Parâmetro</strong></TableCell>
                      <TableCell><strong>Medição</strong></TableCell>
                      <TableCell><strong>Classificação</strong></TableCell>
                      <TableCell><strong>Recomendação</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    <TableRow>
                      <TableCell>Pronação</TableCell>
                      <TableCell>{data.pronation.angle.toFixed(1)}°</TableCell>
                      <TableCell>
                        <Chip
                          label={data.pronation.classification}
                          size="small"
                          sx={{
                            bgcolor: getClassificationColor(data.pronation.classification),
                            color: 'white'
                          }}
                        />
                      </TableCell>
                      <TableCell>{data.pronation.recommendation}</TableCell>
                    </TableRow>

                    <TableRow>
                      <TableCell>Altura do Arco</TableCell>
                      <TableCell>{data.archHeight.measurement} mm</TableCell>
                      <TableCell>
                        <Chip
                          label={data.archHeight.classification}
                          size="small"
                          sx={{
                            bgcolor: getClassificationColor(data.archHeight.classification),
                            color: 'white'
                          }}
                        />
                      </TableCell>
                      <TableCell>{data.archHeight.recommendation}</TableCell>
                    </TableRow>

                    <TableRow>
                      <TableCell>Sobrecarga Anterior</TableCell>
                      <TableCell>{data.foreFootLoading.percentage}%</TableCell>
                      <TableCell>
                        <Chip
                          label={data.foreFootLoading.classification}
                          size="small"
                          sx={{
                            bgcolor: getClassificationColor(data.foreFootLoading.classification),
                            color: 'white'
                          }}
                        />
                      </TableCell>
                      <TableCell>{data.foreFootLoading.recommendation}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Fases da Marcha */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                <SpeedOutlined />
                Análise da Marcha
              </Typography>

              <Grid container spacing={3}>
                <Grid item xs={4}>
                  <Box textAlign="center">
                    <Typography variant="h4" color="primary">
                      {data.gaitPhase.heel}%
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      Toque do Calcanhar
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={data.gaitPhase.heel}
                      sx={{ mt: 1 }}
                    />
                  </Box>
                </Grid>

                <Grid item xs={4}>
                  <Box textAlign="center">
                    <Typography variant="h4" color="primary">
                      {data.gaitPhase.midstance}%
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      Apoio Médio
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={data.gaitPhase.midstance}
                      sx={{ mt: 1 }}
                    />
                  </Box>
                </Grid>

                <Grid item xs={4}>
                  <Box textAlign="center">
                    <Typography variant="h4" color="primary">
                      {data.gaitPhase.propulsion}%
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      Propulsão
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={data.gaitPhase.propulsion}
                      sx={{ mt: 1 }}
                    />
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default BiomechanicalAnalysisPanel;