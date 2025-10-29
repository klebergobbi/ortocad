import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  IconButton,
  LinearProgress,
  Chip,
  Avatar,
  AvatarGroup,
  Stack,
  Paper,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
  Tooltip,
  Badge,
  Menu,
  MenuItem
} from '@mui/material';
import {
  Add as AddIcon,
  MoreVert as MoreIcon,
  Person as PersonIcon,
  Schedule as ScheduleIcon,
  Engineering as EngineeringIcon,
  CheckCircle as CheckIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Folder as FolderIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Share as ShareIcon,
  Print as PrintIcon,
  Assessment as ReportIcon
} from '@mui/icons-material';

interface ProjectDashboardProps {
  services: any;
  onProjectSelect: (project: any) => void;
  onPatientSelect: (patient: any) => void;
}

const ProjectDashboard: React.FC<ProjectDashboardProps> = ({
  services,
  onProjectSelect,
  onPatientSelect
}) => {
  const [projects, setProjects] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalProjects: 0,
    activeProjects: 0,
    completedToday: 0,
    pendingReview: 0,
    productionQueue: 0,
    averageTime: 0
  });
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedProject, setSelectedProject] = useState<any>(null);

  useEffect(() => {
    // Load dashboard data
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    // Mock data - replace with actual service calls
    setProjects([
      {
        id: '1',
        name: 'Palmilha João Silva',
        patient: { id: 'p1', name: 'João Silva', avatar: 'JS' },
        status: 'in_progress',
        progress: 65,
        priority: 'high',
        dueDate: new Date('2024-01-15'),
        assignedTo: ['Dr. Maria', 'Téc. Carlos'],
        type: 'insole',
        lastModified: new Date()
      },
      {
        id: '2',
        name: 'Chinelo Terapêutico Ana Costa',
        patient: { id: 'p2', name: 'Ana Costa', avatar: 'AC' },
        status: 'review',
        progress: 90,
        priority: 'medium',
        dueDate: new Date('2024-01-10'),
        assignedTo: ['Dr. Pedro'],
        type: 'therapeutic_slipper',
        lastModified: new Date()
      },
      {
        id: '3',
        name: 'Forma Roberto Alves',
        patient: { id: 'p3', name: 'Roberto Alves', avatar: 'RA' },
        status: 'production',
        progress: 45,
        priority: 'low',
        dueDate: new Date('2024-01-20'),
        assignedTo: ['Téc. Julia'],
        type: 'shoe_last',
        lastModified: new Date()
      }
    ]);

    setStats({
      totalProjects: 45,
      activeProjects: 12,
      completedToday: 3,
      pendingReview: 5,
      productionQueue: 8,
      averageTime: 2.5
    });
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, project: any) => {
    setAnchorEl(event.currentTarget);
    setSelectedProject(project);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedProject(null);
  };

  const handleProjectAction = (action: string) => {
    if (selectedProject) {
      switch (action) {
        case 'open':
          onProjectSelect(selectedProject);
          break;
        case 'edit':
          console.log('Edit project:', selectedProject);
          break;
        case 'delete':
          console.log('Delete project:', selectedProject);
          break;
        case 'share':
          console.log('Share project:', selectedProject);
          break;
        case 'print':
          console.log('Print project:', selectedProject);
          break;
      }
    }
    handleMenuClose();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'success';
      case 'in_progress': return 'info';
      case 'review': return 'warning';
      case 'production': return 'primary';
      default: return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckIcon />;
      case 'in_progress': return <EngineeringIcon />;
      case 'review': return <WarningIcon />;
      case 'production': return <PrintIcon />;
      default: return <FolderIcon />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'error';
      case 'medium': return 'warning';
      case 'low': return 'info';
      default: return 'default';
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header Stats */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={2}>
          <Card>
            <CardContent>
              <Stack spacing={1}>
                <Typography color="text.secondary" variant="body2">
                  Total de Projetos
                </Typography>
                <Typography variant="h4" fontWeight="bold">
                  {stats.totalProjects}
                </Typography>
                <Stack direction="row" alignItems="center" spacing={0.5}>
                  <TrendingUpIcon color="success" fontSize="small" />
                  <Typography variant="caption" color="success.main">
                    +12% este mês
                  </Typography>
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={2}>
          <Card>
            <CardContent>
              <Stack spacing={1}>
                <Typography color="text.secondary" variant="body2">
                  Projetos Ativos
                </Typography>
                <Typography variant="h4" fontWeight="bold" color="primary">
                  {stats.activeProjects}
                </Typography>
                <LinearProgress 
                  variant="determinate" 
                  value={(stats.activeProjects / stats.totalProjects) * 100} 
                  sx={{ mt: 1 }}
                />
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={2}>
          <Card>
            <CardContent>
              <Stack spacing={1}>
                <Typography color="text.secondary" variant="body2">
                  Concluídos Hoje
                </Typography>
                <Typography variant="h4" fontWeight="bold" color="success.main">
                  {stats.completedToday}
                </Typography>
                <Chip 
                  label="Meta: 5" 
                  size="small" 
                  color={stats.completedToday >= 5 ? "success" : "warning"}
                />
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={2}>
          <Card>
            <CardContent>
              <Stack spacing={1}>
                <Typography color="text.secondary" variant="body2">
                  Aguardando Revisão
                </Typography>
                <Typography variant="h4" fontWeight="bold" color="warning.main">
                  {stats.pendingReview}
                </Typography>
                <Button size="small" startIcon={<WarningIcon />}>
                  Revisar
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={2}>
          <Card>
            <CardContent>
              <Stack spacing={1}>
                <Typography color="text.secondary" variant="body2">
                  Fila de Produção
                </Typography>
                <Typography variant="h4" fontWeight="bold" color="info.main">
                  {stats.productionQueue}
                </Typography>
                <Chip 
                  icon={<PrintIcon />}
                  label="Produzindo" 
                  size="small" 
                  color="info"
                />
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={2}>
          <Card>
            <CardContent>
              <Stack spacing={1}>
                <Typography color="text.secondary" variant="body2">
                  Tempo Médio
                </Typography>
                <Typography variant="h4" fontWeight="bold">
                  {stats.averageTime}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  dias por projeto
                </Typography>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Main Content */}
      <Grid container spacing={3}>
        {/* Projects List */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 2 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6">Projetos Recentes</Typography>
              <Button startIcon={<AddIcon />} variant="contained">
                Novo Projeto
              </Button>
            </Stack>

            <Grid container spacing={2}>
              {projects.map((project) => (
                <Grid item xs={12} md={6} key={project.id}>
                  <Card variant="outlined">
                    <CardContent>
                      <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                        <Box flex={1}>
                          <Stack direction="row" spacing={1} alignItems="center" mb={1}>
                            <Badge 
                              badgeContent={getStatusIcon(project.status)} 
                              color={getStatusColor(project.status)}
                            >
                              <Avatar sx={{ bgcolor: 'primary.light' }}>
                                {project.patient.avatar}
                              </Avatar>
                            </Badge>
                            <Box>
                              <Typography variant="subtitle1" fontWeight="medium">
                                {project.name}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {project.patient.name}
                              </Typography>
                            </Box>
                          </Stack>

                          <Stack direction="row" spacing={1} mb={2}>
                            <Chip 
                              label={project.status.replace('_', ' ')} 
                              size="small" 
                              color={getStatusColor(project.status)}
                            />
                            <Chip 
                              label={project.priority} 
                              size="small" 
                              color={getPriorityColor(project.priority)}
                              variant="outlined"
                            />
                            <Chip 
                              label={project.type.replace('_', ' ')} 
                              size="small"
                            />
                          </Stack>

                          <Box mb={1}>
                            <Stack direction="row" justifyContent="space-between" mb={0.5}>
                              <Typography variant="caption">Progresso</Typography>
                              <Typography variant="caption">{project.progress}%</Typography>
                            </Stack>
                            <LinearProgress 
                              variant="determinate" 
                              value={project.progress}
                              color={getStatusColor(project.status)}
                            />
                          </Box>

                          <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Stack direction="row" spacing={1} alignItems="center">
                              <ScheduleIcon fontSize="small" color="action" />
                              <Typography variant="caption">
                                {project.dueDate.toLocaleDateString()}
                              </Typography>
                            </Stack>
                            <AvatarGroup max={3} sx={{ '& .MuiAvatar-root': { width: 24, height: 24, fontSize: '0.75rem' } }}>
                              {project.assignedTo.map((person: string, idx: number) => (
                                <Avatar key={idx} sx={{ bgcolor: 'secondary.main' }}>
                                  {person.charAt(0)}
                                </Avatar>
                              ))}
                            </AvatarGroup>
                          </Stack>
                        </Box>

                        <IconButton 
                          size="small"
                          onClick={(e) => handleMenuOpen(e, project)}
                        >
                          <MoreIcon />
                        </IconButton>
                      </Stack>
                    </CardContent>
                    <CardActions>
                      <Button 
                        size="small" 
                        onClick={() => onProjectSelect(project)}
                      >
                        Abrir
                      </Button>
                      <Button size="small">Detalhes</Button>
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Paper>
        </Grid>

        {/* Activity Feed */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Atividades Recentes
            </Typography>
            <List>
              <ListItem alignItems="flex-start">
                <ListItemAvatar>
                  <Avatar sx={{ bgcolor: 'success.light' }}>
                    <CheckIcon />
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary="Projeto concluído"
                  secondary={
                    <>
                      <Typography component="span" variant="body2" color="text.primary">
                        Palmilha Maria Santos
                      </Typography>
                      {" — Enviado para produção há 5 minutos"}
                    </>
                  }
                />
              </ListItem>

              <ListItem alignItems="flex-start">
                <ListItemAvatar>
                  <Avatar sx={{ bgcolor: 'warning.light' }}>
                    <WarningIcon />
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary="Revisão necessária"
                  secondary={
                    <>
                      <Typography component="span" variant="body2" color="text.primary">
                        Chinelo José Lima
                      </Typography>
                      {" — Ajuste de medidas solicitado há 20 minutos"}
                    </>
                  }
                />
              </ListItem>

              <ListItem alignItems="flex-start">
                <ListItemAvatar>
                  <Avatar sx={{ bgcolor: 'info.light' }}>
                    <PersonIcon />
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary="Novo paciente"
                  secondary={
                    <>
                      <Typography component="span" variant="body2" color="text.primary">
                        Carlos Mendes
                      </Typography>
                      {" — Cadastrado há 1 hora"}
                    </>
                  }
                />
              </ListItem>

              <ListItem alignItems="flex-start">
                <ListItemAvatar>
                  <Avatar sx={{ bgcolor: 'primary.light' }}>
                    <PrintIcon />
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary="Produção iniciada"
                  secondary={
                    <>
                      <Typography component="span" variant="body2" color="text.primary">
                        Forma Ana Paula
                      </Typography>
                      {" — CNC #2 há 2 horas"}
                    </>
                  }
                />
              </ListItem>
            </List>

            <Button fullWidth sx={{ mt: 2 }}>
              Ver Todas as Atividades
            </Button>
          </Paper>

          {/* Quick Actions */}
          <Paper sx={{ p: 2, mt: 2 }}>
            <Typography variant="h6" gutterBottom>
              Ações Rápidas
            </Typography>
            <Stack spacing={1}>
              <Button 
                fullWidth 
                variant="outlined" 
                startIcon={<AddIcon />}
                onClick={() => console.log('New project')}
              >
                Novo Projeto
              </Button>
              <Button 
                fullWidth 
                variant="outlined" 
                startIcon={<PersonIcon />}
                onClick={() => console.log('New patient')}
              >
                Novo Paciente
              </Button>
              <Button 
                fullWidth 
                variant="outlined" 
                startIcon={<ReportIcon />}
                onClick={() => console.log('Generate report')}
              >
                Gerar Relatório
              </Button>
            </Stack>
          </Paper>
        </Grid>
      </Grid>

      {/* Project Actions Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => handleProjectAction('open')}>
          <ListItemIcon>
            <FolderIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Abrir Projeto</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => handleProjectAction('edit')}>
          <ListItemIcon>
            <EditIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Editar</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => handleProjectAction('share')}>
          <ListItemIcon>
            <ShareIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Compartilhar</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => handleProjectAction('print')}>
          <ListItemIcon>
            <PrintIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Imprimir</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => handleProjectAction('delete')} sx={{ color: 'error.main' }}>
          <ListItemIcon>
            <DeleteIcon fontSize="small" color="error" />
          </ListItemIcon>
          <ListItemText>Excluir</ListItemText>
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default ProjectDashboard;