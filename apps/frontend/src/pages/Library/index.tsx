import React, { useState } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  CardMedia,
  CardActions,
  Button,
  IconButton,
  Chip,
  TextField,
  InputAdornment,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Fab,
  Badge,
  Avatar,
  Rating,
  Tooltip,
  Menu,
} from '@mui/material';
import {
  Search,
  FilterList,
  ViewModule,
  ViewList,
  Add,
  Download,
  Share,
  Favorite,
  FavoriteBorder,
  Edit,
  Delete,
  CloudUpload,
  ThreeDRotation,
  Category,
  LocalOffer,
  MoreVert,
  ContentCopy,
} from '@mui/icons-material';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';

interface Model3D {
  id: string;
  name: string;
  category: string;
  type: string;
  thumbnail: string;
  author: string;
  date: string;
  size: string;
  rating: number;
  downloads: number;
  tags: string[];
  isFavorite: boolean;
}

const Library: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState(0);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [selectedModel, setSelectedModel] = useState<Model3D | null>(null);
  const [openPreview, setOpenPreview] = useState(false);
  const [openUpload, setOpenUpload] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  // Dados mock de modelos 3D
  const models: Model3D[] = [
    {
      id: '1',
      name: 'Palmilha Ortopédica Premium',
      category: 'palmilhas',
      type: 'ortopédica',
      thumbnail: '/models/thumb1.jpg',
      author: 'Dr. Carlos Silva',
      date: '2024-01-15',
      size: '12.5 MB',
      rating: 4.8,
      downloads: 234,
      tags: ['premium', 'ortopédica', 'personalizada'],
      isFavorite: true,
    },
    {
      id: '2',
      name: 'Palmilha Esportiva Pro',
      category: 'palmilhas',
      type: 'esportiva',
      thumbnail: '/models/thumb2.jpg',
      author: 'Eng. Maria Santos',
      date: '2024-01-10',
      size: '8.3 MB',
      rating: 4.5,
      downloads: 189,
      tags: ['esporte', 'performance', 'corrida'],
      isFavorite: false,
    },
    {
      id: '3',
      name: 'Órtese de Tornozelo',
      category: 'órteses',
      type: 'tornozelo',
      thumbnail: '/models/thumb3.jpg',
      author: 'Dr. Pedro Lima',
      date: '2024-01-08',
      size: '15.7 MB',
      rating: 4.7,
      downloads: 156,
      tags: ['órtese', 'tornozelo', 'reabilitação'],
      isFavorite: false,
    },
    {
      id: '4',
      name: 'Prótese de Pé Adaptativa',
      category: 'próteses',
      type: 'pé',
      thumbnail: '/models/thumb4.jpg',
      author: 'Eng. João Costa',
      date: '2024-01-05',
      size: '22.1 MB',
      rating: 4.9,
      downloads: 312,
      tags: ['prótese', 'adaptativa', 'tecnologia'],
      isFavorite: true,
    },
    {
      id: '5',
      name: 'Palmilha Diabética Comfort',
      category: 'palmilhas',
      type: 'diabética',
      thumbnail: '/models/thumb5.jpg',
      author: 'Dr. Ana Oliveira',
      date: '2024-01-03',
      size: '9.8 MB',
      rating: 4.6,
      downloads: 278,
      tags: ['diabética', 'conforto', 'proteção'],
      isFavorite: false,
    },
    {
      id: '6',
      name: 'Órtese de Joelho Articulada',
      category: 'órteses',
      type: 'joelho',
      thumbnail: '/models/thumb6.jpg',
      author: 'Dr. Roberto Dias',
      date: '2023-12-28',
      size: '18.4 MB',
      rating: 4.7,
      downloads: 198,
      tags: ['órtese', 'joelho', 'articulada'],
      isFavorite: true,
    },
  ];

  const categories = [
    { value: 'all', label: 'Todas as Categorias' },
    { value: 'palmilhas', label: 'Palmilhas' },
    { value: 'órteses', label: 'Órteses' },
    { value: 'próteses', label: 'Próteses' },
    { value: 'acessórios', label: 'Acessórios' },
  ];

  const types = [
    { value: 'all', label: 'Todos os Tipos' },
    { value: 'ortopédica', label: 'Ortopédica' },
    { value: 'esportiva', label: 'Esportiva' },
    { value: 'diabética', label: 'Diabética' },
    { value: 'tornozelo', label: 'Tornozelo' },
    { value: 'joelho', label: 'Joelho' },
  ];

  const handleToggleFavorite = (modelId: string) => {
    // Lógica para favoritar/desfavoritar
    console.log('Toggle favorite:', modelId);
  };

  const handleDownloadModel = (model: Model3D) => {
    // Lógica para download
    console.log('Download model:', model);
  };

  const handleShareModel = (model: Model3D) => {
    // Lógica para compartilhar
    console.log('Share model:', model);
  };

  const handleDuplicateModel = (model: Model3D) => {
    // Lógica para duplicar
    console.log('Duplicate model:', model);
  };

  const handleDeleteModel = (model: Model3D) => {
    // Lógica para deletar
    console.log('Delete model:', model);
  };

  const filteredModels = models.filter(model => {
    const matchesSearch = model.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         model.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = filterCategory === 'all' || model.category === filterCategory;
    const matchesType = filterType === 'all' || model.type === filterType;
    return matchesSearch && matchesCategory && matchesType;
  });

  const ModelCard = ({ model }: { model: Model3D }) => (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      <Box sx={{ position: 'relative' }}>
        <CardMedia
          component="div"
          sx={{
            height: 200,
            bgcolor: 'grey.200',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
          onClick={() => {
            setSelectedModel(model);
            setOpenPreview(true);
          }}
        >
          <ThreeDRotation sx={{ fontSize: 60, color: 'grey.400' }} />
        </CardMedia>
        <IconButton
          sx={{
            position: 'absolute',
            top: 8,
            right: 8,
            bgcolor: 'background.paper',
            '&:hover': { bgcolor: 'background.paper' },
          }}
          onClick={() => handleToggleFavorite(model.id)}
        >
          {model.isFavorite ? <Favorite color="error" /> : <FavoriteBorder />}
        </IconButton>
        <Chip
          label={model.category}
          size="small"
          sx={{
            position: 'absolute',
            top: 8,
            left: 8,
          }}
        />
      </Box>
      <CardContent sx={{ flex: 1 }}>
        <Typography variant="h6" gutterBottom noWrap>
          {model.name}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
          <Avatar sx={{ width: 24, height: 24 }}>
            {model.author.split(' ').map(n => n[0]).join('')}
          </Avatar>
          <Typography variant="body2" color="text.secondary">
            {model.author}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
          <Rating value={model.rating} readOnly size="small" precision={0.1} />
          <Typography variant="body2" color="text.secondary">
            ({model.downloads})
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 1 }}>
          {model.tags.map((tag, index) => (
            <Chip key={index} label={tag} size="small" variant="outlined" />
          ))}
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 'auto' }}>
          <Typography variant="caption" color="text.secondary">
            {model.date}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {model.size}
          </Typography>
        </Box>
      </CardContent>
      <CardActions>
        <Button
          size="small"
          startIcon={<Download />}
          onClick={() => handleDownloadModel(model)}
        >
          Download
        </Button>
        <Button
          size="small"
          startIcon={<Share />}
          onClick={() => handleShareModel(model)}
        >
          Compartilhar
        </Button>
        <IconButton
          size="small"
          onClick={(e) => {
            setAnchorEl(e.currentTarget);
            setSelectedModel(model);
          }}
        >
          <MoreVert />
        </IconButton>
      </CardActions>
    </Card>
  );

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
          Biblioteca de Modelos 3D
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Explore e gerencie modelos 3D para palmilhas, órteses e próteses
        </Typography>
      </Box>

      {/* Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs value={selectedTab} onChange={(e, v) => setSelectedTab(v)}>
          <Tab label="Todos os Modelos" />
          <Tab label="Meus Modelos" />
          <Tab label="Favoritos" />
          <Tab label="Compartilhados" />
          <Tab label="Recentes" />
        </Tabs>
      </Paper>

      {/* Filters Bar */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              size="small"
              placeholder="Buscar modelos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Categoria</InputLabel>
              <Select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                label="Categoria"
              >
                {categories.map((cat) => (
                  <MenuItem key={cat.value} value={cat.value}>
                    {cat.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Tipo</InputLabel>
              <Select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                label="Tipo"
              >
                {types.map((type) => (
                  <MenuItem key={type.value} value={type.value}>
                    {type.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
              <IconButton onClick={() => setViewMode('grid')} color={viewMode === 'grid' ? 'primary' : 'default'}>
                <ViewModule />
              </IconButton>
              <IconButton onClick={() => setViewMode('list')} color={viewMode === 'list' ? 'primary' : 'default'}>
                <ViewList />
              </IconButton>
              <IconButton>
                <FilterList />
              </IconButton>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Results Info */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="body2" color="text.secondary">
          Encontrados {filteredModels.length} modelos
        </Typography>
        <Button variant="contained" startIcon={<CloudUpload />} onClick={() => setOpenUpload(true)}>
          Upload Novo Modelo
        </Button>
      </Box>

      {/* Models Grid */}
      <Grid container spacing={3}>
        {filteredModels.map((model) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={model.id}>
            <ModelCard model={model} />
          </Grid>
        ))}
      </Grid>

      {/* FAB */}
      <Fab
        color="primary"
        sx={{ position: 'fixed', bottom: 24, right: 24 }}
        onClick={() => setOpenUpload(true)}
      >
        <Add />
      </Fab>

      {/* Preview Dialog */}
      <Dialog
        open={openPreview}
        onClose={() => setOpenPreview(false)}
        maxWidth="md"
        fullWidth
      >
        {selectedModel && (
          <>
            <DialogTitle>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6">{selectedModel.name}</Typography>
                <Box>
                  <IconButton onClick={() => handleToggleFavorite(selectedModel.id)}>
                    {selectedModel.isFavorite ? <Favorite color="error" /> : <FavoriteBorder />}
                  </IconButton>
                  <IconButton onClick={() => handleDownloadModel(selectedModel)}>
                    <Download />
                  </IconButton>
                  <IconButton onClick={() => handleShareModel(selectedModel)}>
                    <Share />
                  </IconButton>
                </Box>
              </Box>
            </DialogTitle>
            <DialogContent>
              <Box sx={{ height: 400, bgcolor: 'grey.100', mb: 2, position: 'relative' }}>
                <Canvas>
                  <PerspectiveCamera makeDefault position={[0, 0, 5]} />
                  <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} />
                  <ambientLight intensity={0.5} />
                  <directionalLight position={[10, 10, 5]} intensity={1} />
                  <mesh>
                    <boxGeometry args={[1, 1, 1]} />
                    <meshStandardMaterial color="hotpink" />
                  </mesh>
                </Canvas>
              </Box>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="subtitle2" color="text.secondary">Autor</Typography>
                  <Typography variant="body2">{selectedModel.author}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="subtitle2" color="text.secondary">Data</Typography>
                  <Typography variant="body2">{selectedModel.date}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="subtitle2" color="text.secondary">Tamanho</Typography>
                  <Typography variant="body2">{selectedModel.size}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="subtitle2" color="text.secondary">Downloads</Typography>
                  <Typography variant="body2">{selectedModel.downloads}</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">Tags</Typography>
                  <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5 }}>
                    {selectedModel.tags.map((tag, index) => (
                      <Chip key={index} label={tag} size="small" />
                    ))}
                  </Box>
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setOpenPreview(false)}>Fechar</Button>
              <Button variant="contained" onClick={() => handleDownloadModel(selectedModel)}>
                Download
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Upload Dialog */}
      <Dialog
        open={openUpload}
        onClose={() => setOpenUpload(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Upload de Novo Modelo 3D</DialogTitle>
        <DialogContent>
          <Box
            sx={{
              border: '2px dashed',
              borderColor: 'grey.300',
              borderRadius: 2,
              p: 4,
              textAlign: 'center',
              cursor: 'pointer',
              '&:hover': {
                borderColor: 'primary.main',
                bgcolor: 'grey.50',
              },
            }}
          >
            <CloudUpload sx={{ fontSize: 48, color: 'grey.400', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              Arraste e solte seu arquivo aqui
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              ou
            </Typography>
            <Button variant="contained" component="label">
              Escolher Arquivo
              <input type="file" hidden />
            </Button>
            <Typography variant="caption" display="block" sx={{ mt: 2 }} color="text.secondary">
              Formatos aceitos: STL, OBJ, PLY, 3MF (Máx: 100MB)
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenUpload(false)}>Cancelar</Button>
          <Button variant="contained">Upload</Button>
        </DialogActions>
      </Dialog>

      {/* Context Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
      >
        <MenuItem onClick={() => {
          if (selectedModel) handleDuplicateModel(selectedModel);
          setAnchorEl(null);
        }}>
          <ContentCopy sx={{ mr: 1 }} /> Duplicar
        </MenuItem>
        <MenuItem onClick={() => {
          setAnchorEl(null);
        }}>
          <Edit sx={{ mr: 1 }} /> Editar
        </MenuItem>
        <MenuItem onClick={() => {
          if (selectedModel) handleDeleteModel(selectedModel);
          setAnchorEl(null);
        }}>
          <Delete sx={{ mr: 1 }} /> Excluir
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default Library;