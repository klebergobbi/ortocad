import React, { useState } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Button, TextField,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Avatar, Chip, IconButton, Stack, Dialog, DialogTitle,
  DialogContent, DialogActions, FormControl, InputLabel, Select,
  MenuItem, InputAdornment, Tabs, Tab, List, ListItem, ListItemText,
  ListItemAvatar, Divider, Alert, LinearProgress, Badge
} from '@mui/material';
import {
  Add as AddIcon, Search as SearchIcon, Edit as EditIcon,
  Delete as DeleteIcon, Person as PersonIcon, Phone as PhoneIcon,
  Email as EmailIcon, CalendarMonth as CalendarIcon,
  MedicalServices as MedicalIcon, Assessment as AssessmentIcon,
  History as HistoryIcon, Folder as FolderIcon, Visibility as ViewIcon,
  Upload as UploadIcon, Download as DownloadIcon, Print as PrintIcon,
  Star as StarIcon, StarBorder as StarBorderIcon, FilterList as FilterIcon,
  LocalHospital as ConditionIcon, Height as HeightIcon, Scale as WeightIcon,
  Straighten as FootSizeIcon
} from '@mui/icons-material';

interface Patient {
  id: string;
  name: string;
  age: number;
  phone: string;
  email: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  address: string;
  lastVisit: string;
  projects: number;
  status: 'active' | 'inactive' | 'archived';
  medicalInfo: {
    height: number;
    weight: number;
    footSize: { left: number; right: number; unit: string };
    conditions: string[];
    allergies: string[];
    medications: string[];
    notes: string;
  };
  scanHistory: {
    id: string;
    date: string;
    type: 'foot_scan' | 'gait_analysis' | 'pressure_map';
    status: 'completed' | 'processing' | 'failed';
    fileName: string;
  }[];
  projectHistory: {
    id: string;
    name: string;
    type: 'insole' | 'shoe_last' | 'midsole' | 'therapeutic_slipper';
    status: 'completed' | 'in_progress' | 'cancelled';
    createdDate: string;
    completedDate?: string;
  }[];
  isFavorite: boolean;
  insurance?: string;
  referringDoctor?: string;
}

const AdvancedPatientManagement: React.FC = () => {
  const [patients] = useState<Patient[]>([
    {
      id: '1',
      name: 'João Silva Santos',
      age: 45,
      phone: '(11) 98765-4321',
      email: 'joao.santos@email.com',
      dateOfBirth: '1979-03-15',
      gender: 'male',
      address: 'Rua das Flores, 123 - São Paulo, SP',
      lastVisit: '2024-01-15',
      projects: 3,
      status: 'active',
      medicalInfo: {
        height: 175,
        weight: 80,
        footSize: { left: 42, right: 42, unit: 'BR' },
        conditions: ['Pé plano', 'Fascite plantar'],
        allergies: ['Látex'],
        medications: ['Anti-inflamatório'],
        notes: 'Paciente atleta, corre 5km diários. Dor no calcanhar esquerdo há 3 meses.'
      },
      scanHistory: [
        { id: 's1', date: '2024-01-15', type: 'foot_scan', status: 'completed', fileName: 'scan_joao_20240115.stl' },
        { id: 's2', date: '2024-01-10', type: 'pressure_map', status: 'completed', fileName: 'pressure_joao_20240110.csv' }
      ],
      projectHistory: [
        { id: 'p1', name: 'Palmilha Esportiva', type: 'insole', status: 'completed', createdDate: '2024-01-05', completedDate: '2024-01-15' },
        { id: 'p2', name: 'Palmilha Trabalho', type: 'insole', status: 'in_progress', createdDate: '2024-01-18' }
      ],
      isFavorite: true,
      insurance: 'Unimed',
      referringDoctor: 'Dr. Maria Oliveira - CRM 12345'
    },
    {
      id: '2',
      name: 'Ana Costa Ferreira',
      age: 62,
      phone: '(11) 91234-5678',
      email: 'ana.costa@email.com',
      dateOfBirth: '1962-07-22',
      gender: 'female',
      address: 'Av. Paulista, 456 - São Paulo, SP',
      lastVisit: '2024-01-20',
      projects: 2,
      status: 'active',
      medicalInfo: {
        height: 162,
        weight: 68,
        footSize: { left: 37, right: 38, unit: 'BR' },
        conditions: ['Diabetes tipo 2', 'Artrite'],
        allergies: ['Penicilina'],
        medications: ['Metformina', 'Insulina'],
        notes: 'Diabética há 10 anos. Necessita cuidados especiais com circulação.'
      },
      scanHistory: [
        { id: 's3', date: '2024-01-20', type: 'foot_scan', status: 'completed', fileName: 'scan_ana_20240120.stl' },
        { id: 's4', date: '2024-01-18', type: 'gait_analysis', status: 'processing', fileName: 'gait_ana_20240118.csv' }
      ],
      projectHistory: [
        { id: 'p3', name: 'Chinelo Diabético', type: 'therapeutic_slipper', status: 'completed', createdDate: '2024-01-10', completedDate: '2024-01-20' }
      ],
      isFavorite: false,
      insurance: 'Bradesco Saúde',
      referringDoctor: 'Dr. Carlos Mendoza - CRM 67890'
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogTab, setDialogTab] = useState(0);
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);

  // Filter patients
  const filteredPatients = patients.filter(patient => {
    const matchesSearch = patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          patient.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          patient.phone.includes(searchTerm);
    const matchesStatus = filterStatus === 'all' || patient.status === filterStatus;
    const matchesFavorite = !showOnlyFavorites || patient.isFavorite;
    
    return matchesSearch && matchesStatus && matchesFavorite;
  });

  const handleViewPatient = (patient: Patient) => {
    setSelectedPatient(patient);
    setDialogTab(0);
    setOpenDialog(true);
  };

  const handleEditPatient = (patient: Patient) => {
    setSelectedPatient(patient);
    setDialogTab(1);
    setOpenDialog(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'success';
      case 'inactive': return 'warning';
      case 'archived': return 'default';
      default: return 'default';
    }
  };

  const getProjectStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'success';
      case 'in_progress': return 'info';
      case 'cancelled': return 'error';
      default: return 'default';
    }
  };

  const getScanStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'success';
      case 'processing': return 'warning';
      case 'failed': return 'error';
      default: return 'default';
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header with Stats */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" fontWeight="bold">
          Gerenciamento de Pacientes
        </Typography>
        <Stack direction="row" spacing={2}>
          <Button variant="outlined" startIcon={<UploadIcon />}>
            Importar
          </Button>
          <Button variant="outlined" startIcon={<DownloadIcon />}>
            Exportar
          </Button>
          <Button variant="contained" startIcon={<AddIcon />}>
            Novo Paciente
          </Button>
        </Stack>
      </Stack>

      {/* Quick Stats */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Stack direction="row" alignItems="center" spacing={2}>
                <Avatar sx={{ bgcolor: 'primary.light', width: 48, height: 48 }}>
                  <PersonIcon />
                </Avatar>
                <Box>
                  <Typography variant="h4" fontWeight="bold">{patients.length}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total de Pacientes
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Stack direction="row" alignItems="center" spacing={2}>
                <Avatar sx={{ bgcolor: 'success.light', width: 48, height: 48 }}>
                  <MedicalIcon />
                </Avatar>
                <Box>
                  <Typography variant="h4" fontWeight="bold">
                    {patients.filter(p => p.status === 'active').length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Pacientes Ativos
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Stack direction="row" alignItems="center" spacing={2}>
                <Avatar sx={{ bgcolor: 'warning.light', width: 48, height: 48 }}>
                  <CalendarIcon />
                </Avatar>
                <Box>
                  <Typography variant="h4" fontWeight="bold">
                    {patients.filter(p => new Date(p.lastVisit) >= new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Visitas esta Semana
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Stack direction="row" alignItems="center" spacing={2}>
                <Avatar sx={{ bgcolor: 'info.light', width: 48, height: 48 }}>
                  <FolderIcon />
                </Avatar>
                <Box>
                  <Typography variant="h4" fontWeight="bold">
                    {patients.reduce((sum, p) => sum + p.projects, 0)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Projetos Totais
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Search and Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              placeholder="Buscar por nome, email ou telefone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                )
              }}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>Status</InputLabel>
              <Select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <MenuItem value="all">Todos</MenuItem>
                <MenuItem value="active">Ativos</MenuItem>
                <MenuItem value="inactive">Inativos</MenuItem>
                <MenuItem value="archived">Arquivados</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={3}>
            <Stack direction="row" spacing={2}>
              <Button
                variant={showOnlyFavorites ? "contained" : "outlined"}
                startIcon={showOnlyFavorites ? <StarIcon /> : <StarBorderIcon />}
                onClick={() => setShowOnlyFavorites(!showOnlyFavorites)}
              >
                Favoritos
              </Button>
              <IconButton>
                <FilterIcon />
              </IconButton>
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      {/* Patients Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Paciente</TableCell>
              <TableCell>Contato</TableCell>
              <TableCell>Info Médica</TableCell>
              <TableCell>Última Visita</TableCell>
              <TableCell>Projetos</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Ações</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredPatients.map((patient) => (
              <TableRow 
                key={patient.id}
                hover
                sx={{ cursor: 'pointer' }}
                onClick={() => handleViewPatient(patient)}
              >
                <TableCell>
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Badge
                      badgeContent={patient.isFavorite ? <StarIcon sx={{ fontSize: 12 }} /> : null}
                      color="warning"
                    >
                      <Avatar 
                        sx={{ 
                          bgcolor: patient.gender === 'female' ? 'pink' : 
                                   patient.gender === 'male' ? 'lightblue' : 'gray' 
                        }}
                      >
                        {patient.name.charAt(0)}
                      </Avatar>
                    </Badge>
                    <Box>
                      <Typography variant="body2" fontWeight="medium">
                        {patient.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {patient.age} anos • {patient.gender === 'male' ? 'M' : patient.gender === 'female' ? 'F' : 'O'}
                      </Typography>
                    </Box>
                  </Stack>
                </TableCell>
                
                <TableCell>
                  <Stack spacing={0.5}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <PhoneIcon fontSize="small" color="action" />
                      <Typography variant="caption">{patient.phone}</Typography>
                    </Stack>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <EmailIcon fontSize="small" color="action" />
                      <Typography variant="caption">{patient.email}</Typography>
                    </Stack>
                  </Stack>
                </TableCell>

                <TableCell>
                  <Stack spacing={0.5}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <HeightIcon fontSize="small" color="action" />
                      <Typography variant="caption">{patient.medicalInfo.height}cm</Typography>
                      <WeightIcon fontSize="small" color="action" />
                      <Typography variant="caption">{patient.medicalInfo.weight}kg</Typography>
                    </Stack>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <FootSizeIcon fontSize="small" color="action" />
                      <Typography variant="caption">
                        {patient.medicalInfo.footSize.left}/{patient.medicalInfo.footSize.right} {patient.medicalInfo.footSize.unit}
                      </Typography>
                    </Stack>
                    {patient.medicalInfo.conditions.length > 0 && (
                      <Chip 
                        label={`${patient.medicalInfo.conditions.length} condições`} 
                        size="small" 
                        color="warning"
                        icon={<ConditionIcon />}
                      />
                    )}
                  </Stack>
                </TableCell>

                <TableCell>{new Date(patient.lastVisit).toLocaleDateString()}</TableCell>
                
                <TableCell>
                  <Stack spacing={0.5}>
                    <Chip label={`${patient.projects} projetos`} size="small" />
                    <Typography variant="caption" color="text.secondary">
                      {patient.projectHistory.filter(p => p.status === 'in_progress').length} em andamento
                    </Typography>
                  </Stack>
                </TableCell>
                
                <TableCell>
                  <Chip 
                    label={patient.status === 'active' ? 'Ativo' : patient.status === 'inactive' ? 'Inativo' : 'Arquivado'}
                    color={getStatusColor(patient.status) as any}
                    size="small"
                  />
                </TableCell>
                
                <TableCell>
                  <Stack direction="row" spacing={1}>
                    <IconButton 
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleViewPatient(patient);
                      }}
                    >
                      <ViewIcon fontSize="small" />
                    </IconButton>
                    <IconButton 
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditPatient(patient);
                      }}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton size="small">
                      <HistoryIcon fontSize="small" />
                    </IconButton>
                    <IconButton size="small">
                      <AssessmentIcon fontSize="small" />
                    </IconButton>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {filteredPatients.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary">
            Nenhum paciente encontrado
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Ajuste os filtros ou adicione um novo paciente
          </Typography>
        </Box>
      )}

      {/* Patient Details Dialog */}
      <Dialog 
        open={openDialog} 
        onClose={() => setOpenDialog(false)} 
        maxWidth="lg" 
        fullWidth
      >
        {selectedPatient && (
          <>
            <DialogTitle>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Stack direction="row" spacing={2} alignItems="center">
                  <Avatar sx={{ width: 56, height: 56 }}>
                    {selectedPatient.name.charAt(0)}
                  </Avatar>
                  <Box>
                    <Typography variant="h6">{selectedPatient.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {selectedPatient.age} anos • {selectedPatient.email}
                    </Typography>
                  </Box>
                </Stack>
                <Chip 
                  label={selectedPatient.status} 
                  color={getStatusColor(selectedPatient.status) as any}
                />
              </Stack>
            </DialogTitle>
            
            <DialogContent>
              <Tabs value={dialogTab} onChange={(e, v) => setDialogTab(v)} sx={{ mb: 3 }}>
                <Tab label="Informações Gerais" />
                <Tab label="Histórico Médico" />
                <Tab label="Scans e Análises" />
                <Tab label="Projetos" />
              </Tabs>

              {/* General Information Tab */}
              {dialogTab === 0 && (
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Card>
                      <CardContent>
                        <Typography variant="h6" gutterBottom>Dados Pessoais</Typography>
                        <Stack spacing={2}>
                          <Typography><strong>Nome:</strong> {selectedPatient.name}</Typography>
                          <Typography><strong>Data de Nascimento:</strong> {new Date(selectedPatient.dateOfBirth).toLocaleDateString()}</Typography>
                          <Typography><strong>Gênero:</strong> {selectedPatient.gender === 'male' ? 'Masculino' : selectedPatient.gender === 'female' ? 'Feminino' : 'Outro'}</Typography>
                          <Typography><strong>Telefone:</strong> {selectedPatient.phone}</Typography>
                          <Typography><strong>Email:</strong> {selectedPatient.email}</Typography>
                          <Typography><strong>Endereço:</strong> {selectedPatient.address}</Typography>
                          {selectedPatient.insurance && (
                            <Typography><strong>Convênio:</strong> {selectedPatient.insurance}</Typography>
                          )}
                          {selectedPatient.referringDoctor && (
                            <Typography><strong>Médico Responsável:</strong> {selectedPatient.referringDoctor}</Typography>
                          )}
                        </Stack>
                      </CardContent>
                    </Card>
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <Card>
                      <CardContent>
                        <Typography variant="h6" gutterBottom>Informações Físicas</Typography>
                        <Stack spacing={2}>
                          <Typography><strong>Altura:</strong> {selectedPatient.medicalInfo.height} cm</Typography>
                          <Typography><strong>Peso:</strong> {selectedPatient.medicalInfo.weight} kg</Typography>
                          <Typography><strong>IMC:</strong> {(selectedPatient.medicalInfo.weight / Math.pow(selectedPatient.medicalInfo.height/100, 2)).toFixed(1)}</Typography>
                          <Typography>
                            <strong>Tamanho do Pé:</strong> {selectedPatient.medicalInfo.footSize.left}/{selectedPatient.medicalInfo.footSize.right} {selectedPatient.medicalInfo.footSize.unit}
                          </Typography>
                        </Stack>
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>
              )}

              {/* Medical History Tab */}
              {dialogTab === 1 && (
                <Grid container spacing={3}>
                  <Grid item xs={12} md={4}>
                    <Card>
                      <CardContent>
                        <Typography variant="h6" gutterBottom color="error">Condições Médicas</Typography>
                        <Stack spacing={1}>
                          {selectedPatient.medicalInfo.conditions.map((condition, index) => (
                            <Chip key={index} label={condition} color="error" variant="outlined" />
                          ))}
                        </Stack>
                      </CardContent>
                    </Card>
                  </Grid>

                  <Grid item xs={12} md={4}>
                    <Card>
                      <CardContent>
                        <Typography variant="h6" gutterBottom color="warning.main">Alergias</Typography>
                        <Stack spacing={1}>
                          {selectedPatient.medicalInfo.allergies.map((allergy, index) => (
                            <Chip key={index} label={allergy} color="warning" variant="outlined" />
                          ))}
                        </Stack>
                      </CardContent>
                    </Card>
                  </Grid>

                  <Grid item xs={12} md={4}>
                    <Card>
                      <CardContent>
                        <Typography variant="h6" gutterBottom color="info.main">Medicamentos</Typography>
                        <Stack spacing={1}>
                          {selectedPatient.medicalInfo.medications.map((medication, index) => (
                            <Chip key={index} label={medication} color="info" variant="outlined" />
                          ))}
                        </Stack>
                      </CardContent>
                    </Card>
                  </Grid>

                  <Grid item xs={12}>
                    <Card>
                      <CardContent>
                        <Typography variant="h6" gutterBottom>Observações Médicas</Typography>
                        <Typography variant="body1">{selectedPatient.medicalInfo.notes}</Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>
              )}

              {/* Scans Tab */}
              {dialogTab === 2 && (
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>Histórico de Scans e Análises</Typography>
                    <List>
                      {selectedPatient.scanHistory.map((scan) => (
                        <React.Fragment key={scan.id}>
                          <ListItem>
                            <ListItemAvatar>
                              <Avatar sx={{ bgcolor: getScanStatusColor(scan.status) + '.light' }}>
                                <AssessmentIcon />
                              </Avatar>
                            </ListItemAvatar>
                            <ListItemText
                              primary={scan.type.replace('_', ' ').toUpperCase()}
                              secondary={
                                <>
                                  <Typography variant="caption" display="block">
                                    Data: {new Date(scan.date).toLocaleDateString()}
                                  </Typography>
                                  <Typography variant="caption" display="block">
                                    Arquivo: {scan.fileName}
                                  </Typography>
                                  <Chip 
                                    label={scan.status} 
                                    size="small" 
                                    color={getScanStatusColor(scan.status) as any}
                                    sx={{ mt: 1 }}
                                  />
                                </>
                              }
                            />
                            <Stack direction="row" spacing={1}>
                              <IconButton size="small">
                                <ViewIcon />
                              </IconButton>
                              <IconButton size="small">
                                <DownloadIcon />
                              </IconButton>
                            </Stack>
                          </ListItem>
                          <Divider />
                        </React.Fragment>
                      ))}
                    </List>
                  </CardContent>
                </Card>
              )}

              {/* Projects Tab */}
              {dialogTab === 3 && (
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>Histórico de Projetos</Typography>
                    <List>
                      {selectedPatient.projectHistory.map((project) => (
                        <React.Fragment key={project.id}>
                          <ListItem>
                            <ListItemAvatar>
                              <Avatar sx={{ bgcolor: getProjectStatusColor(project.status) + '.light' }}>
                                <FolderIcon />
                              </Avatar>
                            </ListItemAvatar>
                            <ListItemText
                              primary={project.name}
                              secondary={
                                <>
                                  <Typography variant="caption" display="block">
                                    Tipo: {project.type.replace('_', ' ')}
                                  </Typography>
                                  <Typography variant="caption" display="block">
                                    Criado: {new Date(project.createdDate).toLocaleDateString()}
                                  </Typography>
                                  {project.completedDate && (
                                    <Typography variant="caption" display="block">
                                      Concluído: {new Date(project.completedDate).toLocaleDateString()}
                                    </Typography>
                                  )}
                                  <Chip 
                                    label={project.status} 
                                    size="small" 
                                    color={getProjectStatusColor(project.status) as any}
                                    sx={{ mt: 1 }}
                                  />
                                </>
                              }
                            />
                            <Stack direction="row" spacing={1}>
                              <IconButton size="small">
                                <ViewIcon />
                              </IconButton>
                              <IconButton size="small">
                                <EditIcon />
                              </IconButton>
                              <IconButton size="small">
                                <PrintIcon />
                              </IconButton>
                            </Stack>
                          </ListItem>
                          <Divider />
                        </React.Fragment>
                      ))}
                    </List>
                  </CardContent>
                </Card>
              )}
            </DialogContent>

            <DialogActions>
              <Button onClick={() => setOpenDialog(false)}>Fechar</Button>
              <Button variant="contained" startIcon={<EditIcon />}>
                Editar Paciente
              </Button>
              <Button variant="contained" startIcon={<AddIcon />}>
                Novo Projeto
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
};

export default AdvancedPatientManagement;