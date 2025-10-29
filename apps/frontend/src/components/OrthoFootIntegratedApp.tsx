import React, { useState, useEffect } from 'react';
import {
  Box,
  Tabs,
  Tab,
  Container,
  Typography,
  AppBar,
  Toolbar,
  IconButton,
  Menu,
  MenuItem,
  Badge,
  Avatar,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Button,
  Chip,
  Stack
} from '@mui/material';
import {
  ThreeDRotation as Icon3D,
  Dashboard as DashboardIcon,
  Person as PersonIcon,
  Build as BuildIcon,
  Analytics as AnalyticsIcon,
  Settings as SettingsIcon,
  CloudUpload as UploadIcon,
  Notifications as NotificationsIcon,
  Menu as MenuIcon,
  FolderOpen as FolderIcon,
  Save as SaveIcon,
  Print as PrintIcon,
  Assessment as AssessmentIcon,
  MedicalServices as MedicalIcon,
  Engineering as EngineeringIcon,
  Psychology as AIIcon,
  Schedule as ScheduleIcon,
  CheckCircle as CheckIcon
} from '@mui/icons-material';

// Import existing components
import AnatomicalInsoleModel from './ThreeD/AnatomicalInsoleModel';

// Import new integrated modules
import Enhanced3DEditor from './modules/Enhanced3DEditor';
import PatientManagement from './modules/PatientManagement';
import ProjectDashboard from './modules/ProjectDashboard';
import CorrectionLibrary from './modules/CorrectionLibrary';
import ManufacturingModule from './modules/ManufacturingModule';
import QualityControl from './modules/QualityControl';
import AIAssistantPanel from './modules/AIAssistantPanel';
import WearAnalysisPanel from './modules/WearAnalysisPanel';
import TherapeuticSlipperDesigner from './modules/TherapeuticSlipperDesigner';
import DataExportImport from './modules/DataExportImport';

// Mock services for demo purposes - would import real services in production
const mockServices = {
  DataManager: class {
    constructor(config: any) {}
    async savePatient(patient: any) { return 'mock-id'; }
    async getPatient(id: string) { return null; }
  },
  QualityAssurance: class {
    constructor() {}
    async validateDesign(design: any) { return { isValid: true, errors: [], warnings: [] }; }
  },
  SystemValidator: class {
    constructor() {}
    async validatePatient(patient: any) { return { isValid: true, errors: [] }; }
  },
  AIAssistant: class {
    constructor() {}
    async optimizeDesign(design: any) { return design; }
  },
  WearAnalysis: class {
    constructor() {}
    async analyzeWearPattern(scan: any, design: any) { return { wearScore: 85 }; }
  },
  TherapeuticSlipperGenerator: class {
    constructor() {}
    async generateDiabeticSlipper(patient: any, footScan: any) { return {}; }
  }
};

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
      id={`orthofoot-tabpanel-${index}`}
      aria-labelledby={`orthofoot-tab-${index}`}
      {...other}
      style={{ height: '100%', overflow: 'auto' }}
    >
      {value === index && <Box sx={{ height: '100%' }}>{children}</Box>}
    </div>
  );
}

const OrthoFootIntegratedApp: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [userMenuAnchor, setUserMenuAnchor] = useState<null | HTMLElement>(null);
  const [notifications, setNotifications] = useState(3);
  const [currentProject, setCurrentProject] = useState<any>(null);
  const [currentPatient, setCurrentPatient] = useState<any>(null);
  
  // Initialize services
  const [services] = useState(() => ({
    dataManager: new mockServices.DataManager({
      database: { url: 'localhost', name: 'orthofoot' },
      fileStorage: { 
        endpoint: 'http://localhost:9000',
        bucket: 'orthofoot-models',
        accessKey: 'minioadmin',
        secretKey: 'minioadmin'
      }
    }),
    qualityAssurance: new mockServices.QualityAssurance(),
    systemValidator: new mockServices.SystemValidator(),
    aiAssistant: new mockServices.AIAssistant(),
    wearAnalysis: new mockServices.WearAnalysis(),
    slipperGenerator: new mockServices.TherapeuticSlipperGenerator()
  }));

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleUserMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setUserMenuAnchor(event.currentTarget);
  };

  const handleUserMenuClose = () => {
    setUserMenuAnchor(null);
  };

  const sidebarItems = [
    { icon: <FolderIcon />, text: 'Projetos Recentes', badge: '5' },
    { icon: <PersonIcon />, text: 'Pacientes', badge: '128' },
    { icon: <ScheduleIcon />, text: 'Agendamentos', badge: '7' },
    { icon: <PrintIcon />, text: 'Fila de Produção', badge: '3' },
    { icon: <AssessmentIcon />, text: 'Relatórios' },
    { icon: <SettingsIcon />, text: 'Configurações' }
  ];

  const tabConfig = [
    { label: 'Dashboard', icon: <DashboardIcon /> },
    { label: 'Editor 3D', icon: <Icon3D /> },
    { label: 'Pacientes', icon: <PersonIcon /> },
    { label: 'Correções', icon: <MedicalIcon /> },
    { label: 'Manufatura', icon: <EngineeringIcon /> },
    { label: 'Qualidade', icon: <CheckIcon /> },
    { label: 'IA Assistente', icon: <AIIcon /> },
    { label: 'Análise Desgaste', icon: <AnalyticsIcon /> },
    { label: 'Chinelos', icon: <MedicalIcon /> },
    { label: 'Dados', icon: <SaveIcon /> }
  ];

  return (
    <Box sx={{ display: 'flex', height: '100vh', flexDirection: 'column' }}>
      {/* Top AppBar */}
      <AppBar position="static" elevation={0} sx={{ 
        background: 'linear-gradient(135deg, #2563eb 0%, #1e40af 100%)',
        zIndex: (theme) => theme.zIndex.drawer + 1 
      }}>
        <Toolbar>
          <IconButton
            edge="start"
            color="inherit"
            aria-label="menu"
            onClick={() => setDrawerOpen(!drawerOpen)}
            sx={{ mr: 2 }}
          >
            <MenuIcon />
          </IconButton>
          
          <Icon3D sx={{ mr: 2 }} />
          <Typography variant="h6" sx={{ flexGrow: 0, mr: 4, fontWeight: 600 }}>
            OrthoFoot 3D Clone
          </Typography>

          {/* Status Chips */}
          <Stack direction="row" spacing={1} sx={{ flexGrow: 1 }}>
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

          {/* Right side actions */}
          <IconButton color="inherit" sx={{ mr: 1 }}>
            <SaveIcon />
          </IconButton>
          
          <IconButton color="inherit" sx={{ mr: 1 }}>
            <UploadIcon />
          </IconButton>

          <IconButton color="inherit" sx={{ mr: 2 }}>
            <Badge badgeContent={notifications} color="error">
              <NotificationsIcon />
            </Badge>
          </IconButton>

          <IconButton onClick={handleUserMenuOpen} sx={{ p: 0 }}>
            <Avatar sx={{ bgcolor: 'white', color: '#2563eb' }}>A</Avatar>
          </IconButton>
          
          <Menu
            anchorEl={userMenuAnchor}
            open={Boolean(userMenuAnchor)}
            onClose={handleUserMenuClose}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          >
            <MenuItem onClick={handleUserMenuClose}>Perfil</MenuItem>
            <MenuItem onClick={handleUserMenuClose}>Minha Conta</MenuItem>
            <MenuItem onClick={handleUserMenuClose}>Configurações</MenuItem>
            <Divider />
            <MenuItem onClick={handleUserMenuClose}>Sair</MenuItem>
          </Menu>
        </Toolbar>

        {/* Module Tabs */}
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            backgroundColor: 'rgba(0,0,0,0.1)',
            '& .MuiTab-root': { 
              color: 'rgba(255,255,255,0.7)',
              minHeight: 48
            },
            '& .Mui-selected': { 
              color: 'white' 
            },
            '& .MuiTabs-indicator': { 
              backgroundColor: 'white',
              height: 3
            }
          }}
        >
          {tabConfig.map((tab, index) => (
            <Tab
              key={index}
              icon={tab.icon}
              iconPosition="start"
              label={tab.label}
              id={`orthofoot-tab-${index}`}
              aria-controls={`orthofoot-tabpanel-${index}`}
            />
          ))}
        </Tabs>
      </AppBar>

      {/* Side Drawer */}
      <Drawer
        variant="temporary"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        sx={{
          width: 280,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: 280,
            boxSizing: 'border-box',
            top: '64px'
          }
        }}
      >
        <Box sx={{ overflow: 'auto', mt: 2 }}>
          <List>
            {sidebarItems.map((item, index) => (
              <React.Fragment key={index}>
                <ListItem button onClick={() => setDrawerOpen(false)}>
                  <ListItemIcon>{item.icon}</ListItemIcon>
                  <ListItemText primary={item.text} />
                  {item.badge && (
                    <Chip label={item.badge} size="small" color="primary" />
                  )}
                </ListItem>
                {index === 3 && <Divider sx={{ my: 1 }} />}
              </React.Fragment>
            ))}
          </List>
        </Box>
      </Drawer>

      {/* Main Content Area */}
      <Box sx={{ flex: 1, overflow: 'hidden', backgroundColor: '#f5f7fa' }}>
        {/* Dashboard */}
        <TabPanel value={tabValue} index={0}>
          <ProjectDashboard 
            services={services}
            onProjectSelect={setCurrentProject}
            onPatientSelect={setCurrentPatient}
          />
        </TabPanel>

        {/* Enhanced 3D Editor */}
        <TabPanel value={tabValue} index={1}>
          <Enhanced3DEditor 
            services={services}
            currentProject={currentProject}
            currentPatient={currentPatient}
          />
        </TabPanel>

        {/* Patient Management */}
        <TabPanel value={tabValue} index={2}>
          <PatientManagement 
            services={services}
            onPatientSelect={setCurrentPatient}
          />
        </TabPanel>

        {/* Correction Library */}
        <TabPanel value={tabValue} index={3}>
          <CorrectionLibrary 
            services={services}
            currentProject={currentProject}
          />
        </TabPanel>

        {/* Manufacturing Module */}
        <TabPanel value={tabValue} index={4}>
          <ManufacturingModule 
            services={services}
            currentProject={currentProject}
          />
        </TabPanel>

        {/* Quality Control */}
        <TabPanel value={tabValue} index={5}>
          <QualityControl 
            services={services}
            currentProject={currentProject}
          />
        </TabPanel>

        {/* AI Assistant */}
        <TabPanel value={tabValue} index={6}>
          <AIAssistantPanel 
            services={services}
            currentProject={currentProject}
            currentPatient={currentPatient}
          />
        </TabPanel>

        {/* Wear Analysis */}
        <TabPanel value={tabValue} index={7}>
          <WearAnalysisPanel 
            services={services}
            currentProject={currentProject}
            currentPatient={currentPatient}
          />
        </TabPanel>

        {/* Therapeutic Slippers */}
        <TabPanel value={tabValue} index={8}>
          <TherapeuticSlipperDesigner 
            services={services}
            currentPatient={currentPatient}
          />
        </TabPanel>

        {/* Data Import/Export */}
        <TabPanel value={tabValue} index={9}>
          <DataExportImport 
            services={services}
            currentProject={currentProject}
            currentPatient={currentPatient}
          />
        </TabPanel>
      </Box>

      {/* Status Bar */}
      <Box sx={{ 
        height: 32, 
        backgroundColor: '#1e293b',
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        px: 2,
        fontSize: '0.875rem'
      }}>
        <Stack direction="row" spacing={3} sx={{ width: '100%' }}>
          <Typography variant="caption">
            Status: <Chip label="Online" size="small" color="success" sx={{ height: 20 }} />
          </Typography>
          <Typography variant="caption">
            Memória: 45% usado
          </Typography>
          <Typography variant="caption">
            GPU: Ativa
          </Typography>
          <Typography variant="caption" sx={{ ml: 'auto' }}>
            v2.0.0 - Professional Edition
          </Typography>
        </Stack>
      </Box>
    </Box>
  );
};

export default OrthoFootIntegratedApp;