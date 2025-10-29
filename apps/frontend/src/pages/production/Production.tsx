import { useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Chip,
  LinearProgress,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  RadioGroup,
  FormControlLabel,
  Radio,
  FormLabel,
  Autocomplete,
  Snackbar,
  Alert,
} from '@mui/material';
import {
  Print,
  Architecture,
  CheckCircle,
  Schedule,
  Error,
  Add,
} from '@mui/icons-material';

interface ProductionOrder {
  id: string;
  patientName: string;
  productType: string;
  status: 'queued' | 'printing' | 'milling' | 'finishing' | 'completed' | 'failed';
  progress: number;
  estimatedTime: string;
  machine: string;
  priority?: 'low' | 'normal' | 'high' | 'urgent';
  material?: string;
  quantity?: number;
  notes?: string;
}

interface NewOrderForm {
  patientName: string;
  productType: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  material: string;
  quantity: number;
  machine: string;
  notes: string;
}

// Mock data for patients
const mockPatients = [
  { id: '1', name: 'João Silva' },
  { id: '2', name: 'Maria Santos' },
  { id: '3', name: 'Pedro Oliveira' },
  { id: '4', name: 'Ana Costa' },
  { id: '5', name: 'Carlos Ferreira' },
];

// Mock data for machines
const mockMachines = [
  { id: 'printer-a1', name: 'Impressora 3D - A1', type: 'printer', available: true },
  { id: 'printer-a2', name: 'Impressora 3D - A2', type: 'printer', available: true },
  { id: 'cnc-b1', name: 'Fresadora CNC - B1', type: 'cnc', available: false },
  { id: 'cnc-b2', name: 'Fresadora CNC - B2', type: 'cnc', available: true },
];

const productTypes = [
  { value: 'Palmilha Personalizada', label: 'Palmilha Personalizada' },
  { value: 'Fôrma de Sapato', label: 'Fôrma de Sapato' },
  { value: 'Entressola', label: 'Entressola' },
  { value: 'Órtese Plantar', label: 'Órtese Plantar' },
  { value: 'Suporte de Arco', label: 'Suporte de Arco' },
];

const materials = [
  { value: 'PLA', label: 'PLA - Biodegradável' },
  { value: 'TPU', label: 'TPU - Flexível' },
  { value: 'PETG', label: 'PETG - Resistente' },
  { value: 'Nylon', label: 'Nylon - Alta Durabilidade' },
  { value: 'EVA', label: 'EVA - Conforto' },
  { value: 'Silicone', label: 'Silicone - Macio' },
];

const mockOrders: ProductionOrder[] = [
  {
    id: '1',
    patientName: 'João Silva',
    productType: 'Palmilha Personalizada',
    status: 'printing',
    progress: 65,
    estimatedTime: '1h 30min',
    machine: 'Impressora 3D - A1',
  },
  {
    id: '2',
    patientName: 'Maria Santos',
    productType: 'Fôrma de Sapato',
    status: 'milling',
    progress: 30,
    estimatedTime: '2h 45min',
    machine: 'Fresadora CNC - B2',
  },
  {
    id: '3',
    patientName: 'Pedro Oliveira',
    productType: 'Entressola',
    status: 'queued',
    progress: 0,
    estimatedTime: '45min',
    machine: 'Aguardando...',
  },
];

const getStatusColor = (status: string) => {
  switch (status) {
    case 'completed':
      return 'success';
    case 'printing':
    case 'milling':
      return 'primary';
    case 'queued':
      return 'warning';
    case 'failed':
      return 'error';
    default:
      return 'default';
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'completed':
      return <CheckCircle />;
    case 'printing':
      return <Print />;
    case 'milling':
      return <Architecture />;
    case 'queued':
      return <Schedule />;
    case 'failed':
      return <Error />;
    default:
      return null;
  }
};

const getStatusText = (status: string) => {
  switch (status) {
    case 'completed':
      return 'Concluído';
    case 'printing':
      return 'Imprimindo';
    case 'milling':
      return 'Fresando';
    case 'queued':
      return 'Na Fila';
    case 'failed':
      return 'Falhou';
    default:
      return status;
  }
};

const getPriorityLabel = (priority: string) => {
  switch (priority) {
    case 'low':
      return 'Baixa';
    case 'normal':
      return 'Normal';
    case 'high':
      return 'Alta';
    case 'urgent':
      return 'Urgente';
    default:
      return priority;
  }
};

export default function Production() {
  const [orders, setOrders] = useState<ProductionOrder[]>(mockOrders);
  const [openDialog, setOpenDialog] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [formData, setFormData] = useState<NewOrderForm>({
    patientName: '',
    productType: '',
    priority: 'normal',
    material: '',
    quantity: 1,
    machine: '',
    notes: '',
  });
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof NewOrderForm, string>>>({});

  const handleOpenDialog = () => {
    setOpenDialog(true);
    setFormData({
      patientName: '',
      productType: '',
      priority: 'normal',
      material: '',
      quantity: 1,
      machine: '',
      notes: '',
    });
    setFormErrors({});
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  const handleInputChange = (field: keyof NewOrderForm, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const errors: Partial<Record<keyof NewOrderForm, string>> = {};

    if (!formData.patientName) {
      errors.patientName = 'Paciente é obrigatório';
    }
    if (!formData.productType) {
      errors.productType = 'Tipo de produto é obrigatório';
    }
    if (!formData.material) {
      errors.material = 'Material é obrigatório';
    }
    if (!formData.machine) {
      errors.machine = 'Máquina é obrigatória';
    }
    if (formData.quantity < 1) {
      errors.quantity = 'Quantidade deve ser maior que 0';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = () => {
    if (!validateForm()) {
      return;
    }

    // Create new order
    const newOrder: ProductionOrder = {
      id: String(orders.length + 1),
      patientName: formData.patientName,
      productType: formData.productType,
      status: 'queued',
      progress: 0,
      estimatedTime: 'Calculando...',
      machine: formData.machine,
      priority: formData.priority,
      material: formData.material,
      quantity: formData.quantity,
      notes: formData.notes,
    };

    setOrders(prev => [...prev, newOrder]);
    setShowSuccess(true);
    handleCloseDialog();
  };

  return (
    <Box>
      <Box display='flex' justifyContent='space-between' alignItems='center' mb={3}>
        <Typography variant='h4'>
          Produção
        </Typography>
        <Button
          variant='contained'
          startIcon={<Add />}
          onClick={handleOpenDialog}
        >
          Nova Ordem de Produção
        </Button>
      </Box>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color='textSecondary' gutterBottom>
                Na Fila
              </Typography>
              <Typography variant='h4' component='div' color='warning.main'>
                {orders.filter(o => o.status === 'queued').length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color='textSecondary' gutterBottom>
                Em Produção
              </Typography>
              <Typography variant='h4' component='div' color='primary'>
                {orders.filter(o => ['printing', 'milling', 'finishing'].includes(o.status)).length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color='textSecondary' gutterBottom>
                Concluídos Hoje
              </Typography>
              <Typography variant='h4' component='div' color='success.main'>
                {orders.filter(o => o.status === 'completed').length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color='textSecondary' gutterBottom>
                Taxa de Sucesso
              </Typography>
              <Typography variant='h4' component='div' color='success.main'>
                96%
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card>
        <CardContent>
          <Typography variant='h6' gutterBottom>
            Ordens de Produção Ativas
          </Typography>
          <List>
            {orders.map((order) => (
              <ListItem key={order.id} divider>
                <ListItemIcon>
                  <Avatar sx={{ bgcolor: getStatusColor(order.status) + '.light' }}>
                    {getStatusIcon(order.status)}
                  </Avatar>
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Box display='flex' alignItems='center' gap={1} mb={1}>
                      <Typography variant='subtitle1'>
                        {order.patientName} - {order.productType}
                      </Typography>
                      <Chip
                        label={getStatusText(order.status)}
                        color={getStatusColor(order.status) as any}
                        size='small'
                      />
                      {order.priority && order.priority !== 'normal' && (
                        <Chip
                          label={getPriorityLabel(order.priority)}
                          color={order.priority === 'urgent' ? 'error' : 'warning'}
                          size='small'
                          variant='outlined'
                        />
                      )}
                    </Box>
                  }
                  secondary={
                    <Box>
                      <Typography variant='body2' color='textSecondary' gutterBottom>
                        Máquina: {order.machine} | Tempo estimado: {order.estimatedTime}
                        {order.material && ` | Material: ${order.material}`}
                        {order.quantity && order.quantity > 1 && ` | Qtd: ${order.quantity}`}
                      </Typography>
                      {order.progress > 0 && (
                        <Box display='flex' alignItems='center' gap={1}>
                          <LinearProgress
                            variant='determinate'
                            value={order.progress}
                            sx={{ flexGrow: 1, height: 8, borderRadius: 4 }}
                          />
                          <Typography variant='body2' color='textSecondary'>
                            {order.progress}%
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  }
                />
              </ListItem>
            ))}
          </List>
        </CardContent>
      </Card>

      {/* New Production Order Dialog */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth='md'
        fullWidth
      >
        <DialogTitle>Nova Ordem de Produção</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Grid container spacing={3}>
              {/* Patient Selection */}
              <Grid item xs={12}>
                <Autocomplete
                  options={mockPatients}
                  getOptionLabel={(option) => option.name}
                  value={mockPatients.find(p => p.name === formData.patientName) || null}
                  onChange={(_, newValue) => {
                    handleInputChange('patientName', newValue?.name || '');
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label='Paciente'
                      required
                      error={!!formErrors.patientName}
                      helperText={formErrors.patientName}
                    />
                  )}
                />
              </Grid>

              {/* Product Type */}
              <Grid item xs={12} md={6}>
                <TextField
                  select
                  fullWidth
                  label='Tipo de Produto'
                  value={formData.productType}
                  onChange={(e) => handleInputChange('productType', e.target.value)}
                  required
                  error={!!formErrors.productType}
                  helperText={formErrors.productType}
                >
                  {productTypes.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              {/* Material */}
              <Grid item xs={12} md={6}>
                <TextField
                  select
                  fullWidth
                  label='Material'
                  value={formData.material}
                  onChange={(e) => handleInputChange('material', e.target.value)}
                  required
                  error={!!formErrors.material}
                  helperText={formErrors.material}
                >
                  {materials.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              {/* Machine Selection */}
              <Grid item xs={12} md={6}>
                <TextField
                  select
                  fullWidth
                  label='Máquina'
                  value={formData.machine}
                  onChange={(e) => handleInputChange('machine', e.target.value)}
                  required
                  error={!!formErrors.machine}
                  helperText={formErrors.machine}
                >
                  {mockMachines.map((machine) => (
                    <MenuItem
                      key={machine.id}
                      value={machine.name}
                      disabled={!machine.available}
                    >
                      {machine.name} {!machine.available && '(Indisponível)'}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              {/* Quantity */}
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  type='number'
                  label='Quantidade'
                  value={formData.quantity}
                  onChange={(e) => handleInputChange('quantity', parseInt(e.target.value) || 1)}
                  required
                  error={!!formErrors.quantity}
                  helperText={formErrors.quantity}
                  inputProps={{ min: 1 }}
                />
              </Grid>

              {/* Priority */}
              <Grid item xs={12}>
                <FormControl component='fieldset'>
                  <FormLabel component='legend'>Prioridade</FormLabel>
                  <RadioGroup
                    row
                    value={formData.priority}
                    onChange={(e) => handleInputChange('priority', e.target.value as any)}
                  >
                    <FormControlLabel value='low' control={<Radio />} label='Baixa' />
                    <FormControlLabel value='normal' control={<Radio />} label='Normal' />
                    <FormControlLabel value='high' control={<Radio />} label='Alta' />
                    <FormControlLabel value='urgent' control={<Radio />} label='Urgente' />
                  </RadioGroup>
                </FormControl>
              </Grid>

              {/* Notes */}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label='Observações'
                  value={formData.notes}
                  onChange={(e) => handleInputChange('notes', e.target.value)}
                  placeholder='Adicione observações especiais sobre esta ordem de produção...'
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            variant='contained'
            startIcon={<Add />}
          >
            Criar Ordem
          </Button>
        </DialogActions>
      </Dialog>

      {/* Success Notification */}
      <Snackbar
        open={showSuccess}
        autoHideDuration={4000}
        onClose={() => setShowSuccess(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setShowSuccess(false)}
          severity='success'
          variant='filled'
        >
          Ordem de produção criada com sucesso!
        </Alert>
      </Snackbar>
    </Box>
  );
}
