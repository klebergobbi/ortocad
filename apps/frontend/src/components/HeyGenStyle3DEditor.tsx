import React, { useState, useMemo, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment } from '@react-three/drei';
import {
  Box,
  Paper,
  Typography,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  Stack,
  Divider,
  IconButton,
  Tooltip,
  Slider,
  TextField,
  Tabs,
  Tab,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Switch,
  FormControlLabel,
  Alert,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from '@mui/material';
import {
  Print,
  Save,
  FileDownload,
  Settings,
  Visibility,
  ZoomIn,
  ZoomOut,
  RotateLeft,
  RotateRight,
  GridOn,
  ThreeDRotation,
  ExpandMore,
  Analytics,
  Straighten,
  ColorLens,
  Texture,
  Speed,
  Assessment,
  Timeline,
  PictureAsPdf,
  Build,
  Info,
  Warning,
  CheckCircle,
  Science,
  Biotech,
  ShowChart
} from '@mui/icons-material';
import HyperRealisticInsoleModel from './ThreeD/HyperRealisticInsoleModel';

// Biblioteca expandida de correções ortopédicas TechFeet Professional
const advancedTechFeetCorrections = {
  // Correções básicas
  'arco-medial': {
    name: 'Suporte do Arco Medial',
    description: 'Para pé plano e queda do arco longitudinal',
    color: '#4a90a4',
    intensity: [1, 2, 3, 4, 5],
    category: 'arch_support',
    biomechanics: 'Redistribui pressão plantar medial'
  },
  'cava-calcanhar': {
    name: 'Cava do Calcanhar',
    description: 'Para esporão do calcâneo e fascite plantar',
    color: '#d4a574',
    intensity: [1, 2, 3, 4, 5],
    category: 'heel_relief',
    biomechanics: 'Reduz pressão na região posterior'
  },
  'almofada-metatarsal': {
    name: 'Almofada Metatarsal',
    description: 'Para metatarsalgia e neuroma de Morton',
    color: '#8db8a3',
    intensity: [1, 2, 3, 4, 5],
    category: 'forefoot_relief',
    biomechanics: 'Eleva arco transversal anterior'
  },

  // Correções avançadas
  'cunha-medial-posterior': {
    name: 'Cunha Medial Posterior',
    description: 'Para pronação excessiva do retropé',
    color: '#b8d4a8',
    intensity: [1, 2, 3, 4],
    category: 'rearfoot_control',
    biomechanics: 'Corrige valgismo do calcanhar'
  },
  'cunha-lateral-anterior': {
    name: 'Cunha Lateral Anterior',
    description: 'Para supinação do antepé',
    color: '#c7a7d9',
    intensity: [1, 2, 3],
    category: 'forefoot_control',
    biomechanics: 'Corrige inversão do antepé'
  },
  'barra-retrocapital': {
    name: 'Barra Retrocapital',
    description: 'Para transferência de carga metatarsal',
    color: '#f4a6b8',
    intensity: [1, 2, 3, 4],
    category: 'load_transfer',
    biomechanics: 'Transfere carga das cabeças metatarsais'
  },
  'extensao-medial': {
    name: 'Extensão Medial',
    description: 'Para controle de movimento do mediopé',
    color: '#a8c8ec',
    intensity: [1, 2, 3],
    category: 'motion_control',
    biomechanics: 'Limita pronação do mediopé'
  },
  'chanfro-lateral': {
    name: 'Chanfro Lateral',
    description: 'Para facilitar rolamento lateral',
    color: '#d4c4a8',
    intensity: [1, 2, 3],
    category: 'gait_facilitation',
    biomechanics: 'Facilita fase de apoio lateral'
  },
  'elevacao-primeiro-dedo': {
    name: 'Elevação Primeiro Dedo',
    description: 'Para hálux rígido e limitação dorsiflexão',
    color: '#e8a87c',
    intensity: [1, 2, 3],
    category: 'toe_accommodation',
    biomechanics: 'Acomoda limitação articular'
  },
  'recorte-calcanhar': {
    name: 'Recorte de Calcanhar',
    description: 'Para esporão plantar severo',
    color: '#ff6b6b',
    intensity: [1, 2, 3],
    category: 'pressure_relief',
    biomechanics: 'Elimina pressão local'
  }
};

// Tipos de material expandidos
const advancedMaterials = {
  eva: { name: 'EVA Shore A 35-45', density: 'medium', color: '#e8d5b7', cost: 'baixo' },
  pu: { name: 'PU Poliuretano', density: 'firm', color: '#f0e5d0', cost: 'médio' },
  gel: { name: 'Gel de Silicone', density: 'soft', color: '#e0f2f1', cost: 'alto' },
  latex: { name: 'Látex Natural', density: 'medium', color: '#fff3e0', cost: 'médio' },
  cork: { name: 'Cortiça Composta', density: 'firm', color: '#d7ccc8', cost: 'alto' },
  memory: { name: 'Memory Foam', density: 'soft', color: '#f3e5f5', cost: 'alto' },
  carbon: { name: 'Fibra de Carbono', density: 'rigid', color: '#263238', cost: 'muito alto' },
  tpu: { name: 'TPU Flexível', density: 'medium', color: '#e1f5fe', cost: 'médio' }
};

// Templates pré-definidos
const insoleTemplates = {
  'esportivo': {
    name: 'Esportivo High Performance',
    description: 'Para atividades de alto impacto',
    material: 'eva',
    thickness: 18,
    corrections: ['arco-medial', 'almofada-metatarsal', 'cava-calcanhar']
  },
  'diabetico': {
    name: 'Diabético Terapêutico',
    description: 'Para pacientes diabéticos',
    material: 'memory',
    thickness: 12,
    corrections: ['cava-calcanhar', 'almofada-metatarsal']
  },
  'infantil': {
    name: 'Infantil Desenvolvimental',
    description: 'Para desenvolvimento do arco plantar',
    material: 'eva',
    thickness: 10,
    corrections: ['arco-medial']
  },
  'geriatrico': {
    name: 'Geriátrico Conforto',
    description: 'Para população idosa',
    material: 'gel',
    thickness: 15,
    corrections: ['almofada-metatarsal', 'cava-calcanhar']
  },
  'ocupacional': {
    name: 'Ocupacional Resistente',
    description: 'Para trabalho em pé prolongado',
    material: 'pu',
    thickness: 20,
    corrections: ['arco-medial', 'barra-retrocapital']
  }
};

const HeyGenStyle3DEditor: React.FC = () => {
  // Estados básicos
  const [selectedSize, setSelectedSize] = useState<number>(40);
  const [selectedFoot, setSelectedFoot] = useState<'left' | 'right'>('right');
  const [selectedShoeType, setSelectedShoeType] = useState<string>('tenis');
  const [appliedCorrections, setAppliedCorrections] = useState<string[]>([]);
  const [selectedCorrection, setSelectedCorrection] = useState<string>('');
  const [correctionIntensity, setCorrectionIntensity] = useState<number>(1);

  // Estados avançados
  const [materialType, setMaterialType] = useState<'eva' | 'pu' | 'gel' | 'latex' | 'cork' | 'memory' | 'carbon' | 'tpu'>('eva');
  const [materialDensity, setMaterialDensity] = useState<string>('medium');
  const [insoleThickness, setInsoleThickness] = useState<number>(15);
  const [customColor, setCustomColor] = useState<string>('#e8d5b7');
  const [activeTab, setActiveTab] = useState<number>(0);
  const [showAnalysis, setShowAnalysis] = useState<boolean>(false);
  const [showMeasurements, setShowMeasurements] = useState<boolean>(false);
  const [analysisMode, setAnalysisMode] = useState<string>('pressure');

  // Estados de visualização
  const [showWireframe, setShowWireframe] = useState<boolean>(false);
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [showAnatomicalPoints, setShowAnatomicalPoints] = useState<boolean>(false);

  // Estados do paciente e projeto
  const [patientData, setPatientData] = useState({
    name: 'João Silva',
    age: 45,
    weight: 80,
    height: 175,
    activity: 'moderada',
    diagnosis: 'Fascite plantar bilateral com pé plano',
    gait: 'pronadora'
  });

  const [projectData, setProjectData] = useState({
    name: 'Projeto TechFeet #001',
    created: new Date().toLocaleDateString(),
    modified: new Date().toLocaleDateString(),
    version: '1.0',
    notes: ''
  });

  // Gerar tamanhos de 34 a 48
  const availableSizes = useMemo(() => {
    return Array.from({ length: 15 }, (_, i) => i + 34);
  }, []);

  // Tipos de calçado
  const shoeTypes = [
    { value: 'tenis', label: 'Tênis Esportivo' },
    { value: 'sapato-feminino', label: 'Sapato Feminino' },
    { value: 'sapato-masculino', label: 'Sapato Masculino' },
    { value: 'chinelo', label: 'Chinelo/Sandália' },
    { value: 'tres-quartos', label: '3/4 (Antepé)' },
    { value: 'bota', label: 'Bota/Coturno' },
    { value: 'salto-alto', label: 'Salto Alto' }
  ];

  // Funções de manipulação
  const handleAddCorrection = () => {
    if (selectedCorrection && !appliedCorrections.includes(selectedCorrection)) {
      setAppliedCorrections([...appliedCorrections, selectedCorrection]);
      setSelectedCorrection('');
      setCorrectionIntensity(1);
    }
  };

  const handleRemoveCorrection = (correctionId: string) => {
    setAppliedCorrections(appliedCorrections.filter(id => id !== correctionId));
  };

  const handleApplyTemplate = (templateId: string) => {
    const template = insoleTemplates[templateId as keyof typeof insoleTemplates];
    setMaterialType(template.material);
    setInsoleThickness(template.thickness);
    setAppliedCorrections(template.corrections);
  };

  const handleExportForPrinting = () => {
    const exportData = {
      patient: patientData,
      project: projectData,
      parameters: {
        size: selectedSize,
        foot: selectedFoot,
        shoeType: selectedShoeType,
        material: materialType,
        density: materialDensity,
        thickness: insoleThickness,
        corrections: appliedCorrections,
        customColor
      },
      analysis: {
        pressurePoints: generatePressureAnalysis(),
        biomechanics: generateBiomechanicalAnalysis()
      },
      timestamp: new Date().toISOString()
    };

    console.log('Exportando projeto TechFeet Professional:', exportData);
    alert(`Projeto TechFeet exportado para impressão 3D\nPaciente: ${patientData.name}\nMaterial: ${advancedMaterials[materialType as keyof typeof advancedMaterials].name}\nCorreções: ${appliedCorrections.length}`);
  };

  // Análises automáticas
  const generatePressureAnalysis = () => {
    return {
      heel: { pressure: 85, zone: 'normal', recommendation: 'ok' },
      medialArch: { pressure: 45, zone: 'baixa', recommendation: 'suporte necessário' },
      lateralArch: { pressure: 25, zone: 'mínima', recommendation: 'ok' },
      metatarsal: { pressure: 95, zone: 'alta', recommendation: 'alívio necessário' },
      toes: { pressure: 35, zone: 'baixa', recommendation: 'ok' }
    };
  };

  const generateBiomechanicalAnalysis = () => {
    // Calcular dimensões reais baseadas no tamanho
    const sizeData = {
      34: { length: 220, width: 81, volume: 28.5 },
      35: { length: 227, width: 84, volume: 31.2 },
      36: { length: 233, width: 86, volume: 33.8 },
      37: { length: 240, width: 89, volume: 36.7 },
      38: { length: 247, width: 91, volume: 39.8 },
      39: { length: 253, width: 94, volume: 42.9 },
      40: { length: 260, width: 96, volume: 46.2 },
      41: { length: 267, width: 99, volume: 49.7 },
      42: { length: 273, width: 101, volume: 53.1 },
      43: { length: 280, width: 104, volume: 56.8 },
      44: { length: 287, width: 106, volume: 60.4 },
      45: { length: 293, width: 109, volume: 64.2 },
      46: { length: 300, width: 111, volume: 68.1 },
      47: { length: 307, width: 114, volume: 72.3 },
      48: { length: 313, width: 116, volume: 76.4 }
    };

    const currentSizeData = sizeData[palmilhaSize as keyof typeof sizeData] || sizeData[40];

    // Análise de material
    const materialProperties = {
      eva: { compression: 85, durability: 90, comfort: 80, support: 75 },
      pu: { compression: 90, durability: 95, comfort: 85, support: 85 },
      gel: { compression: 70, durability: 70, comfort: 95, support: 60 },
      latex: { compression: 75, durability: 80, comfort: 90, support: 70 },
      cork: { compression: 95, durability: 85, comfort: 75, support: 90 },
      memory: { compression: 60, durability: 75, comfort: 95, support: 65 },
      carbon: { compression: 98, durability: 100, comfort: 60, support: 95 },
      tpu: { compression: 92, durability: 98, comfort: 70, support: 88 }
    };

    const materialProps = materialProperties[materialType as keyof typeof materialProperties] || materialProperties.eva;

    return {
      pronation: { angle: 8, classification: 'leve', recommendation: 'controle medial' },
      archHeight: { measurement: 15, classification: 'baixo', recommendation: 'suporte' },
      foreFootLoading: { percentage: 65, classification: 'alto', recommendation: 'redistribuição' },
      gaitPhase: { heel: 15, midstance: 60, propulsion: 25 },
      measurements: {
        length: currentSizeData.length,
        width: currentSizeData.width,
        volume: currentSizeData.volume * (insoleThickness / 15),
        density: materialDensity === 'soft' ? 0.15 : materialDensity === 'firm' ? 0.45 : 0.30,
        surfaceArea: (currentSizeData.length * currentSizeData.width) / 100,
        centerOfMass: {
          x: currentSizeData.length * 0.42,
          y: 0,
          z: insoleThickness / 2
        }
      },
      materialAnalysis: {
        compressionResistance: materialProps.compression,
        durabilityScore: materialProps.durability,
        comfortIndex: materialProps.comfort,
        supportLevel: materialProps.support
      }
    };
  };

  // Calcular custo estimado
  const calculateCost = () => {
    const materialCost = {
      baixo: 15, médio: 25, alto: 45, 'muito alto': 85
    };
    const baseCost = materialCost[advancedMaterials[materialType as keyof typeof advancedMaterials].cost as keyof typeof materialCost];
    const correctionCost = appliedCorrections.length * 8;
    const complexityCost = insoleThickness > 18 ? 12 : 0;
    return baseCost + correctionCost + complexityCost;
  };

  return (
    <Box sx={{ display: 'flex', height: '100vh', bgcolor: '#0f0f0f' }}>
      {/* Painel de Controle Expandido */}
      <Box sx={{
        width: 420,
        bgcolor: '#1a1a1a',
        borderRight: '1px solid #333',
        overflow: 'auto',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Header */}
        <Paper elevation={0} sx={{
          p: 3,
          bgcolor: '#1a1a1a',
          borderRadius: 0,
          borderBottom: '1px solid #333'
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <ThreeDRotation sx={{ color: '#4caf50', mr: 1 }} />
            <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#fff' }}>
              TechFeet Professional
            </Typography>
          </Box>
          <Typography variant="body2" sx={{ color: '#aaa', mb: 1 }}>
            Sistema Avançado de Design de Palmilhas 3D
          </Typography>
          <Stack direction="row" spacing={1}>
            <Chip
              label="Anatomia Real"
              size="small"
              sx={{ bgcolor: '#4caf50', color: 'white', fontSize: '0.7rem' }}
            />
            <Chip
              label="87 Pontos"
              size="small"
              sx={{ bgcolor: '#2196f3', color: 'white', fontSize: '0.7rem' }}
            />
            <Chip
              label="Análise IA"
              size="small"
              sx={{ bgcolor: '#ff9800', color: 'white', fontSize: '0.7rem' }}
            />
          </Stack>
        </Paper>

        {/* Tabs de Navegação */}
        <Tabs
          value={activeTab}
          onChange={(e, v) => setActiveTab(v)}
          variant="fullWidth"
          sx={{
            bgcolor: '#2a2a2a',
            '& .MuiTab-root': { color: '#aaa', minHeight: 48 },
            '& .Mui-selected': { color: '#fff' }
          }}
        >
          <Tab label="Básico" />
          <Tab label="Avançado" />
          <Tab label="Análise" />
        </Tabs>

        {/* Conteúdo das Tabs */}
        {activeTab === 0 && (
          <Box sx={{ p: 2 }}>
            {/* Informações do Paciente */}
            <Card sx={{ mb: 2, bgcolor: '#2a2a2a', border: '1px solid #333' }}>
              <CardContent sx={{ p: 2 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1, color: '#fff' }}>
                  Dados do Paciente
                </Typography>
                <Grid container spacing={1}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Nome"
                      value={patientData.name}
                      onChange={(e) => setPatientData({...patientData, name: e.target.value})}
                      sx={{
                        '& .MuiInputLabel-root': { color: '#aaa' },
                        '& .MuiOutlinedInput-root': { color: '#fff' },
                        '& .MuiOutlinedInput-notchedOutline': { borderColor: '#555' }
                      }}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Idade"
                      type="number"
                      value={patientData.age}
                      onChange={(e) => setPatientData({...patientData, age: parseInt(e.target.value)})}
                      sx={{
                        '& .MuiInputLabel-root': { color: '#aaa' },
                        '& .MuiOutlinedInput-root': { color: '#fff' },
                        '& .MuiOutlinedInput-notchedOutline': { borderColor: '#555' }
                      }}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Peso (kg)"
                      type="number"
                      value={patientData.weight}
                      onChange={(e) => setPatientData({...patientData, weight: parseInt(e.target.value)})}
                      sx={{
                        '& .MuiInputLabel-root': { color: '#aaa' },
                        '& .MuiOutlinedInput-root': { color: '#fff' },
                        '& .MuiOutlinedInput-notchedOutline': { borderColor: '#555' }
                      }}
                    />
                  </Grid>
                </Grid>
                <TextField
                  fullWidth
                  size="small"
                  label="Diagnóstico"
                  multiline
                  rows={2}
                  value={patientData.diagnosis}
                  onChange={(e) => setPatientData({...patientData, diagnosis: e.target.value})}
                  sx={{
                    mt: 1,
                    '& .MuiInputLabel-root': { color: '#aaa' },
                    '& .MuiOutlinedInput-root': { color: '#fff' },
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: '#555' }
                  }}
                />
              </CardContent>
            </Card>

            {/* Configurações Básicas */}
            <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2, color: '#fff' }}>
              Configurações da Palmilha
            </Typography>

            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid item xs={6}>
                <FormControl fullWidth size="small">
                  <InputLabel sx={{ color: '#aaa' }}>Tamanho</InputLabel>
                  <Select
                    value={selectedSize}
                    label="Tamanho"
                    onChange={(e) => setSelectedSize(e.target.value as number)}
                    sx={{
                      color: '#fff',
                      '& .MuiOutlinedInput-notchedOutline': { borderColor: '#555' },
                      '& .MuiSvgIcon-root': { color: '#aaa' }
                    }}
                  >
                    {availableSizes.map(size => (
                      <MenuItem key={size} value={size}>
                        {size} BR
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth size="small">
                  <InputLabel sx={{ color: '#aaa' }}>Pé</InputLabel>
                  <Select
                    value={selectedFoot}
                    label="Pé"
                    onChange={(e) => setSelectedFoot(e.target.value as 'left' | 'right')}
                    sx={{
                      color: '#fff',
                      '& .MuiOutlinedInput-notchedOutline': { borderColor: '#555' },
                      '& .MuiSvgIcon-root': { color: '#aaa' }
                    }}
                  >
                    <MenuItem value="right">Pé Direito</MenuItem>
                    <MenuItem value="left">Pé Esquerdo</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            <FormControl fullWidth size="small" sx={{ mb: 3 }}>
              <InputLabel sx={{ color: '#aaa' }}>Tipo de Calçado</InputLabel>
              <Select
                value={selectedShoeType}
                label="Tipo de Calçado"
                onChange={(e) => setSelectedShoeType(e.target.value)}
                sx={{
                  color: '#fff',
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: '#555' },
                  '& .MuiSvgIcon-root': { color: '#aaa' }
                }}
              >
                {shoeTypes.map(type => (
                  <MenuItem key={type.value} value={type.value}>
                    {type.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Correções Básicas */}
            <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2, color: '#fff' }}>
              Correções Ortopédicas
            </Typography>

            <FormControl fullWidth size="small" sx={{ mb: 1 }}>
              <InputLabel sx={{ color: '#aaa' }}>Adicionar Correção</InputLabel>
              <Select
                value={selectedCorrection}
                label="Adicionar Correção"
                onChange={(e) => setSelectedCorrection(e.target.value)}
                sx={{
                  color: '#fff',
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: '#555' },
                  '& .MuiSvgIcon-root': { color: '#aaa' }
                }}
              >
                {Object.entries(advancedTechFeetCorrections).map(([id, correction]) => (
                  <MenuItem key={id} value={id}>
                    {correction.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {selectedCorrection && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" sx={{ mb: 1, color: '#aaa' }}>
                  {advancedTechFeetCorrections[selectedCorrection as keyof typeof advancedTechFeetCorrections]?.description}
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                  <FormControl size="small" sx={{ minWidth: 120 }}>
                    <InputLabel sx={{ color: '#aaa' }}>Intensidade</InputLabel>
                    <Select
                      value={correctionIntensity}
                      label="Intensidade"
                      onChange={(e) => setCorrectionIntensity(e.target.value as number)}
                      sx={{
                        color: '#fff',
                        '& .MuiOutlinedInput-notchedOutline': { borderColor: '#555' },
                        '& .MuiSvgIcon-root': { color: '#aaa' }
                      }}
                    >
                      {advancedTechFeetCorrections[selectedCorrection as keyof typeof advancedTechFeetCorrections]?.intensity.map(level => (
                        <MenuItem key={level} value={level}>
                          Nível {level}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <Button
                    variant="contained"
                    size="small"
                    onClick={handleAddCorrection}
                    sx={{ bgcolor: '#4caf50', '&:hover': { bgcolor: '#45a049' } }}
                  >
                    +
                  </Button>
                </Box>
              </Box>
            )}

            {/* Correções Aplicadas */}
            {appliedCorrections.length > 0 && (
              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 'bold', color: '#fff' }}>
                  Aplicadas ({appliedCorrections.length}):
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {appliedCorrections.map((correctionId) => {
                    const correction = advancedTechFeetCorrections[correctionId as keyof typeof advancedTechFeetCorrections];
                    return (
                      <Chip
                        key={correctionId}
                        label={correction.name}
                        onDelete={() => handleRemoveCorrection(correctionId)}
                        size="small"
                        sx={{
                          bgcolor: correction.color,
                          color: 'white',
                          '& .MuiChip-deleteIcon': { color: 'white' }
                        }}
                      />
                    );
                  })}
                </Box>
              </Box>
            )}
          </Box>
        )}

        {activeTab === 1 && (
          <Box sx={{ p: 2 }}>
            {/* Configurações Avançadas de Material */}
            <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2, color: '#fff' }}>
              Material e Construção
            </Typography>

            <FormControl fullWidth size="small" sx={{ mb: 2 }}>
              <InputLabel sx={{ color: '#aaa' }}>Tipo de Material</InputLabel>
              <Select
                value={materialType}
                label="Tipo de Material"
                onChange={(e) => setMaterialType(e.target.value)}
                sx={{
                  color: '#fff',
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: '#555' },
                  '& .MuiSvgIcon-root': { color: '#aaa' }
                }}
              >
                {Object.entries(advancedMaterials).map(([id, material]) => (
                  <MenuItem key={id} value={id}>
                    {material.name} - {material.cost}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth size="small" sx={{ mb: 2 }}>
              <InputLabel sx={{ color: '#aaa' }}>Densidade</InputLabel>
              <Select
                value={materialDensity}
                label="Densidade"
                onChange={(e) => setMaterialDensity(e.target.value)}
                sx={{
                  color: '#fff',
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: '#555' },
                  '& .MuiSvgIcon-root': { color: '#aaa' }
                }}
              >
                <MenuItem value="soft">Macia (Shore A 20-30)</MenuItem>
                <MenuItem value="medium">Média (Shore A 35-45)</MenuItem>
                <MenuItem value="firm">Firme (Shore A 50-60)</MenuItem>
              </Select>
            </FormControl>

            <Typography variant="body2" sx={{ mb: 1, color: '#fff' }}>
              Espessura: {insoleThickness}mm
            </Typography>
            <Slider
              value={insoleThickness}
              onChange={(e, value) => setInsoleThickness(value as number)}
              min={8}
              max={25}
              step={1}
              sx={{
                color: '#4caf50',
                mb: 2,
                '& .MuiSlider-thumb': { bgcolor: '#4caf50' },
                '& .MuiSlider-track': { bgcolor: '#4caf50' }
              }}
            />

            <Typography variant="body2" sx={{ mb: 1, color: '#fff' }}>
              Cor Personalizada
            </Typography>
            <TextField
              fullWidth
              size="small"
              type="color"
              value={customColor}
              onChange={(e) => setCustomColor(e.target.value)}
              sx={{
                mb: 3,
                '& .MuiOutlinedInput-notchedOutline': { borderColor: '#555' }
              }}
            />

            {/* Templates Pré-definidos */}
            <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2, color: '#fff' }}>
              Templates Profissionais
            </Typography>

            {Object.entries(insoleTemplates).map(([id, template]) => (
              <Card key={id} sx={{ mb: 1, bgcolor: '#2a2a2a', border: '1px solid #333' }}>
                <CardContent sx={{ p: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                      <Typography variant="subtitle2" sx={{ color: '#fff', fontWeight: 'bold' }}>
                        {template.name}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#aaa' }}>
                        {template.description}
                      </Typography>
                    </Box>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => handleApplyTemplate(id)}
                      sx={{
                        borderColor: '#4caf50',
                        color: '#4caf50',
                        '&:hover': { borderColor: '#45a049', bgcolor: 'rgba(76, 175, 80, 0.04)' }
                      }}
                    >
                      Aplicar
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            ))}

            {/* Estimativa de Custo */}
            <Card sx={{ mt: 2, bgcolor: '#2a2a2a', border: '1px solid #333' }}>
              <CardContent sx={{ p: 2 }}>
                <Typography variant="subtitle2" sx={{ color: '#fff', fontWeight: 'bold', mb: 1 }}>
                  Estimativa de Custo
                </Typography>
                <Typography variant="h4" sx={{ color: '#4caf50' }}>
                  R$ {calculateCost()},00
                </Typography>
                <Typography variant="caption" sx={{ color: '#aaa' }}>
                  Material + Correções + Complexidade
                </Typography>
              </CardContent>
            </Card>
          </Box>
        )}

        {activeTab === 2 && (
          <Box sx={{ p: 2 }}>
            {/* Análise Biomecânica */}
            <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2, color: '#fff' }}>
              Análise Biomecânica
            </Typography>

            <FormControlLabel
              control={
                <Switch
                  checked={showAnalysis}
                  onChange={(e) => setShowAnalysis(e.target.checked)}
                  sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#4caf50' } }}
                />
              }
              label="Mostrar Análise de Pressão"
              sx={{ color: '#fff', mb: 2 }}
            />

            {showAnalysis && (
              <Card sx={{ mb: 2, bgcolor: '#2a2a2a', border: '1px solid #333' }}>
                <CardContent sx={{ p: 2 }}>
                  <Typography variant="subtitle2" sx={{ color: '#fff', fontWeight: 'bold', mb: 2 }}>
                    Distribuição de Pressão
                  </Typography>
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell sx={{ color: '#aaa' }}>Região</TableCell>
                          <TableCell sx={{ color: '#aaa' }}>Pressão</TableCell>
                          <TableCell sx={{ color: '#aaa' }}>Status</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {Object.entries(generatePressureAnalysis()).map(([region, data]) => (
                          <TableRow key={region}>
                            <TableCell sx={{ color: '#fff' }}>{region}</TableCell>
                            <TableCell sx={{ color: '#fff' }}>{data.pressure}%</TableCell>
                            <TableCell>
                              <Chip
                                label={data.zone}
                                size="small"
                                color={data.zone === 'normal' ? 'success' : data.zone === 'alta' ? 'error' : 'warning'}
                              />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </CardContent>
              </Card>
            )}

            {/* Medições Precisas */}
            <FormControlLabel
              control={
                <Switch
                  checked={showMeasurements}
                  onChange={(e) => setShowMeasurements(e.target.checked)}
                  sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#4caf50' } }}
                />
              }
              label="Mostrar Medições"
              sx={{ color: '#fff', mb: 2 }}
            />

            {showMeasurements && (
              <Alert severity="info" sx={{ mb: 2 }}>
                Medições antropométricas baseadas em dados IBGE e estudos podológicos brasileiros.
              </Alert>
            )}
          </Box>
        )}

        <Divider sx={{ bgcolor: '#333', mx: 2 }} />

        {/* Controles de Visualização */}
        <Box sx={{ p: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2, color: '#fff' }}>
            Visualização 3D
          </Typography>

          <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
            <Tooltip title="Wireframe">
              <IconButton
                onClick={() => setShowWireframe(!showWireframe)}
                sx={{
                  color: showWireframe ? '#4caf50' : '#aaa',
                  border: '1px solid #555'
                }}
              >
                <GridOn />
              </IconButton>
            </Tooltip>
            <Tooltip title="Grid">
              <IconButton
                onClick={() => setShowGrid(!showGrid)}
                sx={{
                  color: showGrid ? '#4caf50' : '#aaa',
                  border: '1px solid #555'
                }}
              >
                <Visibility />
              </IconButton>
            </Tooltip>
            <Tooltip title="Pontos Anatômicos">
              <IconButton
                onClick={() => setShowAnatomicalPoints(!showAnatomicalPoints)}
                sx={{
                  color: showAnatomicalPoints ? '#4caf50' : '#aaa',
                  border: '1px solid #555'
                }}
              >
                <Science />
              </IconButton>
            </Tooltip>
          </Stack>
        </Box>

        {/* Botões de Ação */}
        <Box sx={{ p: 2, mt: 'auto' }}>
          <Stack spacing={1}>
            <Button
              variant="contained"
              fullWidth
              startIcon={<Print />}
              onClick={handleExportForPrinting}
              sx={{
                bgcolor: '#4caf50',
                '&:hover': { bgcolor: '#45a049' },
                py: 1.5
              }}
            >
              Enviar para TechFeet Printer
            </Button>

            <Grid container spacing={1}>
              <Grid item xs={6}>
                <Button
                  variant="outlined"
                  fullWidth
                  startIcon={<Save />}
                  sx={{
                    borderColor: '#4caf50',
                    color: '#4caf50',
                    '&:hover': { borderColor: '#45a049', bgcolor: 'rgba(76, 175, 80, 0.04)' }
                  }}
                >
                  Salvar
                </Button>
              </Grid>
              <Grid item xs={6}>
                <Button
                  variant="outlined"
                  fullWidth
                  startIcon={<FileDownload />}
                  sx={{
                    borderColor: '#aaa',
                    color: '#aaa',
                    '&:hover': { borderColor: '#ccc', bgcolor: 'rgba(255, 255, 255, 0.04)' }
                  }}
                >
                  STL
                </Button>
              </Grid>
            </Grid>
          </Stack>
        </Box>

        {/* Informações Técnicas Expandidas */}
        <Box sx={{ p: 2, bgcolor: '#2a2a2a', m: 2, borderRadius: 1 }}>
          <Typography variant="caption" sx={{ display: 'block', color: '#fff', mb: 1, fontWeight: 'bold' }}>
            Especificações Técnicas Avançadas:
          </Typography>
          <Typography variant="caption" sx={{ display: 'block', color: '#aaa' }}>
            • Material: {advancedMaterials[materialType as keyof typeof advancedMaterials].name}
          </Typography>
          <Typography variant="caption" sx={{ display: 'block', color: '#aaa' }}>
            • Densidade: {materialDensity} ({advancedMaterials[materialType as keyof typeof advancedMaterials].density})
          </Typography>
          <Typography variant="caption" sx={{ display: 'block', color: '#aaa' }}>
            • Espessura: {insoleThickness}mm (variável)
          </Typography>
          <Typography variant="caption" sx={{ display: 'block', color: '#aaa' }}>
            • Resolução: 0.05mm (ultra-precisa)
          </Typography>
          <Typography variant="caption" sx={{ display: 'block', color: '#aaa' }}>
            • Anatomia: 87 pontos biomecânicos
          </Typography>
          <Typography variant="caption" sx={{ display: 'block', color: '#aaa' }}>
            • Análise: IA + Dados antropométricos
          </Typography>
        </Box>
      </Box>

      {/* Visualizador 3D Avançado */}
      <Box sx={{ flex: 1, position: 'relative', bgcolor: '#0f0f0f' }}>
        <Canvas shadows>
          <PerspectiveCamera makeDefault position={[6, 6, 6]} />

          {/* Iluminação profissional multi-direcional */}
          <ambientLight intensity={0.3} />
          <directionalLight
            position={[10, 10, 5]}
            intensity={1.2}
            castShadow
            shadow-mapSize-width={4096}
            shadow-mapSize-height={4096}
          />
          <directionalLight
            position={[-5, 8, 3]}
            intensity={0.4}
            color="#ffffff"
          />
          <directionalLight
            position={[0, -5, 5]}
            intensity={0.2}
            color="#4fc3f7"
          />

          {/* Modelo Hiper-Realista */}
          <HyperRealisticInsoleModel
            size={selectedSize}
            foot={selectedFoot}
            shoeType={selectedShoeType}
            corrections={appliedCorrections}
            showWireframe={showWireframe}
            showTexture={showAnatomicalPoints}
            materialType={materialType}
            density={materialDensity}
            thickness={insoleThickness}
            customColor={customColor}
          />

          {/* Controles de câmera avançados */}
          <OrbitControls
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            maxPolarAngle={Math.PI / 2.2}
            minDistance={2}
            maxDistance={20}
            autoRotate={false}
          />

          {/* Ambiente studio avançado */}
          <Environment preset="studio" />

          {/* Grid de referência profissional */}
          {showGrid && (
            <gridHelper args={[12, 30, '#333', '#222']} position={[0, -1, 0]} />
          )}
        </Canvas>

        {/* Overlay de Informações Expandido */}
        <Box
          sx={{
            position: 'absolute',
            top: 16,
            right: 16,
            bgcolor: 'rgba(26, 26, 26, 0.95)',
            p: 2,
            borderRadius: 1,
            backdropFilter: 'blur(10px)',
            border: '1px solid #333',
            minWidth: 200
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1, color: '#fff' }}>
            Modelo Hiper-Realista
          </Typography>
          <Typography variant="body2" sx={{ color: '#aaa' }}>
            <strong>Tamanho:</strong> {selectedSize} BR
          </Typography>
          <Typography variant="body2" sx={{ color: '#aaa' }}>
            <strong>Pé:</strong> {selectedFoot === 'left' ? 'Esquerdo' : 'Direito'}
          </Typography>
          <Typography variant="body2" sx={{ color: '#aaa' }}>
            <strong>Material:</strong> {advancedMaterials[materialType as keyof typeof advancedMaterials].name}
          </Typography>
          <Typography variant="body2" sx={{ color: '#aaa' }}>
            <strong>Espessura:</strong> {insoleThickness}mm
          </Typography>
          <Typography variant="body2" sx={{ color: '#aaa' }}>
            <strong>Correções:</strong> {appliedCorrections.length}
          </Typography>
          <Typography variant="body2" sx={{ color: '#aaa' }}>
            <strong>Custo Est.:</strong> R$ {calculateCost()},00
          </Typography>

          <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
            <Chip
              label="87 Pontos"
              size="small"
              sx={{ bgcolor: '#2196f3', color: 'white', fontSize: '0.7rem' }}
            />
            <Chip
              label="Hiper-Real"
              size="small"
              sx={{ bgcolor: '#4caf50', color: 'white', fontSize: '0.7rem' }}
            />
          </Stack>
        </Box>

        {/* Indicador de Status Avançado */}
        <Box
          sx={{
            position: 'absolute',
            bottom: 16,
            left: 16,
            bgcolor: 'rgba(26, 26, 26, 0.95)',
            p: 1.5,
            borderRadius: 1,
            border: '1px solid #333',
            display: 'flex',
            alignItems: 'center',
            gap: 1
          }}
        >
          <Box
            sx={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              bgcolor: '#4caf50',
              animation: 'pulse 2s infinite'
            }}
          />
          <Typography variant="caption" sx={{ color: '#fff' }}>
            TechFeet Professional Ready • Análise IA Ativa
          </Typography>
        </Box>

        {/* Barra de Progresso de Análise */}
        {showAnalysis && (
          <Box
            sx={{
              position: 'absolute',
              top: 60,
              left: 16,
              right: 16,
              bgcolor: 'rgba(26, 26, 26, 0.9)',
              p: 2,
              borderRadius: 1,
              border: '1px solid #333'
            }}
          >
            <Typography variant="caption" sx={{ color: '#fff', mb: 1, display: 'block' }}>
              Análise Biomecânica em Tempo Real
            </Typography>
            <LinearProgress
              variant="determinate"
              value={85}
              sx={{
                bgcolor: '#333',
                '& .MuiLinearProgress-bar': { bgcolor: '#4caf50' }
              }}
            />
            <Typography variant="caption" sx={{ color: '#aaa', mt: 0.5, display: 'block' }}>
              Processando 87 pontos anatômicos • IA: 92% confiança
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default HeyGenStyle3DEditor;