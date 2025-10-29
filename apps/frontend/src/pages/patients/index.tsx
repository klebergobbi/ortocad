import React, { useState } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Button,
  IconButton,
  TextField,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Avatar,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  ListItemSecondaryAction,
  Divider,
  Card,
  CardContent,
  Alert,
  Stack,
} from '@mui/material';
import {
  Timeline,
  TimelineItem,
  TimelineSeparator,
  TimelineDot,
  TimelineConnector,
  TimelineContent,
} from '@mui/lab';
import {
  Search,
  Add,
  Edit,
  Delete,
  Visibility,
  FileDownload,
  Person,
  Phone,
  Email,
  LocationOn,
  CalendarMonth,
  MedicalServices,
  Assignment,
  AttachFile,
  Print,
  Share,
  FilterList,
  MoreVert,
  LocalHospital,
  Science,
  Engineering,
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { ptBR } from 'date-fns/locale';

interface Patient {
  id: string;
  name: string;
  cpf: string;
  birthDate: string;
  age: number;
  gender: string;
  phone: string;
  email: string;
  address: string;
  status: 'active' | 'inactive' | 'pending';
  lastVisit: string;
  nextAppointment: string;
  treatments: number;
  diagnosis: string;
  photo?: string;
}

interface Treatment {
  id: string;
  date: string;
  type: string;
  description: string;
  professional: string;
  status: 'completed' | 'in-progress' | 'scheduled';
}

const Patients: React.FC = () => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [openNewPatient, setOpenNewPatient] = useState(false);
  const [selectedTab, setSelectedTab] = useState(0);

  // Dados mock de pacientes
  const patients: Patient[] = [
    {
      id: '1',
      name: 'João Silva Santos',
      cpf: '123.456.789-00',
      birthDate: '1985-03-15',
      age: 39,
      gender: 'Masculino',
      phone: '(11) 98765-4321',
      email: 'joao.silva@email.com',
      address: 'Rua das Flores, 123 - São Paulo, SP',
      status: 'active',
      lastVisit: '2024-01-10',
      nextAppointment: '2024-02-15',
      treatments: 5,
      diagnosis: 'Fascite Plantar',
    },
    {
      id: '2',
      name: 'Maria Oliveira Costa',
      cpf: '987.654.321-00',
      birthDate: '1992-07-22',
      age: 32,
      gender: 'Feminino',
      phone: '(11) 91234-5678',
      email: 'maria.oliveira@email.com',
      address: 'Av. Paulista, 456 - São Paulo, SP',
      status: 'active',
      lastVisit: '2024-01-08',
      nextAppointment: '2024-01-25',
      treatments: 3,
      diagnosis: 'Pé Diabético',
    },
    {
      id: '3',
      name: 'Pedro Henrique Lima',
      cpf: '456.789.123-00',
      birthDate: '1978-11-30',
      age: 45,
      gender: 'Masculino',
      phone: '(11) 95555-5555',
      email: 'pedro.lima@email.com',
      address: 'Rua Augusta, 789 - São Paulo, SP',
      status: 'pending',
      lastVisit: '2023-12-20',
      nextAppointment: '2024-01-20',
      treatments: 8,
      diagnosis: 'Esporão de Calcâneo',
    },
    {
      id: '4',
      name: 'Ana Paula Rodrigues',
      cpf: '789.123.456-00',
      birthDate: '1988-05-18',
      age: 36,
      gender: 'Feminino',
      phone: '(11) 97777-7777',
      email: 'ana.rodrigues@email.com',
      address: 'Alameda Santos, 321 - São Paulo, SP',
      status: 'active',
      lastVisit: '2024-01-12',
      nextAppointment: '2024-01-28',
      treatments: 2,
      diagnosis: 'Joanete',
    },
    {
      id: '5',
      name: 'Carlos Eduardo Souza',
      cpf: '321.654.987-00',
      birthDate: '1995-09-10',
      age: 29,
      gender: 'Masculino',
      phone: '(11) 96666-6666',
      email: 'carlos.souza@email.com',
      address: 'Rua Oscar Freire, 654 - São Paulo, SP',
      status: 'inactive',
      lastVisit: '2023-10-15',
      nextAppointment: '-',
      treatments: 4,
      diagnosis: 'Metatarsalgia',
    },
  ];

  const treatments: Treatment[] = [
    {
      id: '1',
      date: '2024-01-10',
      type: 'Avaliação Biomecânica',
      description: 'Análise completa da marcha e postura',
      professional: 'Dr. Carlos Silva',
      status: 'completed',
    },
    {
      id: '2',
      date: '2024-01-15',
      type: 'Confecção de Palmilha',
      description: 'Palmilha ortopédica personalizada',
      professional: 'Eng. Maria Santos',
      status: 'in-progress',
    },
    {
      id: '3',
      date: '2024-01-20',
      type: 'Revisão',
      description: 'Ajuste e revisão da palmilha',
      professional: 'Dr. Carlos Silva',
      status: 'scheduled',
    },
  ];

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleViewPatient = (patient: Patient) => {
    setSelectedPatient(patient);
    setOpenDialog(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'inactive':
        return 'error';
      case 'pending':
        return 'warning';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active':
        return 'Ativo';
      case 'inactive':
        return 'Inativo';
      case 'pending':
        return 'Pendente';
      default:
        return status;
    }
  };

  const filteredPatients = patients.filter(patient => {
    const matchesSearch = patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         patient.cpf.includes(searchTerm) ||
                         patient.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || patient.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
          Pacientes
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Gerencie informações e histórico de pacientes
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: 'primary.main', width: 48, height: 48 }}>
                  <Person />
                </Avatar>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 700 }}>
                    {patients.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total de Pacientes
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: 'success.main', width: 48, height: 48 }}>
                  <LocalHospital />
                </Avatar>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 700 }}>
                    {patients.filter(p => p.status === 'active').length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Pacientes Ativos
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: 'warning.main', width: 48, height: 48 }}>
                  <CalendarMonth />
                </Avatar>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 700 }}>
                    12
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Consultas Hoje
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: 'info.main', width: 48, height: 48 }}>
                  <Science />
                </Avatar>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 700 }}>
                    28
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Exames Pendentes
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters and Actions */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              size="small"
              placeholder="Buscar por nome, CPF ou email..."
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
              <InputLabel>Status</InputLabel>
              <Select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                label="Status"
              >
                <MenuItem value="all">Todos</MenuItem>
                <MenuItem value="active">Ativos</MenuItem>
                <MenuItem value="inactive">Inativos</MenuItem>
                <MenuItem value="pending">Pendentes</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
              <Button
                variant="outlined"
                startIcon={<FileDownload />}
              >
                Exportar
              </Button>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => setOpenNewPatient(true)}
              >
                Novo Paciente
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Patients Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Paciente</TableCell>
              <TableCell>CPF</TableCell>
              <TableCell>Idade</TableCell>
              <TableCell>Telefone</TableCell>
              <TableCell>Última Visita</TableCell>
              <TableCell>Próxima Consulta</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="center">Ações</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredPatients
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((patient) => (
                <TableRow key={patient.id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar>
                        {patient.name.split(' ').map(n => n[0]).join('')}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {patient.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {patient.email}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>{patient.cpf}</TableCell>
                  <TableCell>{patient.age} anos</TableCell>
                  <TableCell>{patient.phone}</TableCell>
                  <TableCell>{patient.lastVisit}</TableCell>
                  <TableCell>{patient.nextAppointment}</TableCell>
                  <TableCell>
                    <Chip
                      label={getStatusLabel(patient.status)}
                      color={getStatusColor(patient.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="center">
                    <IconButton size="small" onClick={() => handleViewPatient(patient)}>
                      <Visibility />
                    </IconButton>
                    <IconButton size="small">
                      <Edit />
                    </IconButton>
                    <IconButton size="small" color="error">
                      <Delete />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={filteredPatients.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          labelRowsPerPage="Linhas por página"
        />
      </TableContainer>

      {/* Patient Details Dialog */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="md"
        fullWidth
      >
        {selectedPatient && (
          <>
            <DialogTitle>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6">Detalhes do Paciente</Typography>
                <Box>
                  <IconButton>
                    <Print />
                  </IconButton>
                  <IconButton>
                    <Share />
                  </IconButton>
                  <IconButton>
                    <Edit />
                  </IconButton>
                </Box>
              </Box>
            </DialogTitle>
            <DialogContent>
              <Tabs value={selectedTab} onChange={(e, v) => setSelectedTab(v)} sx={{ mb: 2 }}>
                <Tab label="Informações" />
                <Tab label="Histórico" />
                <Tab label="Exames" />
                <Tab label="Documentos" />
              </Tabs>

              {selectedTab === 0 && (
                <Grid container spacing={3}>
                  <Grid item xs={12} md={4}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                      <Avatar sx={{ width: 120, height: 120, fontSize: 48 }}>
                        {selectedPatient.name.split(' ').map(n => n[0]).join('')}
                      </Avatar>
                      <Typography variant="h6">{selectedPatient.name}</Typography>
                      <Chip
                        label={getStatusLabel(selectedPatient.status)}
                        color={getStatusColor(selectedPatient.status)}
                      />
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={8}>
                    <Stack spacing={2}>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Person sx={{ color: 'text.secondary' }} />
                        <Box>
                          <Typography variant="caption" color="text.secondary">CPF</Typography>
                          <Typography variant="body2">{selectedPatient.cpf}</Typography>
                        </Box>
                      </Box>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <CalendarMonth sx={{ color: 'text.secondary' }} />
                        <Box>
                          <Typography variant="caption" color="text.secondary">Data de Nascimento</Typography>
                          <Typography variant="body2">{selectedPatient.birthDate} ({selectedPatient.age} anos)</Typography>
                        </Box>
                      </Box>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Phone sx={{ color: 'text.secondary' }} />
                        <Box>
                          <Typography variant="caption" color="text.secondary">Telefone</Typography>
                          <Typography variant="body2">{selectedPatient.phone}</Typography>
                        </Box>
                      </Box>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Email sx={{ color: 'text.secondary' }} />
                        <Box>
                          <Typography variant="caption" color="text.secondary">Email</Typography>
                          <Typography variant="body2">{selectedPatient.email}</Typography>
                        </Box>
                      </Box>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <LocationOn sx={{ color: 'text.secondary' }} />
                        <Box>
                          <Typography variant="caption" color="text.secondary">Endereço</Typography>
                          <Typography variant="body2">{selectedPatient.address}</Typography>
                        </Box>
                      </Box>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <MedicalServices sx={{ color: 'text.secondary' }} />
                        <Box>
                          <Typography variant="caption" color="text.secondary">Diagnóstico</Typography>
                          <Typography variant="body2">{selectedPatient.diagnosis}</Typography>
                        </Box>
                      </Box>
                    </Stack>
                  </Grid>
                  <Grid item xs={12}>
                    <Alert severity="info">
                      Próxima consulta agendada para {selectedPatient.nextAppointment}
                    </Alert>
                  </Grid>
                </Grid>
              )}

              {selectedTab === 1 && (
                <Timeline>
                  {treatments.map((treatment, index) => (
                    <TimelineItem key={treatment.id}>
                      <TimelineSeparator>
                        <TimelineDot
                          color={
                            treatment.status === 'completed' ? 'success' :
                            treatment.status === 'in-progress' ? 'primary' : 'grey'
                          }
                        />
                        {index < treatments.length - 1 && <TimelineConnector />}
                      </TimelineSeparator>
                      <TimelineContent>
                        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                          {treatment.type}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {treatment.description}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {treatment.date} - {treatment.professional}
                        </Typography>
                      </TimelineContent>
                    </TimelineItem>
                  ))}
                </Timeline>
              )}

              {selectedTab === 2 && (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Science sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary">
                    Nenhum exame disponível
                  </Typography>
                  <Button variant="contained" sx={{ mt: 2 }}>
                    Solicitar Exame
                  </Button>
                </Box>
              )}

              {selectedTab === 3 && (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <AttachFile sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary">
                    Nenhum documento disponível
                  </Typography>
                  <Button variant="contained" sx={{ mt: 2 }}>
                    Upload de Documento
                  </Button>
                </Box>
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setOpenDialog(false)}>Fechar</Button>
              <Button variant="contained">Agendar Consulta</Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* New Patient Dialog */}
      <Dialog
        open={openNewPatient}
        onClose={() => setOpenNewPatient(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Cadastrar Novo Paciente</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Nome Completo"
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="CPF"
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={ptBR}>
                <DatePicker
                  label="Data de Nascimento"
                  slotProps={{ textField: { fullWidth: true } }}
                />
              </LocalizationProvider>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Gênero</InputLabel>
                <Select label="Gênero">
                  <MenuItem value="masculino">Masculino</MenuItem>
                  <MenuItem value="feminino">Feminino</MenuItem>
                  <MenuItem value="outro">Outro</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Telefone"
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Email"
                type="email"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Endereço"
                multiline
                rows={2}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenNewPatient(false)}>Cancelar</Button>
          <Button variant="contained">Cadastrar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Patients;