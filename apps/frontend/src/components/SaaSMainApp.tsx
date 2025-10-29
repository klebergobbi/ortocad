import React, { useState, useEffect } from 'react';
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Divider,
  Badge,
  Tabs,
  Tab,
  Button,
  Stack,
  Chip,
  Tooltip,
} from '@mui/material';
import {
  ThreeDRotation as Icon3D,
  Person as PersonIcon,
  Notifications as NotificationsIcon,
  Settings as SettingsIcon,
  Logout as LogoutIcon,
  Dashboard as DashboardIcon,
  Build as BuildIcon,
  LocalHospital as MedicalIcon,
  Assessment as AnalyticsIcon,
  AutoAwesome as AIIcon,
  Timeline as WearIcon,
  Healing as TherapyIcon,
  DataArray as DataIcon,
  Save as SaveIcon,
  CloudUpload as UploadIcon,
  ViewInAr as Editor3DIcon,
  Memory as CAMIcon,
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../store';
import { logout } from '../store/authSlice';

// Import all modules
import Enhanced3DEditor from './modules/Enhanced3DEditor';
import PatientManagement from './modules/PatientManagement';
import CorrectionLibrary from './modules/CorrectionLibrary';
import ManufacturingModule from './modules/ManufacturingModule';
import QualityControl from './modules/QualityControl';
import AIAssistantPanel from './modules/AIAssistantPanel';
import WearAnalysisPanel from './modules/WearAnalysisPanel';
import TherapeuticSlipperDesigner from './modules/TherapeuticSlipperDesigner';
import DataExportImport from './modules/DataExportImport';
import CAMSystem from './modules/CAMSystem';
import Real3DImporter from './modules/Real3DImporter';
import ShoeTemplateSystem from './modules/ShoeTemplateSystem';
import RealInsoleViewer from './modules/RealInsoleViewer';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`saas-tabpanel-${index}`}
      aria-labelledby={`saas-tab-${index}`}
      {...other}
      style={{ height: '100%', overflow: 'auto' }}
    >
      {value === index && <Box sx={{ height: '100%', p: 2 }}>{children}</Box>}
    </div>
  );
}

interface SaaSMainAppProps {
  onLogout: () => void;
}

const SaaSMainApp: React.FC<SaaSMainAppProps> = ({ onLogout }) => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  
  const [currentTab, setCurrentTab] = useState(0);
  const [userMenuAnchor, setUserMenuAnchor] = useState<null | HTMLElement>(null);
  const [notifications, setNotifications] = useState(3);
  const [currentProject, setCurrentProject] = useState<any>(null);
  const [currentPatient, setCurrentPatient] = useState<any>(null);

  // Mock services - in production these would be real service instances
  const [services] = useState(() => ({
    dataManager: {
      savePatient: async (patient: any) => 'mock-id',
      getPatient: async (id: string) => null,
    },
    qualityAssurance: {
      validateDesign: async (design: any) => ({ isValid: true, errors: [], warnings: [] }),
    },
    systemValidator: {
      validatePatient: async (patient: any) => ({ isValid: true, errors: [] }),
    },
    aiAssistant: {
      optimizeDesign: async (design: any) => design,
    },
    wearAnalysis: {
      analyzeWearPattern: async (scan: any, design: any) => ({ wearScore: 85 }),
    },
    slipperGenerator: {
      generateDiabeticSlipper: async (patient: any, footScan: any) => ({}),
    }
  }));

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
  };

  const handleUserMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setUserMenuAnchor(event.currentTarget);
  };

  const handleUserMenuClose = () => {
    setUserMenuAnchor(null);
  };

  const handleLogout = () => {
    dispatch(logout());
    handleUserMenuClose();
    onLogout();
  };

  const moduleConfig = [
    {
      label: 'Palmilha Real 3D',
      icon: <Editor3DIcon />,
      component: <RealInsoleViewer services={services} currentProject={currentProject} currentPatient={currentPatient} />,
      description: 'Modelo baseado em imagem real'
    },
    {
      label: 'Editor 3D',
      icon: <Editor3DIcon />,
      component: <Enhanced3DEditor services={services} currentProject={currentProject} currentPatient={currentPatient} />,
      description: 'Modelagem 3D avançada'
    },
    {
      label: 'Sistema CAM',
      icon: <CAMIcon />,
      component: <CAMSystem />,
      description: 'Geração de G-Code CNC'
    },
    {
      label: 'Importador 3D',
      icon: <UploadIcon />,
      component: <Real3DImporter onImport={(geometry) => console.log('Importado:', geometry)} />,
      description: 'STL, PLY, OBJ'
    },
    {
      label: 'Templates',
      icon: <DashboardIcon />,
      component: <ShoeTemplateSystem onTemplateSelect={(template, size, adjustments) => 
        console.log('Template:', template.name, size, adjustments)} />,
      description: 'Biblioteca de formas'
    },
    {
      label: 'Pacientes',
      icon: <PersonIcon />,
      component: <PatientManagement services={services} onPatientSelect={setCurrentPatient} />,
      description: 'Gestão completa'
    },
    {
      label: 'Correções',
      icon: <MedicalIcon />,
      component: <CorrectionLibrary services={services} currentProject={currentProject} />,
      description: '25+ correções ortopédicas'
    },
    {
      label: 'Manufatura',
      icon: <BuildIcon />,
      component: <ManufacturingModule services={services} currentProject={currentProject} />,
      description: 'Controle de produção'
    },
    {
      label: 'Qualidade',
      icon: <AnalyticsIcon />,
      component: <QualityControl services={services} currentProject={currentProject} />,
      description: 'Validação ISO/FDA'
    },
    {
      label: 'IA Assistente',
      icon: <AIIcon />,
      component: <AIAssistantPanel services={services} currentProject={currentProject} currentPatient={currentPatient} />,
      description: 'Análise biomecânica'
    },
    {
      label: 'Análise Desgaste',
      icon: <WearIcon />,
      component: <WearAnalysisPanel services={services} currentProject={currentProject} currentPatient={currentPatient} />,
      description: 'Predição vida útil'
    },
    {
      label: 'Chinelos Terapêuticos',
      icon: <TherapyIcon />,
      component: <TherapeuticSlipperDesigner services={services} currentPatient={currentPatient} />,
      description: 'Designs medicinais'
    },
    {
      label: 'Import/Export',
      icon: <DataIcon />,
      component: <DataExportImport services={services} currentProject={currentProject} currentPatient={currentPatient} />,
      description: 'Múltiplos formatos'
    },
  ];

  return (
    <Box sx={{ display: 'flex', height: '100vh', flexDirection: 'column' }}>
      {/* Top AppBar */}
      <AppBar position="static" elevation={2} sx={{ 
        background: 'linear-gradient(135deg, #2563eb 0%, #1e40af 100%)',
        zIndex: 1300
      }}>
        <Toolbar>
          <Icon3D sx={{ mr: 2 }} />
          <Typography variant="h6" sx={{ flexGrow: 0, mr: 4, fontWeight: 700 }}>
            OrtoCAD SaaS
          </Typography>

          {/* Status Information */}
          <Stack direction="row" spacing={1} sx={{ flexGrow: 1 }}>
            <Chip
              label={`Usuário: ${user?.name || 'Unknown'}`}
              size="small"
              sx={{ backgroundColor: 'rgba(255,255,255,0.2)', color: 'white' }}
            />
            <Chip
              label={`Perfil: ${user?.role || 'user'}`}
              size="small"
              sx={{ backgroundColor: 'rgba(255,255,255,0.15)', color: 'white' }}
            />
            {currentProject && (
              <Chip
                label={`Projeto: ${currentProject.name}`}
                size="small"
                sx={{ backgroundColor: 'rgba(255,255,255,0.2)', color: 'white' }}
              />
            )}
            {currentPatient && (
              <Chip
                label={`Paciente: ${currentPatient.name}`}
                size="small"
                sx={{ backgroundColor: 'rgba(255,255,255,0.2)', color: 'white' }}
              />
            )}
          </Stack>

          {/* Action Buttons */}
          <Tooltip title="Salvar Projeto">
            <IconButton color="inherit" sx={{ mr: 1 }}>
              <SaveIcon />
            </IconButton>
          </Tooltip>
          
          <Tooltip title="Upload Arquivos">
            <IconButton color="inherit" sx={{ mr: 1 }}>
              <UploadIcon />
            </IconButton>
          </Tooltip>

          <Tooltip title="Notificações">
            <IconButton color="inherit" sx={{ mr: 2 }}>
              <Badge badgeContent={notifications} color="error">
                <NotificationsIcon />
              </Badge>
            </IconButton>
          </Tooltip>

          <Tooltip title="Menu do Usuário">
            <IconButton onClick={handleUserMenuOpen} sx={{ p: 0 }}>
              <Avatar sx={{ bgcolor: 'white', color: '#2563eb', fontWeight: 600 }}>
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </Avatar>
            </IconButton>
          </Tooltip>
          
          <Menu
            anchorEl={userMenuAnchor}
            open={Boolean(userMenuAnchor)}
            onClose={handleUserMenuClose}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            PaperProps={{
              elevation: 8,
              sx: { mt: 1.5, minWidth: 200 }
            }}
          >
            <MenuItem disabled>
              <Box>
                <Typography variant="subtitle2">{user?.name}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {user?.email}
                </Typography>
              </Box>
            </MenuItem>
            <Divider />
            <MenuItem onClick={handleUserMenuClose}>
              <SettingsIcon fontSize="small" sx={{ mr: 2 }} />
              Configurações
            </MenuItem>
            <MenuItem onClick={handleUserMenuClose}>
              <PersonIcon fontSize="small" sx={{ mr: 2 }} />
              Perfil
            </MenuItem>
            <Divider />
            <MenuItem onClick={handleLogout}>
              <LogoutIcon fontSize="small" sx={{ mr: 2 }} />
              Sair do Sistema
            </MenuItem>
          </Menu>
        </Toolbar>

        {/* Module Navigation Tabs */}
        <Box sx={{ borderBottom: 1, borderColor: 'rgba(255,255,255,0.12)' }}>
          <Tabs
            value={currentTab}
            onChange={handleTabChange}
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              '& .MuiTab-root': { 
                color: 'rgba(255,255,255,0.7)',
                minHeight: 48,
                fontSize: '0.875rem',
                textTransform: 'none',
                fontWeight: 500,
              },
              '& .Mui-selected': { 
                color: 'white',
                fontWeight: 600,
              },
              '& .MuiTabs-indicator': { 
                backgroundColor: 'white',
                height: 3,
              },
            }}
          >
            {moduleConfig.map((module, index) => (
              <Tab
                key={index}
                icon={module.icon}
                iconPosition="start"
                label={
                  <Box>
                    <Typography variant="body2" component="div">
                      {module.label}
                    </Typography>
                    <Typography variant="caption" component="div" sx={{ opacity: 0.8 }}>
                      {module.description}
                    </Typography>
                  </Box>
                }
                id={`saas-tab-${index}`}
                aria-controls={`saas-tabpanel-${index}`}
              />
            ))}
          </Tabs>
        </Box>
      </AppBar>

      {/* Main Content Area */}
      <Box sx={{ flex: 1, overflow: 'hidden', backgroundColor: '#f8fafc' }}>
        {moduleConfig.map((module, index) => (
          <TabPanel key={index} value={currentTab} index={index}>
            {module.component}
          </TabPanel>
        ))}
      </Box>

      {/* Status Bar */}
      <Box sx={{ 
        height: 32, 
        backgroundColor: '#1e293b',
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        px: 2,
        fontSize: '0.875rem',
        borderTop: '1px solid #334155'
      }}>
        <Stack direction="row" spacing={3} sx={{ width: '100%' }}>
          <Typography variant="caption">
            Status: <Chip label="Online" size="small" color="success" sx={{ height: 18, fontSize: '0.7rem' }} />
          </Typography>
          <Typography variant="caption">
            Módulo Ativo: {moduleConfig[currentTab]?.label}
          </Typography>
          <Typography variant="caption">
            Performance: Otimizada
          </Typography>
          <Typography variant="caption" sx={{ ml: 'auto' }}>
            OrtoCAD SaaS v2.0 - {moduleConfig.length} módulos integrados
          </Typography>
        </Stack>
      </Box>
    </Box>
  );
};

export default SaaSMainApp;