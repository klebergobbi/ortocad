import React, { useState, useMemo } from 'react';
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
  Grid
} from '@mui/material';
import { Print, Save, FileDownload } from '@mui/icons-material';
import TechFeetCompatibleModel from '../ThreeD/TechFeetCompatibleModel';

interface TechFeetDesignerProps {
  patientData?: {
    name: string;
    age: number;
    diagnosis: string;
  };
}

// Biblioteca de correções ortopédicas TechFeet
const techFeetCorrections = {
  'arco-medial': {
    name: 'Suporte do Arco Medial',
    description: 'Para pé plano e queda do arco',
    color: '#4a90a4',
    intensity: [1, 2, 3, 4, 5] // Níveis de intensidade
  },
  'cava-calcanhar': {
    name: 'Cava do Calcanhar',
    description: 'Para esporão e fascite plantar',
    color: '#d4a574',
    intensity: [1, 2, 3, 4, 5]
  },
  'almofada-metatarsal': {
    name: 'Almofada Metatarsal',
    description: 'Para metatarsalgia e neuroma',
    color: '#8db8a3',
    intensity: [1, 2, 3, 4, 5]
  },
  'corretor-valgo': {
    name: 'Corretor de Valgo',
    description: 'Para correção de hálux valgo',
    color: '#e8a87c',
    intensity: [1, 2, 3]
  },
  'elevacao-lateral': {
    name: 'Elevação Lateral',
    description: 'Para correção de supinação',
    color: '#c7a7d9',
    intensity: [1, 2, 3, 4]
  }
};

const TechFeetDesigner: React.FC<TechFeetDesignerProps> = ({
  patientData = {
    name: 'Paciente Demo',
    age: 45,
    diagnosis: 'Fascite plantar bilateral'
  }
}) => {
  const [selectedSize, setSelectedSize] = useState<number>(40);
  const [selectedFoot, setSelectedFoot] = useState<'left' | 'right'>('right');
  const [selectedShoeType, setSelectedShoeType] = useState<string>('tenis');
  const [appliedCorrections, setAppliedCorrections] = useState<string[]>([]);
  const [selectedCorrection, setSelectedCorrection] = useState<string>('');
  const [correctionIntensity, setCorrectionIntensity] = useState<number>(1);

  // Gerar tamanhos de 34 a 48 (padrão TechFeet)
  const availableSizes = useMemo(() => {
    return Array.from({ length: 15 }, (_, i) => i + 34);
  }, []);

  // Tipos de calçado compatíveis com TechFeet
  const shoeTypes = [
    { value: 'tenis', label: 'Tênis Esportivo' },
    { value: 'sapato-feminino', label: 'Sapato Feminino' },
    { value: 'sapato-masculino', label: 'Sapato Masculino' },
    { value: 'chinelo', label: 'Chinelo/Sandália' },
    { value: 'tres-quartos', label: '3/4 (Antepé)' }
  ];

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

  const handleExportForPrinting = () => {
    // Simular exportação para impressora 3D
    const projectData = {
      patient: patientData,
      parameters: {
        size: selectedSize,
        foot: selectedFoot,
        shoeType: selectedShoeType,
        corrections: appliedCorrections
      },
      timestamp: new Date().toISOString()
    };

    console.log('Exportando projeto TechFeet:', projectData);

    // Aqui seria a integração com o sistema de impressão
    alert(`Projeto exportado para impressão 3D\nPaciente: ${patientData.name}\nTamanho: ${selectedSize}\nPé: ${selectedFoot === 'left' ? 'Esquerdo' : 'Direito'}`);
  };

  return (
    <Box sx={{ display: 'flex', height: '100vh', bgcolor: '#f5f7fa' }}>
      {/* Painel de Controle TechFeet */}
      <Box sx={{ width: 350, bgcolor: 'white', borderRight: '1px solid #e2e8f0', overflow: 'auto' }}>
        <Paper elevation={0} sx={{ p: 3, borderRadius: 0 }}>
          {/* Cabeçalho TechFeet */}
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#2d3748', mb: 1 }}>
              TechFeet Designer
            </Typography>
            <Typography variant="body2" sx={{ color: '#718096' }}>
              Sistema de Palmilhas 3D
            </Typography>
          </Box>

          {/* Informações do Paciente */}
          <Card variant="outlined" sx={{ mb: 3 }}>
            <CardContent sx={{ p: 2 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1 }}>
                Dados do Paciente
              </Typography>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                <strong>Nome:</strong> {patientData.name}
              </Typography>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                <strong>Idade:</strong> {patientData.age} anos
              </Typography>
              <Typography variant="body2">
                <strong>Diagnóstico:</strong> {patientData.diagnosis}
              </Typography>
            </CardContent>
          </Card>

          {/* Parâmetros da Palmilha */}
          <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2, color: '#2d3748' }}>
            Configurações
          </Typography>

          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Tamanho</InputLabel>
                <Select
                  value={selectedSize}
                  label="Tamanho"
                  onChange={(e) => setSelectedSize(e.target.value as number)}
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
                <InputLabel>Lateralidade</InputLabel>
                <Select
                  value={selectedFoot}
                  label="Lateralidade"
                  onChange={(e) => setSelectedFoot(e.target.value as 'left' | 'right')}
                >
                  <MenuItem value="right">Pé Direito</MenuItem>
                  <MenuItem value="left">Pé Esquerdo</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          <FormControl fullWidth size="small" sx={{ mb: 3 }}>
            <InputLabel>Tipo de Calçado</InputLabel>
            <Select
              value={selectedShoeType}
              label="Tipo de Calçado"
              onChange={(e) => setSelectedShoeType(e.target.value)}
            >
              {shoeTypes.map(type => (
                <MenuItem key={type.value} value={type.value}>
                  {type.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Biblioteca de Correções */}
          <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2, color: '#2d3748' }}>
            Correções Ortopédicas
          </Typography>

          <Box sx={{ mb: 2 }}>
            <FormControl fullWidth size="small" sx={{ mb: 1 }}>
              <InputLabel>Adicionar Correção</InputLabel>
              <Select
                value={selectedCorrection}
                label="Adicionar Correção"
                onChange={(e) => setSelectedCorrection(e.target.value)}
              >
                {Object.entries(techFeetCorrections).map(([id, correction]) => (
                  <MenuItem key={id} value={id}>
                    {correction.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {selectedCorrection && (
              <Box sx={{ mb: 1 }}>
                <Typography variant="body2" sx={{ mb: 1, color: '#718096' }}>
                  {techFeetCorrections[selectedCorrection as keyof typeof techFeetCorrections]?.description}
                </Typography>
                <FormControl size="small" sx={{ mr: 1, minWidth: 100 }}>
                  <InputLabel>Intensidade</InputLabel>
                  <Select
                    value={correctionIntensity}
                    label="Intensidade"
                    onChange={(e) => setCorrectionIntensity(e.target.value as number)}
                  >
                    {techFeetCorrections[selectedCorrection as keyof typeof techFeetCorrections]?.intensity.map(level => (
                      <MenuItem key={level} value={level}>
                        Nível {level}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <Button variant="contained" size="small" onClick={handleAddCorrection}>
                  Adicionar
                </Button>
              </Box>
            )}
          </Box>

          {/* Correções Aplicadas */}
          {appliedCorrections.length > 0 && (
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 'bold' }}>
                Correções Aplicadas:
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {appliedCorrections.map((correctionId) => {
                  const correction = techFeetCorrections[correctionId as keyof typeof techFeetCorrections];
                  return (
                    <Chip
                      key={correctionId}
                      label={correction.name}
                      onDelete={() => handleRemoveCorrection(correctionId)}
                      size="small"
                      sx={{ bgcolor: correction.color, color: 'white' }}
                    />
                  );
                })}
              </Box>
            </Box>
          )}

          {/* Botões de Ação */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Button
              variant="contained"
              fullWidth
              startIcon={<Print />}
              onClick={handleExportForPrinting}
              sx={{ bgcolor: '#2b6cb0', '&:hover': { bgcolor: '#2c5282' } }}
            >
              Enviar para Impressão 3D
            </Button>

            <Button
              variant="outlined"
              fullWidth
              startIcon={<Save />}
              sx={{ borderColor: '#2b6cb0', color: '#2b6cb0' }}
            >
              Salvar Projeto
            </Button>

            <Button
              variant="outlined"
              fullWidth
              startIcon={<FileDownload />}
              sx={{ borderColor: '#718096', color: '#718096' }}
            >
              Exportar STL
            </Button>
          </Box>

          {/* Informações Técnicas */}
          <Box sx={{ mt: 3, p: 2, bgcolor: '#f7fafc', borderRadius: 1 }}>
            <Typography variant="caption" sx={{ display: 'block', color: '#4a5568', mb: 1 }}>
              <strong>Especificações Técnicas:</strong>
            </Typography>
            <Typography variant="caption" sx={{ display: 'block', color: '#718096' }}>
              • Material: EVA Shore A 35-45
            </Typography>
            <Typography variant="caption" sx={{ display: 'block', color: '#718096' }}>
              • Espessura: 15mm (variável)
            </Typography>
            <Typography variant="caption" sx={{ display: 'block', color: '#718096' }}>
              • Resolução: 0.1mm
            </Typography>
            <Typography variant="caption" sx={{ display: 'block', color: '#718096' }}>
              • Compatível com TechFeet Printer
            </Typography>
          </Box>
        </Paper>
      </Box>

      {/* Visualizador 3D */}
      <Box sx={{ flex: 1, position: 'relative' }}>
        <Canvas shadows>
          <PerspectiveCamera makeDefault position={[5, 5, 5]} />

          {/* Iluminação profissional TechFeet */}
          <ambientLight intensity={0.4} />
          <directionalLight
            position={[10, 10, 5]}
            intensity={1.0}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
          />
          <directionalLight
            position={[-5, 5, 2]}
            intensity={0.3}
          />

          {/* Modelo TechFeet */}
          <TechFeetCompatibleModel
            size={selectedSize}
            foot={selectedFoot}
            shoeType={selectedShoeType}
            corrections={appliedCorrections}
            showTexture={true}
          />

          {/* Controles de câmera */}
          <OrbitControls
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            maxPolarAngle={Math.PI / 2}
            minDistance={3}
            maxDistance={15}
          />

          {/* Ambiente studio para realismo */}
          <Environment preset="studio" />

          {/* Grid de referência */}
          <gridHelper args={[10, 20, '#e2e8f0', '#f7fafc']} position={[0, -1, 0]} />
        </Canvas>

        {/* Overlay com informações */}
        <Box
          sx={{
            position: 'absolute',
            top: 16,
            right: 16,
            bgcolor: 'rgba(255, 255, 255, 0.9)',
            p: 2,
            borderRadius: 1,
            backdropFilter: 'blur(10px)'
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
            Visualização 3D
          </Typography>
          <Typography variant="body2" sx={{ color: '#718096' }}>
            Tamanho: {selectedSize} BR
          </Typography>
          <Typography variant="body2" sx={{ color: '#718096' }}>
            Pé: {selectedFoot === 'left' ? 'Esquerdo' : 'Direito'}
          </Typography>
          <Typography variant="body2" sx={{ color: '#718096' }}>
            Tipo: {shoeTypes.find(type => type.value === selectedShoeType)?.label}
          </Typography>
          <Typography variant="body2" sx={{ color: '#718096' }}>
            Correções: {appliedCorrections.length}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default TechFeetDesigner;