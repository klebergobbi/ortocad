import { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  TextField,
  InputAdornment,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Slider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  IconButton,
  Grid,
  Tooltip,
} from '@mui/material';
import {
  Search,
  ExpandMore,
  Add,
  Height,
  Straighten,
  ThreeDRotation,
  Delete,
} from '@mui/icons-material';

interface OrthopedicElement {
  id: string;
  name: string;
  category: string;
  description: string;
  thumbnail: string;
  defaultThickness: number;
  minThickness: number;
  maxThickness: number;
  shoreValues: number[];
  applications: string[];
}

interface PlacedElement {
  id: string;
  elementId: string;
  name: string;
  thickness: number;
  shoreValue: number;
  position: { x: number; y: number };
  rotation: number;
  scale: number;
}

interface OrthopedicElementsPanelProps {
  onAddElement: (element: OrthopedicElement, config: Partial<PlacedElement>) => void;
  placedElements: PlacedElement[];
  onUpdateElement: (elementId: string, updates: Partial<PlacedElement>) => void;
  onRemoveElement: (elementId: string) => void;
}

const orthopedicElements: OrthopedicElement[] = [
  // *** ANTEPÉ (região dos metatarsos e dedos) ***
  {
    id: 'barra-retrocapital',
    name: 'Barra Retrocapital',
    category: 'Antepé',
    description: 'Alivia pressão nos metatarsos',
    thumbnail: '/elements/barra-retrocapital.png',
    defaultThickness: 3,
    minThickness: 1,
    maxThickness: 6,
    shoreValues: [25, 30, 35, 40],
    applications: ['Metatarsalgia', 'Sobrecarga Metatarsal', 'Dor no Antepé'],
  },
  {
    id: 'almofada-metatarsal',
    name: 'Almofada Metatarsal (Gota Metatarsal)',
    category: 'Antepé',
    description: 'Elevação suave antes das cabeças metatarsais',
    thumbnail: '/elements/almofada-metatarsal.png',
    defaultThickness: 4,
    minThickness: 2,
    maxThickness: 8,
    shoreValues: [15, 20, 25, 30],
    applications: ['Metatarsalgia', 'Neuroma de Morton', 'Antepé Doloroso'],
  },
  {
    id: 'recorte-neuroma-morton',
    name: 'Orifício para Neuroma de Morton',
    category: 'Antepé',
    description: 'Alívio de compressão entre 3º e 4º metatarso',
    thumbnail: '/elements/recorte-neuroma.png',
    defaultThickness: 0,
    minThickness: 0,
    maxThickness: 0,
    shoreValues: [0],
    applications: ['Neuroma de Morton', 'Dor Intermetatarsal'],
  },
  {
    id: 'elevacao-subprimeiro',
    name: 'Elevação Subprimeiro',
    category: 'Antepé',
    description: 'Usada em antepé varo ou pronação excessiva do hálux',
    thumbnail: '/elements/elevacao-subprimeiro.png',
    defaultThickness: 3,
    minThickness: 1,
    maxThickness: 6,
    shoreValues: [30, 35, 40, 45],
    applications: ['Antepé Varo', 'Pronação do Hálux', 'Instabilidade Medial'],
  },
  {
    id: 'elevacao-subquinto',
    name: 'Elevação Subquinto',
    category: 'Antepé',
    description: 'Usada em supinação excessiva',
    thumbnail: '/elements/elevacao-subquinto.png',
    defaultThickness: 3,
    minThickness: 1,
    maxThickness: 6,
    shoreValues: [30, 35, 40, 45],
    applications: ['Supinação Excessiva', 'Instabilidade Lateral', 'Pé Cavo'],
  },
  {
    id: 'extensor-dedos',
    name: 'Extensor para os Dedos',
    category: 'Antepé',
    description: 'Para melhorar impulso na marcha',
    thumbnail: '/elements/extensor-dedos.png',
    defaultThickness: 2,
    minThickness: 1,
    maxThickness: 4,
    shoreValues: [40, 45, 50],
    applications: ['Melhora do Impulso', 'Dedos em Garra', 'Push-off'],
  },
  {
    id: 'descarga-primeiro-meta',
    name: 'Zona de Descarga 1º Metatarso',
    category: 'Antepé',
    description: 'Útil em patologias específicas do 1º metatarso',
    thumbnail: '/elements/descarga-primeiro.png',
    defaultThickness: 0,
    minThickness: 0,
    maxThickness: 0,
    shoreValues: [0],
    applications: ['Hálux Valgo', 'Sesamoidite', 'Úlcera Plantar'],
  },
  {
    id: 'descarga-quinto-meta',
    name: 'Zona de Descarga 5º Metatarso',
    category: 'Antepé',
    description: 'Útil em patologias específicas do 5º metatarso',
    thumbnail: '/elements/descarga-quinto.png',
    defaultThickness: 0,
    minThickness: 0,
    maxThickness: 0,
    shoreValues: [0],
    applications: ['Bunionette', 'Calosidade Lateral', 'Sobrecarga 5º Meta'],
  },

  // *** MÉDIO-PÉ (arco longitudinal e transversal) ***
  {
    id: 'suporte-arco-medial',
    name: 'Suporte do Arco Longitudinal Medial',
    category: 'Médio-pé',
    description: 'O clássico arco da palmilha, ajustável conforme o drop do navicular',
    thumbnail: '/elements/arco-medial.png',
    defaultThickness: 6,
    minThickness: 2,
    maxThickness: 12,
    shoreValues: [30, 35, 40, 45, 50],
    applications: ['Pé Plano', 'Fascite Plantar', 'Sobrecarga Medial'],
  },
  {
    id: 'suporte-arco-lateral',
    name: 'Suporte do Arco Lateral',
    category: 'Médio-pé',
    description: 'Para pés com colapso de ambos os arcos ou instabilidade lateral',
    thumbnail: '/elements/arco-lateral.png',
    defaultThickness: 4,
    minThickness: 2,
    maxThickness: 8,
    shoreValues: [35, 40, 45, 50],
    applications: ['Colapso dos Arcos', 'Instabilidade Lateral', 'Pé Plano'],
  },
  {
    id: 'suporte-arco-transverso',
    name: 'Suporte do Arco Transverso',
    category: 'Médio-pé',
    description: 'Anterior ao calcâneo, usado para estabilidade',
    thumbnail: '/elements/arco-transverso.png',
    defaultThickness: 3,
    minThickness: 1,
    maxThickness: 6,
    shoreValues: [40, 45, 50],
    applications: ['Estabilidade', 'Pé Plano Transverso'],
  },
  {
    id: 'cunha-medial',
    name: 'Cunha Medial (Inversora)',
    category: 'Médio-pé',
    description: 'Eleva o lado interno, indicada para pronação excessiva',
    thumbnail: '/elements/cunha-medial.png',
    defaultThickness: 4,
    minThickness: 1,
    maxThickness: 8,
    shoreValues: [40, 45, 50, 55],
    applications: ['Pronação Excessiva', 'Valgo de Calcâneo', 'Pé Plano'],
  },
  {
    id: 'cunha-lateral',
    name: 'Cunha Lateral (Eversora)',
    category: 'Médio-pé',
    description: 'Eleva o lado externo, indicada para supinação',
    thumbnail: '/elements/cunha-lateral.png',
    defaultThickness: 4,
    minThickness: 1,
    maxThickness: 8,
    shoreValues: [40, 45, 50, 55],
    applications: ['Supinação', 'Varo de Calcâneo', 'Pé Cavo'],
  },
  {
    id: 'canal-tibial-posterior',
    name: 'Canal do Tendão Tibial Posterior',
    category: 'Médio-pé',
    description: 'Relevo para acomodar tendinopatia',
    thumbnail: '/elements/canal-tibial.png',
    defaultThickness: 2,
    minThickness: 1,
    maxThickness: 4,
    shoreValues: [20, 25, 30],
    applications: ['Tendinopatia Tibial Posterior', 'Disfunção do Tibial'],
  },
  {
    id: 'rebaixamento-central',
    name: 'Rebaixamento Central do Arco',
    category: 'Médio-pé',
    description: 'Para alívio de pressão no centro do arco',
    thumbnail: '/elements/rebaixamento-central.png',
    defaultThickness: 0,
    minThickness: 0,
    maxThickness: 0,
    shoreValues: [0],
    applications: ['Fascite Plantar', 'Dor no Arco', 'Pé Cavo'],
  },

  // *** RETROPÉ (região do calcâneo e tornozelo) ***
  {
    id: 'contorno-calcaneo',
    name: 'Contorno Calcâneo',
    category: 'Retropé',
    description: 'Para estabilização do calcâneo',
    thumbnail: '/elements/contorno-calcaneo.png',
    defaultThickness: 4,
    minThickness: 2,
    maxThickness: 8,
    shoreValues: [30, 35, 40, 45],
    applications: ['Instabilidade', 'Pronação/Supinação', 'Controle do Calcâneo'],
  },
  {
    id: 'copo-calcaneo',
    name: 'Copo de Calcâneo (Calcaneal Cup)',
    category: 'Retropé',
    description: 'Aprofundamento para conter o calcâneo e melhorar estabilidade',
    thumbnail: '/elements/copo-calcaneo.png',
    defaultThickness: 5,
    minThickness: 2,
    maxThickness: 10,
    shoreValues: [35, 40, 45, 50],
    applications: ['Fascite Plantar', 'Esporão Calcâneo', 'Instabilidade'],
  },
  {
    id: 'cunha-medial-retrope',
    name: 'Cunha Medial de Retropé (Varizante)',
    category: 'Retropé',
    description: 'Corrige valgo de calcâneo (pé pronado)',
    thumbnail: '/elements/cunha-medial-retrope.png',
    defaultThickness: 4,
    minThickness: 1,
    maxThickness: 8,
    shoreValues: [45, 50, 55, 60],
    applications: ['Valgo de Calcâneo', 'Pronação', 'Pé Plano'],
  },
  {
    id: 'cunha-lateral-retrope',
    name: 'Cunha Lateral de Retropé (Valguizante)',
    category: 'Retropé',
    description: 'Corrige varo de calcâneo (pé supinado)',
    thumbnail: '/elements/cunha-lateral-retrope.png',
    defaultThickness: 4,
    minThickness: 1,
    maxThickness: 8,
    shoreValues: [45, 50, 55, 60],
    applications: ['Varo de Calcâneo', 'Supinação', 'Pé Cavo'],
  },
  {
    id: 'shock-absorber',
    name: 'Shock Absorber (Amortecedor)',
    category: 'Retropé',
    description: 'Inserção de material macio para impacto no retropé',
    thumbnail: '/elements/shock-absorber.png',
    defaultThickness: 3,
    minThickness: 2,
    maxThickness: 6,
    shoreValues: [10, 15, 20],
    applications: ['Impacto de Calcâneo', 'Dor no Retropé', 'Atrofia do Tecido'],
  },
  {
    id: 'esporao-calcaneo',
    name: 'Recorte para Esporão Calcâneo',
    category: 'Retropé',
    description: 'Área vazada ou com material mais macio para dor plantar no calcâneo',
    thumbnail: '/elements/esporao-calcaneo.png',
    defaultThickness: 0,
    minThickness: 0,
    maxThickness: 0,
    shoreValues: [0],
    applications: ['Esporão Calcâneo', 'Fascite Plantar', 'Dor Plantar'],
  },
  {
    id: 'cunha-salto',
    name: 'Cunha de Salto (Heel Lift)',
    category: 'Retropé',
    description: 'Usada em dismetrias ou tendinopatias de Aquiles',
    thumbnail: '/elements/cunha-salto.png',
    defaultThickness: 6,
    minThickness: 2,
    maxThickness: 15,
    shoreValues: [50, 55, 60, 65],
    applications: ['Discrepância de Membros', 'Tendinite Aquiles', 'Encurtamento'],
  },

  // *** ELEMENTO UNIVERSAL ***
  {
    id: 'cut-out',
    name: 'Cut Out (Recorte Universal)',
    category: 'Universal',
    description: 'Buraco para aliviar pressão em qualquer lugar da palmilha',
    thumbnail: '/elements/cut-out.png',
    defaultThickness: 0,
    minThickness: 0,
    maxThickness: 0,
    shoreValues: [0],
    applications: ['Alívio de Pressão', 'Úlcera Plantar', 'Ponto Doloroso', 'Calosidade'],
  },
];

const categories = [...new Set(orthopedicElements.map(el => el.category))];

export default function OrthopedicElementsPanel({
  onAddElement,
  placedElements,
  onUpdateElement,
  onRemoveElement,
}: OrthopedicElementsPanelProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [expandedElement, setExpandedElement] = useState<string | null>(null);

  const filteredElements = orthopedicElements.filter(element => {
    const matchesSearch = element.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         element.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || element.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleAddElement = (element: OrthopedicElement) => {
    const config = {
      thickness: element.defaultThickness,
      shoreValue: element.shoreValues[Math.floor(element.shoreValues.length / 2)],
      position: { x: 0, y: 0 },
      rotation: 0,
      scale: 1,
    };
    onAddElement(element, config);
  };

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Biblioteca de Elementos
      </Typography>

      {/* Filtros */}
      <Box mb={2}>
        <TextField
          fullWidth
          size="small"
          placeholder="Buscar elementos..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            ),
          }}
          sx={{ mb: 1 }}
        />
        
        <FormControl fullWidth size="small">
          <InputLabel>Categoria</InputLabel>
          <Select
            value={selectedCategory}
            label="Categoria"
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <MenuItem value="">Todas</MenuItem>
            {categories.map(category => (
              <MenuItem key={category} value={category}>
                {category}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {/* Lista de Elementos */}
      <Box mb={3}>
        <Grid container spacing={1}>
          {filteredElements.map((element) => (
            <Grid item xs={12} key={element.id}>
              <Card 
                variant="outlined" 
                sx={{ 
                  cursor: 'pointer',
                  '&:hover': { boxShadow: 2 },
                  transition: 'box-shadow 0.2s'
                }}
              >
                <CardContent sx={{ p: 1 }}>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        backgroundColor: 'grey.200',
                        borderRadius: 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Typography variant="caption" color="textSecondary">
                        IMG
                      </Typography>
                    </Box>
                    
                    <Box flexGrow={1}>
                      <Typography variant="subtitle2" noWrap>
                        {element.name}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {element.category}
                      </Typography>
                    </Box>
                    
                    <Tooltip title="Adicionar elemento">
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleAddElement(element)}
                      >
                        <Add />
                      </IconButton>
                    </Tooltip>
                  </Box>
                  
                  <Typography variant="caption" color="textSecondary" sx={{ mt: 1, display: 'block' }}>
                    {element.description}
                  </Typography>
                  
                  <Box mt={1} display="flex" gap={0.5} flexWrap="wrap">
                    {element.applications.slice(0, 2).map(app => (
                      <Chip key={app} label={app} size="small" variant="outlined" />
                    ))}
                    {element.applications.length > 2 && (
                      <Chip 
                        label={`+${element.applications.length - 2}`} 
                        size="small" 
                        variant="outlined" 
                      />
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Elementos Colocados */}
      {placedElements.length > 0 && (
        <Box>
          <Typography variant="h6" gutterBottom>
            Elementos na Palmilha ({placedElements.length})
          </Typography>
          
          {placedElements.map((placedElement) => (
            <Accordion
              key={placedElement.id}
              expanded={expandedElement === placedElement.id}
              onChange={(_e: React.SyntheticEvent, expanded: boolean) => setExpandedElement(expanded ? placedElement.id : null)}
              sx={{ mb: 1 }}
            >
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Box display="flex" alignItems="center" width="100%">
                  <Typography variant="subtitle2" flexGrow={1}>
                    {placedElement.name}
                  </Typography>
                  <Typography variant="caption" color="textSecondary" sx={{ mr: 1 }}>
                    {placedElement.thickness}mm
                  </Typography>
                  <IconButton
                    size="small"
                    onClick={(e: React.MouseEvent) => {
                      e.stopPropagation();
                      onRemoveElement(placedElement.id);
                    }}
                  >
                    <Delete />
                  </IconButton>
                </Box>
              </AccordionSummary>
              
              <AccordionDetails>
                <Box>
                  {/* Controle de Espessura */}
                  <Typography variant="subtitle2" gutterBottom>
                    <Height sx={{ mr: 1, verticalAlign: 'middle' }} />
                    Espessura: {placedElement.thickness}mm
                  </Typography>
                  <Slider
                    value={placedElement.thickness}
                    min={1}
                    max={15}
                    step={0.5}
                    onChange={(_e: Event, value: number | number[]) => 
                      onUpdateElement(placedElement.id, { thickness: value as number })
                    }
                    valueLabelDisplay="auto"
                    valueLabelFormat={(value: number) => `${value}mm`}
                  />
                  
                  {/* Controle de Dureza Shore */}
                  <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
                    Dureza Shore: {placedElement.shoreValue}
                  </Typography>
                  <Slider
                    value={placedElement.shoreValue}
                    min={10}
                    max={70}
                    step={5}
                    onChange={(_e: Event, value: number | number[]) => 
                      onUpdateElement(placedElement.id, { shoreValue: value as number })
                    }
                    valueLabelDisplay="auto"
                    marks={[
                      { value: 20, label: 'Macio' },
                      { value: 40, label: 'Médio' },
                      { value: 60, label: 'Rígido' },
                    ]}
                  />
                  
                  {/* Controles de Posição */}
                  <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
                    <Straighten sx={{ mr: 1, verticalAlign: 'middle' }} />
                    Posição
                  </Typography>
                  <Box display="flex" gap={1}>
                    <TextField
                      label="X"
                      size="small"
                      type="number"
                      value={placedElement.position.x}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                        onUpdateElement(placedElement.id, {
                          position: { ...placedElement.position, x: Number(e.target.value) }
                        })
                      }
                      InputProps={{ endAdornment: 'mm' }}
                      sx={{ width: '50%' }}
                    />
                    <TextField
                      label="Y"
                      size="small"
                      type="number"
                      value={placedElement.position.y}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                        onUpdateElement(placedElement.id, {
                          position: { ...placedElement.position, y: Number(e.target.value) }
                        })
                      }
                      InputProps={{ endAdornment: 'mm' }}
                      sx={{ width: '50%' }}
                    />
                  </Box>
                  
                  {/* Controle de Rotação */}
                  <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
                    <ThreeDRotation sx={{ mr: 1, verticalAlign: 'middle' }} />
                    Rotação: {placedElement.rotation}°
                  </Typography>
                  <Slider
                    value={placedElement.rotation}
                    min={-180}
                    max={180}
                    onChange={(_e: Event, value: number | number[]) => 
                      onUpdateElement(placedElement.id, { rotation: value as number })
                    }
                    valueLabelDisplay="auto"
                    valueLabelFormat={(value: number) => `${value}°`}
                  />
                </Box>
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>
      )}
    </Box>
  );
}