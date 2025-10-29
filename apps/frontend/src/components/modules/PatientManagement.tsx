import React, { useState } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Button, TextField,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Avatar, Chip, IconButton, Stack, Dialog, DialogTitle,
  DialogContent, DialogActions, FormControl, InputLabel, Select,
  MenuItem, InputAdornment, Tabs, Tab
} from '@mui/material';
import {
  Add as AddIcon, Search as SearchIcon, Edit as EditIcon,
  Delete as DeleteIcon, Person as PersonIcon, Phone as PhoneIcon,
  Email as EmailIcon, CalendarMonth as CalendarIcon,
  MedicalServices as MedicalIcon, Assessment as AssessmentIcon,
  History as HistoryIcon, Folder as FolderIcon
} from '@mui/icons-material';

interface PatientManagementProps {
  services: any;
  onPatientSelect: (patient: any) => void;
}

const PatientManagement: React.FC<PatientManagementProps> = ({ services, onPatientSelect }) => {
  const [patients, setPatients] = useState([
    { id: '1', name: 'João Silva', age: 45, phone: '(11) 98765-4321', email: 'joao@email.com', lastVisit: '2024-01-05', projects: 3, status: 'active' },
    { id: '2', name: 'Maria Santos', age: 62, phone: '(11) 91234-5678', email: 'maria@email.com', lastVisit: '2024-01-08', projects: 2, status: 'active' },
    { id: '3', name: 'Carlos Oliveira', age: 38, phone: '(11) 95555-1234', email: 'carlos@email.com', lastVisit: '2023-12-20', projects: 1, status: 'inactive' }
  ]);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [tabValue, setTabValue] = useState(0);
  const [formData, setFormData] = useState({
    name: '', dateOfBirth: '', gender: '', phone: '', email: '',
    address: '', height: '', weight: '', footSize: '', conditions: ''
  });

  const handleAddPatient = () => {
    setSelectedPatient(null);
    setFormData({
      name: '', dateOfBirth: '', gender: '', phone: '', email: '',
      address: '', height: '', weight: '', footSize: '', conditions: ''
    });
    setOpenDialog(true);
  };

  const handleEditPatient = (patient: any) => {
    setSelectedPatient(patient);
    setFormData({ ...patient });
    setOpenDialog(true);
  };

  const handleSavePatient = async () => {
    if (selectedPatient) {
      // Update existing patient
      console.log('Updating patient:', formData);
    } else {
      // Create new patient
      console.log('Creating patient:', formData);
    }
    setOpenDialog(false);
  };

  const filteredPatients = patients.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5" fontWeight="bold">
          Gerenciamento de Pacientes
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={handleAddPatient}>
          Novo Paciente
        </Button>
      </Stack>

      {/* Stats Cards */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Stack direction="row" alignItems="center" spacing={2}>
                <Avatar sx={{ bgcolor: 'primary.light' }}>
                  <PersonIcon />
                </Avatar>
                <Box>
                  <Typography variant="h4">{patients.length}</Typography>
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
                <Avatar sx={{ bgcolor: 'success.light' }}>
                  <MedicalIcon />
                </Avatar>
                <Box>
                  <Typography variant="h4">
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
                <Avatar sx={{ bgcolor: 'warning.light' }}>
                  <CalendarIcon />
                </Avatar>
                <Box>
                  <Typography variant="h4">7</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Consultas Hoje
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
                <Avatar sx={{ bgcolor: 'info.light' }}>
                  <FolderIcon />
                </Avatar>
                <Box>
                  <Typography variant="h4">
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

      {/* Search Bar */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <TextField
          fullWidth
          placeholder="Buscar paciente por nome ou email..."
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
      </Paper>

      {/* Patients Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Paciente</TableCell>
              <TableCell>Contato</TableCell>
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
                onClick={() => onPatientSelect(patient)}
              >
                <TableCell>
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Avatar>{patient.name.charAt(0)}</Avatar>
                    <Box>
                      <Typography variant="body2" fontWeight="medium">
                        {patient.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {patient.age} anos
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
                <TableCell>{patient.lastVisit}</TableCell>
                <TableCell>
                  <Chip label={`${patient.projects} projetos`} size="small" />
                </TableCell>
                <TableCell>
                  <Chip 
                    label={patient.status === 'active' ? 'Ativo' : 'Inativo'}
                    color={patient.status === 'active' ? 'success' : 'default'}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Stack direction="row" spacing={1}>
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

      {/* Add/Edit Patient Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {selectedPatient ? 'Editar Paciente' : 'Novo Paciente'}
        </DialogTitle>
        <DialogContent>
          <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} sx={{ mb: 3 }}>
            <Tab label="Dados Pessoais" />
            <Tab label="Informações Médicas" />
            <Tab label="Histórico" />
          </Tabs>

          {tabValue === 0 && (
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Nome Completo"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Data de Nascimento"
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Gênero</InputLabel>
                  <Select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  >
                    <MenuItem value="male">Masculino</MenuItem>
                    <MenuItem value="female">Feminino</MenuItem>
                    <MenuItem value="other">Outro</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Telefone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Endereço"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </Grid>
            </Grid>
          )}

          {tabValue === 1 && (
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Altura (cm)"
                  type="number"
                  value={formData.height}
                  onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Peso (kg)"
                  type="number"
                  value={formData.weight}
                  onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Tamanho do Calçado"
                  value={formData.footSize}
                  onChange={(e) => setFormData({ ...formData, footSize: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  label="Condições Médicas"
                  value={formData.conditions}
                  onChange={(e) => setFormData({ ...formData, conditions: e.target.value })}
                />
              </Grid>
            </Grid>
          )}

          {tabValue === 2 && (
            <Typography color="text.secondary">
              Histórico do paciente será exibido aqui
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancelar</Button>
          <Button variant="contained" onClick={handleSavePatient}>
            {selectedPatient ? 'Salvar' : 'Criar'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PatientManagement;