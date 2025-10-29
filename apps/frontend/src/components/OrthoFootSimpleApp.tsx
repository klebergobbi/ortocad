import React, { useState } from 'react';
import {
  Box,
  Tabs,
  Tab,
  Container,
  Typography,
  AppBar,
  Toolbar,
  Card,
  CardContent,
  Grid,
  Button,
  Alert
} from '@mui/material';
import {
  ThreeDRotation as Icon3D,
  Dashboard as DashboardIcon,
  Person as PersonIcon,
  Build as BuildIcon,
  Analytics as AnalyticsIcon,
  Settings as SettingsIcon
} from '@mui/icons-material';

// Import dos módulos simplificados para máxima performance
import SimpleModulePanel from './SimpleModulePanel';
import HeyGenStyle3DEditor from './HeyGenStyle3DEditor';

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

const OrthoFootSimpleApp: React.FC = () => {
  const [selectedSection, setSelectedSection] = useState('cad-cam');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const navigationItems = [
    { id: 'cad-cam', label: 'Editor CAD/CAM', icon: <Icon3D />, category: 'main' },
    { id: 'patients', label: 'Pacientes', icon: <PersonIcon />, category: 'main' },
    { id: 'manufacturing', label: 'Manufatura', icon: <BuildIcon />, category: 'main' },
    { id: 'analytics', label: 'Analytics', icon: <AnalyticsIcon />, category: 'main' },
    { id: 'settings', label: 'Configurações', icon: <SettingsIcon />, category: 'settings' }
  ];

  return (
    <Box sx={{ display: 'flex', height: '100vh', backgroundColor: '#0f0f0f' }}>
      {/* YouTube-style Sidebar */}
      <Box
        sx={{
          width: sidebarOpen ? 240 : 72,
          transition: 'width 0.2s ease',
          backgroundColor: '#0f0f0f',
          borderRight: '1px solid #3f3f3f',
          overflow: 'hidden',
          position: 'relative',
          zIndex: 1200
        }}
      >
        {/* Header */}
        <Box sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          p: 2,
          minHeight: 56,
          borderBottom: '1px solid #3f3f3f'
        }}>
          <IconButton
            onClick={() => setSidebarOpen(!sidebarOpen)}
            sx={{ 
              color: '#fff',
              mr: sidebarOpen ? 2 : 0,
              p: 1
            }}
          >
            <DashboardIcon />
          </IconButton>
          {sidebarOpen && (
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Icon3D sx={{ color: '#fff', mr: 1 }} />
              <Typography variant="h6" sx={{ color: '#fff', fontWeight: 600 }}>
                OrtoClean
              </Typography>
            </Box>
          )}
        </Box>

        {/* Navigation Items */}
        <List sx={{ p: 1 }}>
          {navigationItems.map((item) => (
            <ListItem
              key={item.id}
              button
              onClick={() => setSelectedSection(item.id)}
              sx={{
                borderRadius: 2,
                mb: 0.5,
                minHeight: 40,
                backgroundColor: selectedSection === item.id ? 'rgba(255,255,255,0.1)' : 'transparent',
                '&:hover': {
                  backgroundColor: 'rgba(255,255,255,0.08)'
                },
                px: sidebarOpen ? 2 : 1,
                justifyContent: sidebarOpen ? 'flex-start' : 'center'
              }}
            >
              <Box sx={{ 
                color: '#fff', 
                minWidth: 24,
                display: 'flex',
                justifyContent: 'center',
                mr: sidebarOpen ? 3 : 0
              }}>
                {item.icon}
              </Box>
              {sidebarOpen && (
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{
                    fontSize: '0.875rem',
                    fontWeight: selectedSection === item.id ? 500 : 400,
                    color: '#fff'
                  }}
                />
              )}
            </ListItem>
          ))}
        </List>

        {sidebarOpen && (
          <Box sx={{ 
            position: 'absolute', 
            bottom: 16, 
            left: 16, 
            right: 16,
            borderTop: '1px solid #3f3f3f',
            pt: 2
          }}>
            <Typography variant="caption" sx={{ color: '#aaa' }}>
              OrtoClean Professional v2.0
            </Typography>
          </Box>
        )}
      </Box>

      {/* Main Content Area */}
      <Box sx={{ 
        flex: 1, 
        display: 'flex', 
        flexDirection: 'column',
        backgroundColor: '#181818',
        overflow: 'hidden'
      }}>
        {/* Top Bar */}
        <Box sx={{ 
          height: 56,
          backgroundColor: '#0f0f0f',
          borderBottom: '1px solid #3f3f3f',
          display: 'flex',
          alignItems: 'center',
          px: 3
        }}>
          <Typography variant="h6" sx={{ color: '#fff', fontWeight: 500 }}>
            {navigationItems.find(item => item.id === selectedSection)?.label || 'OrtoClean'}
          </Typography>
          <Box sx={{ ml: 'auto' }}>
            <Typography variant="caption" sx={{ color: '#aaa' }}>
              OrtoClean
            </Typography>
          </Box>
        </Box>

        {/* Content Area */}
        <Box sx={{ 
          flex: 1, 
          overflow: 'auto', 
          backgroundColor: selectedSection === 'cad-cam' ? '#0f0f0f' : '#f5f7fa'
        }}>
          {/* Editor CAD/CAM */}
          {selectedSection === 'cad-cam' && (
            <HeyGenStyle3DEditor />
          )}

          {/* Gestão de Pacientes */}
          {selectedSection === 'patients' && (
            <Container maxWidth={false} sx={{ py: 3 }}>
              <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, color: '#2c3e50' }}>
                Gestão de Pacientes
              </Typography>
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={4}>
                  <Card sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="h3" color="primary" sx={{ fontWeight: 700 }}>
                      156
                    </Typography>
                    <Typography variant="h6" gutterBottom>
                      Pacientes Cadastrados
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Base de dados completa
                    </Typography>
                  </Card>
                </Grid>
                
                <Grid item xs={12} md={4}>
                  <Card sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="h3" color="success.main" sx={{ fontWeight: 700 }}>
                      89
                    </Typography>
                    <Typography variant="h6" gutterBottom>
                      Casos Ativos
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Em desenvolvimento
                    </Typography>
                  </Card>
                </Grid>
                
                <Grid item xs={12} md={4}>
                  <Card sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="h3" color="info.main" sx={{ fontWeight: 700 }}>
                      23
                    </Typography>
                    <Typography variant="h6" gutterBottom>
                      Concluídos este Mês
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Produtos entregues
                    </Typography>
                  </Card>
                </Grid>
              </Grid>
            </Container>
          )}

          {/* Centro de Manufatura */}
          {selectedSection === 'manufacturing' && (
            <Container maxWidth={false} sx={{ py: 3 }}>
              <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, color: '#2c3e50' }}>
                Centro de Manufatura
              </Typography>
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={8}>
                  <Card sx={{ p: 3 }}>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                      Controle de Produção
                    </Typography>
                    <Stack spacing={2}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography>Fila de Produção</Typography>
                        <Chip label="12 itens" color="primary" />
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography>Máquinas Ativas</Typography>
                        <Chip label="3/4 online" color="success" />
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography>Tempo Médio de Produção</Typography>
                        <Typography sx={{ color: 'info.main', fontWeight: 600 }}>2h 45min</Typography>
                      </Box>
                    </Stack>
                    <Button variant="contained" sx={{ mt: 3 }}>
                      Iniciar Nova Produção
                    </Button>
                  </Card>
                </Grid>
                
                <Grid item xs={12} md={4}>
                  <Card sx={{ p: 3, textAlign: 'center' }}>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                      Status da Linha
                    </Typography>
                    <Typography variant="h2" color="success.main" sx={{ fontWeight: 700, mb: 1 }}>
                      89%
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Eficiência Operacional
                    </Typography>
                  </Card>
                </Grid>
              </Grid>
            </Container>
          )}

          {/* Analytics & Relatórios */}
          {selectedSection === 'analytics' && (
            <Container maxWidth={false} sx={{ py: 3 }}>
              <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, color: '#2c3e50' }}>
                Analytics & Relatórios
              </Typography>
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Card sx={{ p: 3 }}>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                      Análise de Performance
                    </Typography>
                    <Typography paragraph sx={{ color: 'text.secondary' }}>
                      Métricas de produtividade e qualidade dos produtos fabricados
                    </Typography>
                    <Button variant="outlined">
                      Ver Relatórios
                    </Button>
                  </Card>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Card sx={{ p: 3 }}>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                      Inteligência Biomecânica
                    </Typography>
                    <Typography paragraph sx={{ color: 'text.secondary' }}>
                      Análises avançadas de padrões de uso e otimização de designs
                    </Typography>
                    <Button variant="outlined">
                      Análise IA
                    </Button>
                  </Card>
                </Grid>
                
                <Grid item xs={12}>
                  <Card sx={{ p: 3 }}>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                      Dashboard Executivo
                    </Typography>
                    <Grid container spacing={4}>
                      <Grid item xs={3}>
                        <Box sx={{ textAlign: 'center' }}>
                          <Typography variant="h4" color="primary" sx={{ fontWeight: 700 }}>
                            94%
                          </Typography>
                          <Typography variant="body2">Taxa de Sucesso</Typography>
                        </Box>
                      </Grid>
                      <Grid item xs={3}>
                        <Box sx={{ textAlign: 'center' }}>
                          <Typography variant="h4" color="success.main" sx={{ fontWeight: 700 }}>
                            12.5h
                          </Typography>
                          <Typography variant="body2">Tempo Médio</Typography>
                        </Box>
                      </Grid>
                      <Grid item xs={3}>
                        <Box sx={{ textAlign: 'center' }}>
                          <Typography variant="h4" color="info.main" sx={{ fontWeight: 700 }}>
                            €2.8K
                          </Typography>
                          <Typography variant="body2">Receita/Produto</Typography>
                        </Box>
                      </Grid>
                      <Grid item xs={3}>
                        <Box sx={{ textAlign: 'center' }}>
                          <Typography variant="h4" color="warning.main" sx={{ fontWeight: 700 }}>
                            4.8★
                          </Typography>
                          <Typography variant="body2">Satisfação</Typography>
                        </Box>
                      </Grid>
                    </Grid>
                  </Card>
                </Grid>
              </Grid>
            </Container>
          )}

          {/* Configurações do Sistema */}
          {selectedSection === 'settings' && (
            <Container maxWidth={false} sx={{ py: 3 }}>
              <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, color: '#2c3e50' }}>
                Configurações do Sistema
              </Typography>
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Card sx={{ p: 3 }}>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                      Parâmetros de Manufatura
                    </Typography>
                    <Stack spacing={2}>
                      <FormControlLabel control={<Switch defaultChecked />} label="Otimização Automática" />
                      <FormControlLabel control={<Switch defaultChecked />} label="Validação de Qualidade" />
                      <FormControlLabel control={<Switch />} label="Modo Debug" />
                    </Stack>
                  </Card>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Card sx={{ p: 3 }}>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                      Integração de Dispositivos
                    </Typography>
                    <Stack spacing={2}>
                      <FormControlLabel control={<Switch defaultChecked />} label="Scanners 3D" />
                      <FormControlLabel control={<Switch defaultChecked />} label="Máquinas CNC" />
                      <FormControlLabel control={<Switch />} label="Impressoras 3D" />
                    </Stack>
                  </Card>
                </Grid>
                
                <Grid item xs={12}>
                  <Card sx={{ p: 3 }}>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                      Conformidade e Certificações
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={4}>
                        <Box sx={{ textAlign: 'center', p: 2, border: '1px solid #e0e0e0', borderRadius: 1 }}>
                          <Typography variant="h6" color="success.main">ISO 13485</Typography>
                          <Typography variant="caption">Dispositivos Médicos</Typography>
                        </Box>
                      </Grid>
                      <Grid item xs={4}>
                        <Box sx={{ textAlign: 'center', p: 2, border: '1px solid #e0e0e0', borderRadius: 1 }}>
                          <Typography variant="h6" color="success.main">FDA 510(k)</Typography>
                          <Typography variant="caption">Aprovação FDA</Typography>
                        </Box>
                      </Grid>
                      <Grid item xs={4}>
                        <Box sx={{ textAlign: 'center', p: 2, border: '1px solid #e0e0e0', borderRadius: 1 }}>
                          <Typography variant="h6" color="success.main">CE Marking</Typography>
                          <Typography variant="caption">União Europeia</Typography>
                        </Box>
                      </Grid>
                    </Grid>
                  </Card>
                </Grid>
              </Grid>
            </Container>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default OrthoFootSimpleApp;