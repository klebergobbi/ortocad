import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Paper,
  List,
  ListItem,
  ListItemText,
  Chip,
} from '@mui/material';
import {
  People,
  Brush,
  Factory,
  TrendingUp,
} from '@mui/icons-material';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
}

const StatCard = ({ title, value, icon, color }: StatCardProps) => (
  <Card>
    <CardContent>
      <Box display='flex' alignItems='center' justifyContent='space-between'>
        <Box>
          <Typography color='textSecondary' gutterBottom>
            {title}
          </Typography>
          <Typography variant='h4' component='div'>
            {value}
          </Typography>
        </Box>
        <Box
          sx={{
            backgroundColor: color,
            borderRadius: '50%',
            p: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {icon}
        </Box>
      </Box>
    </CardContent>
  </Card>
);

const recentActivities = [
  {
    id: 1,
    text: 'Nova palmilha criada para João Silva',
    time: '2 horas atrás',
    type: 'design',
  },
  {
    id: 2,
    text: 'Produção de fôrma finalizada',
    time: '4 horas atrás',
    type: 'production',
  },
  {
    id: 3,
    text: 'Novo paciente cadastrado: Maria Santos',
    time: '1 dia atrás',
    type: 'patient',
  },
  {
    id: 4,
    text: 'Design de entressola aprovado',
    time: '2 dias atrás',
    type: 'design',
  },
];

const getActivityChipColor = (type: string) => {
  switch (type) {
    case 'design':
      return 'primary';
    case 'production':
      return 'success';
    case 'patient':
      return 'info';
    default:
      return 'default';
  }
};

export default function Dashboard() {
  return (
    <Box>
      <Typography variant='h4' gutterBottom>
        Dashboard
      </Typography>
      
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title='Total de Pacientes'
            value={147}
            icon={<People sx={{ color: 'white' }} />}
            color='#1976d2'
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title='Designs Ativos'
            value={23}
            icon={<Brush sx={{ color: 'white' }} />}
            color='#388e3c'
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title='Em Produção'
            value={8}
            icon={<Factory sx={{ color: 'white' }} />}
            color='#f57c00'
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title='Concluídos Este Mês'
            value={64}
            icon={<TrendingUp sx={{ color: 'white' }} />}
            color='#7b1fa2'
          />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 2 }}>
            <Typography variant='h6' gutterBottom>
              Gráfico de Produção
            </Typography>
            <Box
              sx={{
                height: 300,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'grey.100',
                borderRadius: 1,
              }}
            >
              <Typography color='textSecondary'>
                Gráfico de produção será implementado aqui
              </Typography>
            </Box>
          </Paper>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2 }}>
            <Typography variant='h6' gutterBottom>
              Atividades Recentes
            </Typography>
            <List dense>
              {recentActivities.map((activity) => (
                <ListItem key={activity.id} sx={{ px: 0 }}>
                  <ListItemText
                    primary={activity.text}
                    secondary={
                      <Box display='flex' alignItems='center' gap={1} mt={0.5}>
                        <Typography variant='caption' color='textSecondary'>
                          {activity.time}
                        </Typography>
                        <Chip
                          label={activity.type}
                          size='small'
                          color={getActivityChipColor(activity.type) as any}
                          variant='outlined'
                        />
                      </Box>
                    }
                  />
                </ListItem>
              ))}
            </List>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}