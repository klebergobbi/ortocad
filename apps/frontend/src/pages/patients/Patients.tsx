import { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  InputAdornment,
  Card,
  CardContent,
  Grid,
  Avatar,
  Chip,
  IconButton,
  Menu,
  MenuItem,
} from '@mui/material';
import {
  Add,
  Search,
  MoreVert,
  Person,
  Edit,
  Delete,
  Visibility,
} from '@mui/icons-material';

interface Patient {
  id: string;
  name: string;
  email: string;
  phone: string;
  age: number;
  lastVisit: string;
  status: 'active' | 'inactive';
  ordersCount: number;
}

const mockPatients: Patient[] = [
  {
    id: '1',
    name: 'João Silva',
    email: 'joao@email.com',
    phone: '(11) 99999-9999',
    age: 45,
    lastVisit: '2024-01-15',
    status: 'active',
    ordersCount: 3,
  },
  {
    id: '2',
    name: 'Maria Santos',
    email: 'maria@email.com',
    phone: '(11) 88888-8888',
    age: 32,
    lastVisit: '2024-01-10',
    status: 'active',
    ordersCount: 1,
  },
  {
    id: '3',
    name: 'Pedro Oliveira',
    email: 'pedro@email.com',
    phone: '(11) 77777-7777',
    age: 58,
    lastVisit: '2023-12-20',
    status: 'inactive',
    ordersCount: 5,
  },
];

export default function Patients() {
  const [searchTerm, setSearchTerm] = useState('');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedPatient, setSelectedPatient] = useState<string | null>(null);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, patientId: string) => {
    setAnchorEl(event.currentTarget);
    setSelectedPatient(patientId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedPatient(null);
  };

  const filteredPatients = mockPatients.filter(patient =>
    patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Box>
      <Box display='flex' justifyContent='space-between' alignItems='center' mb={3}>
        <Typography variant='h4'>
          Pacientes
        </Typography>
        <Button
          variant='contained'
          startIcon={<Add />}
          onClick={() => console.log('Add patient')}
        >
          Novo Paciente
        </Button>
      </Box>

      <Box mb={3}>
        <TextField
          fullWidth
          placeholder='Buscar pacientes...'
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position='start'>
                <Search />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      <Grid container spacing={3}>
        {filteredPatients.map((patient) => (
          <Grid item xs={12} sm={6} md={4} key={patient.id}>
            <Card>
              <CardContent>
                <Box display='flex' alignItems='center' justifyContent='space-between' mb={2}>
                  <Box display='flex' alignItems='center' gap={2}>
                    <Avatar>
                      <Person />
                    </Avatar>
                    <Box>
                      <Typography variant='h6'>
                        {patient.name}
                      </Typography>
                      <Typography color='textSecondary' variant='body2'>
                        {patient.age} anos
                      </Typography>
                    </Box>
                  </Box>
                  <IconButton
                    onClick={(e) => handleMenuOpen(e, patient.id)}
                  >
                    <MoreVert />
                  </IconButton>
                </Box>

                <Box mb={2}>
                  <Typography variant='body2' color='textSecondary'>
                    Email: {patient.email}
                  </Typography>
                  <Typography variant='body2' color='textSecondary'>
                    Telefone: {patient.phone}
                  </Typography>
                  <Typography variant='body2' color='textSecondary'>
                    Última visita: {new Date(patient.lastVisit).toLocaleDateString('pt-BR')}
                  </Typography>
                </Box>

                <Box display='flex' justifyContent='space-between' alignItems='center'>
                  <Chip
                    label={patient.status === 'active' ? 'Ativo' : 'Inativo'}
                    color={patient.status === 'active' ? 'success' : 'default'}
                    size='small'
                  />
                  <Typography variant='body2' color='textSecondary'>
                    {patient.ordersCount} pedidos
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleMenuClose}>
          <Visibility fontSize='small' sx={{ mr: 1 }} />
          Visualizar
        </MenuItem>
        <MenuItem onClick={handleMenuClose}>
          <Edit fontSize='small' sx={{ mr: 1 }} />
          Editar
        </MenuItem>
        <MenuItem onClick={handleMenuClose}>
          <Delete fontSize='small' sx={{ mr: 1 }} />
          Excluir
        </MenuItem>
      </Menu>
    </Box>
  );
}