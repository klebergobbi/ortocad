import React, { useState } from 'react';
import {
  Box,
  Typography,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Container,
  Grid,
  Card,
  CardContent,
  Button,
  Stack,
  Chip,
  Switch,
  FormControlLabel
} from '@mui/material';
import {
  Menu as MenuIcon,
  ThreeDRotation as Icon3D,
  Person as PersonIcon,
  Build as BuildIcon,
  Assessment as AnalyticsIcon,
  Settings as SettingsIcon,
  Home as HomeIcon,
  Inventory as InventoryIcon,
  LocalHospital as MedicalIcon,
  Engineering as EngineeringIcon
} from '@mui/icons-material';
import HeyGenStyle3DEditor from '../components/HeyGenStyle3DEditor';

const TechnicalInsoleHeyGen: React.FC = () => {
  const [selectedSection, setSelectedSection] = useState('editor-3d');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const navigationItems = [
    { 
      id: 'home', 
      label: 'Início', 
      icon: <HomeIcon />, 
      category: 'main',
      description: 'Dashboard principal'
    },
    { 
      id: 'editor-3d', 
      label: 'Editor 3D CAD/CAM', 
      icon: <Icon3D />, 
      category: 'main',
      description: 'Editor de palmilhas técnicas'
    },
    { 
      id: 'library', 
      label: 'Biblioteca', 
      icon: <InventoryIcon />, 
      category: 'main',
      description: 'Templates e modelos salvos'
    },
    { 
      id: 'patients', 
      label: 'Pacientes', 
      icon: <PersonIcon />, 
      category: 'main',
      description: 'Gestão de pacientes'
    },
    { 
      id: 'medical', 
      label: 'Análise Médica', 
      icon: <MedicalIcon />, 
      category: 'main',
      description: 'Análises biomecânicas'
    },
    { 
      id: 'manufacturing', 
      label: 'Manufatura', 
      icon: <BuildIcon />, 
      category: 'production',
      description: 'Centro de produção'
    },
    { 
      id: 'engineering', 
      label: 'Engenharia', 
      icon: <EngineeringIcon />, 
      category: 'production',
      description: 'Controle técnico'
    },
    { 
      id: 'analytics', 
      label: 'Analytics', 
      icon: <AnalyticsIcon />, 
      category: 'reports',
      description: 'Relatórios e métricas'
    },
    { 
      id: 'settings', 
      label: 'Configurações', 
      icon: <SettingsIcon />, 
      category: 'settings',
      description: 'Configurações do sistema'
    }
  ];

  const renderSectionContent = () => {
    switch(selectedSection) {
      case 'home':
        return (
          <Container maxWidth={false} sx={{ py: 3 }}>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, color: '#fff', mb: 3 }}>
              Dashboard OrtoClean
            </Typography>
            
            <Grid container spacing={3}>
              {/* Quick Stats */}
              <Grid item xs={12} md={3}>
                <Card sx={{ 
                  background: 'linear-gradient(135deg, #667eea, #764ba2)',
                  color: 'white'
                }}>
                  <CardContent>
                    <Typography variant="h3" sx={{ fontWeight: 700 }}>156</Typography>
                    <Typography variant="h6">Pacientes Ativos</Typography>
                    <Typography variant="caption">+12% este mês</Typography>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12} md={3}>
                <Card sx={{ 
                  background: 'linear-gradient(135deg, #f093fb, #f5576c)',
                  color: 'white'
                }}>
                  <CardContent>
                    <Typography variant="h3" sx={{ fontWeight: 700 }}>89</Typography>
                    <Typography variant="h6">Projetos em Andamento</Typography>
                    <Typography variant="caption">23 para entrega</Typography>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12} md={3}>
                <Card sx={{ 
                  background: 'linear-gradient(135deg, #4facfe, #00f2fe)',
                  color: 'white'
                }}>
                  <CardContent>
                    <Typography variant="h3" sx={{ fontWeight: 700 }}>94%</Typography>
                    <Typography variant="h6">Taxa de Sucesso</Typography>
                    <Typography variant="caption">Satisfação do cliente</Typography>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12} md={3}>
                <Card sx={{ 
                  background: 'linear-gradient(135deg, #43e97b, #38f9d7)',
                  color: 'white'
                }}>
                  <CardContent>
                    <Typography variant="h3" sx={{ fontWeight: 700 }}>3.2h</Typography>
                    <Typography variant="h6">Tempo Médio</Typography>
                    <Typography variant="caption">Por palmilha</Typography>
                  </CardContent>
                </Card>
              </Grid>

              {/* Recent Activities */}
              <Grid item xs={12}>
                <Card sx={{ backgroundColor: '#212121' }}>
                  <CardContent>
                    <Typography variant="h6" sx={{ color: '#fff', mb: 2 }}>
                      Atividades Recentes
                    </Typography>
                    <Stack spacing={2}>
                      <Box sx={{ 
                        display: 'flex', 
                        justifyContent: 'space-between',
                        p: 2,
                        backgroundColor: 'rgba(255,255,255,0.05)',
                        borderRadius: 1
                      }}>
                        <Typography sx={{ color: '#fff' }}>
                          Nova palmilha para João Silva - Pé plano bilateral
                        </Typography>
                        <Chip label="Em produção" color="primary" size="small" />
                      </Box>
                      <Box sx={{ 
                        display: 'flex', 
                        justifyContent: 'space-between',
                        p: 2,
                        backgroundColor: 'rgba(255,255,255,0.05)',
                        borderRadius: 1
                      }}>
                        <Typography sx={{ color: '#fff' }}>
                          Análise biomecânica completa - Maria Santos
                        </Typography>
                        <Chip label="Concluído" color="success" size="small" />
                      </Box>
                      <Box sx={{ 
                        display: 'flex', 
                        justifyContent: 'space-between',
                        p: 2,
                        backgroundColor: 'rgba(255,255,255,0.05)',
                        borderRadius: 1
                      }}>
                        <Typography sx={{ color: '#fff' }}>
                          Ajuste de correção ortopédica - Pedro Lima
                        </Typography>
                        <Chip label="Revisão" color="warning" size="small" />
                      </Box>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Container>
        );

      case 'editor-3d':
        return <HeyGenStyle3DEditor />;

      case 'library':
        return (
          <Container maxWidth={false} sx={{ py: 3 }}>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, color: '#fff' }}>
              Biblioteca de Templates
            </Typography>
            <Grid container spacing={3}>
              {['Template Esportivo', 'Template Diabético', 'Template Infantil', 'Template Conforto'].map((template) => (
                <Grid item xs={12} md={3} key={template}>
                  <Card sx={{ backgroundColor: '#212121', color: 'white' }}>
                    <CardContent>
                      <Typography variant="h6">{template}</Typography>
                      <Typography variant="body2" sx={{ color: '#aaa' }}>
                        Modelo profissional pré-configurado
                      </Typography>
                      <Button variant="outlined" sx={{ mt: 2, color: '#fff', borderColor: '#fff' }}>
                        Usar Template
                      </Button>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Container>
        );

      case 'patients':
        return (
          <Container maxWidth={false} sx={{ py: 3 }}>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, color: '#fff' }}>
              Gestão de Pacientes
            </Typography>
            <Card sx={{ backgroundColor: '#212121', color: 'white' }}>
              <CardContent>
                <Typography variant="h6">Lista de Pacientes</Typography>
                <Typography variant="body2" sx={{ color: '#aaa' }}>
                  156 pacientes cadastrados no sistema
                </Typography>
              </CardContent>
            </Card>
          </Container>
        );

      case 'medical':
        return (
          <Container maxWidth={false} sx={{ py: 3 }}>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, color: '#fff' }}>
              Análise Médica
            </Typography>
            <Card sx={{ backgroundColor: '#212121', color: 'white' }}>
              <CardContent>
                <Typography variant="h6">Análise Biomecânica Avançada</Typography>
                <Typography variant="body2" sx={{ color: '#aaa' }}>
                  Sistema de análise de marcha e pressão plantar
                </Typography>
              </CardContent>
            </Card>
          </Container>
        );

      case 'manufacturing':
        return (
          <Container maxWidth={false} sx={{ py: 3 }}>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, color: '#fff' }}>
              Centro de Manufatura
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={8}>
                <Card sx={{ backgroundColor: '#212121', color: 'white' }}>
                  <CardContent>
                    <Typography variant="h6">Fila de Produção</Typography>
                    <Stack spacing={2} sx={{ mt: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography>Máquinas Ativas</Typography>
                        <Chip label="3/4 online" color="success" />
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography>Itens na Fila</Typography>
                        <Chip label="12 palmilhas" color="primary" />
                      </Box>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Container>
        );

      case 'engineering':
        return (
          <Container maxWidth={false} sx={{ py: 3 }}>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, color: '#fff' }}>
              Controle de Engenharia
            </Typography>
            <Card sx={{ backgroundColor: '#212121', color: 'white' }}>
              <CardContent>
                <Typography variant="h6">Parâmetros Técnicos</Typography>
                <Typography variant="body2" sx={{ color: '#aaa' }}>
                  Configurações avançadas de manufatura e qualidade
                </Typography>
              </CardContent>
            </Card>
          </Container>
        );

      case 'analytics':
        return (
          <Container maxWidth={false} sx={{ py: 3 }}>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, color: '#fff' }}>
              Analytics & Relatórios
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card sx={{ backgroundColor: '#212121', color: 'white' }}>
                  <CardContent>
                    <Typography variant="h6">Performance Mensal</Typography>
                    <Typography variant="h3" sx={{ color: '#4caf50', mt: 2 }}>
                      +23%
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#aaa' }}>
                      Crescimento em relação ao mês anterior
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={6}>
                <Card sx={{ backgroundColor: '#212121', color: 'white' }}>
                  <CardContent>
                    <Typography variant="h6">Qualidade</Typography>
                    <Typography variant="h3" sx={{ color: '#2196f3', mt: 2 }}>
                      98.5%
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#aaa' }}>
                      Taxa de aprovação ISO
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Container>
        );

      case 'settings':
        return (
          <Container maxWidth={false} sx={{ py: 3 }}>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, color: '#fff' }}>
              Configurações
            </Typography>
            <Card sx={{ backgroundColor: '#212121', color: 'white' }}>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2 }}>Preferências do Sistema</Typography>
                <Stack spacing={2}>
                  <FormControlLabel 
                    control={<Switch defaultChecked sx={{ color: '#4caf50' }} />} 
                    label="Modo Escuro"
                    sx={{ color: '#fff' }}
                  />
                  <FormControlLabel 
                    control={<Switch defaultChecked sx={{ color: '#4caf50' }} />} 
                    label="Salvamento Automático"
                    sx={{ color: '#fff' }}
                  />
                  <FormControlLabel 
                    control={<Switch sx={{ color: '#4caf50' }} />} 
                    label="Notificações"
                    sx={{ color: '#fff' }}
                  />
                </Stack>
              </CardContent>
            </Card>
          </Container>
        );

      default:
        return null;
    }
  };

  return (
    <Box sx={{ display: 'flex', height: '100vh', backgroundColor: '#0f0f0f' }}>
      {/* YouTube Premium Style Sidebar */}
      <Box
        sx={{
          width: sidebarOpen ? 240 : 72,
          transition: 'width 0.2s ease',
          backgroundColor: '#0f0f0f',
          borderRight: '1px solid #3f3f3f',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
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
              mr: sidebarOpen ? 2 : 0
            }}
          >
            <MenuIcon />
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

        {/* Navigation */}
        <List sx={{ p: 1, flex: 1, overflow: 'auto' }}>
          {sidebarOpen && (
            <Typography 
              variant="overline" 
              sx={{ 
                color: '#aaa', 
                px: 2, 
                display: 'block',
                fontSize: '0.7rem',
                letterSpacing: 1.5,
                mb: 1,
                mt: 1
              }}
            >
              PRINCIPAL
            </Typography>
          )}
          
          {navigationItems.filter(item => item.category === 'main').map((item) => (
            <ListItem
              key={item.id}
              button
              selected={selectedSection === item.id}
              onClick={() => setSelectedSection(item.id)}
              sx={{
                borderRadius: 2,
                mb: 0.5,
                backgroundColor: selectedSection === item.id ? 'rgba(255,255,255,0.1)' : 'transparent',
                '&:hover': {
                  backgroundColor: 'rgba(255,255,255,0.08)'
                },
                px: sidebarOpen ? 2 : 1,
                justifyContent: sidebarOpen ? 'flex-start' : 'center'
              }}
            >
              <Box sx={{ 
                color: selectedSection === item.id ? '#fff' : '#aaa',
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
                    color: selectedSection === item.id ? '#fff' : '#aaa'
                  }}
                />
              )}
            </ListItem>
          ))}

          {sidebarOpen && (
            <Typography 
              variant="overline" 
              sx={{ 
                color: '#aaa', 
                px: 2, 
                display: 'block',
                fontSize: '0.7rem',
                letterSpacing: 1.5,
                mb: 1,
                mt: 2
              }}
            >
              PRODUÇÃO
            </Typography>
          )}

          {navigationItems.filter(item => item.category === 'production').map((item) => (
            <ListItem
              key={item.id}
              button
              selected={selectedSection === item.id}
              onClick={() => setSelectedSection(item.id)}
              sx={{
                borderRadius: 2,
                mb: 0.5,
                backgroundColor: selectedSection === item.id ? 'rgba(255,255,255,0.1)' : 'transparent',
                '&:hover': {
                  backgroundColor: 'rgba(255,255,255,0.08)'
                },
                px: sidebarOpen ? 2 : 1,
                justifyContent: sidebarOpen ? 'flex-start' : 'center'
              }}
            >
              <Box sx={{ 
                color: selectedSection === item.id ? '#fff' : '#aaa',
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
                    color: selectedSection === item.id ? '#fff' : '#aaa'
                  }}
                />
              )}
            </ListItem>
          ))}

          {sidebarOpen && (
            <Typography 
              variant="overline" 
              sx={{ 
                color: '#aaa', 
                px: 2, 
                display: 'block',
                fontSize: '0.7rem',
                letterSpacing: 1.5,
                mb: 1,
                mt: 2
              }}
            >
              SISTEMA
            </Typography>
          )}

          {navigationItems.filter(item => item.category === 'reports' || item.category === 'settings').map((item) => (
            <ListItem
              key={item.id}
              button
              selected={selectedSection === item.id}
              onClick={() => setSelectedSection(item.id)}
              sx={{
                borderRadius: 2,
                mb: 0.5,
                backgroundColor: selectedSection === item.id ? 'rgba(255,255,255,0.1)' : 'transparent',
                '&:hover': {
                  backgroundColor: 'rgba(255,255,255,0.08)'
                },
                px: sidebarOpen ? 2 : 1,
                justifyContent: sidebarOpen ? 'flex-start' : 'center'
              }}
            >
              <Box sx={{ 
                color: selectedSection === item.id ? '#fff' : '#aaa',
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
                    color: selectedSection === item.id ? '#fff' : '#aaa'
                  }}
                />
              )}
            </ListItem>
          ))}
        </List>

        {/* Footer */}
        {sidebarOpen && (
          <Box sx={{ 
            borderTop: '1px solid #3f3f3f',
            p: 2
          }}>
            <Typography variant="caption" sx={{ color: '#666', display: 'block' }}>
              OrtoClean Professional
            </Typography>
            <Typography variant="caption" sx={{ color: '#666' }}>
              v2.0.0
            </Typography>
          </Box>
        )}
      </Box>

      {/* Main Content */}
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
          <Box>
            <Typography variant="h6" sx={{ color: '#fff', fontWeight: 500 }}>
              {navigationItems.find(item => item.id === selectedSection)?.label || 'OrtoClean'}
            </Typography>
            <Typography variant="caption" sx={{ color: '#aaa' }}>
              {navigationItems.find(item => item.id === selectedSection)?.description || 'OrtoClean'}
            </Typography>
          </Box>
        </Box>

        {/* Content Area */}
        <Box sx={{ 
          flex: 1, 
          overflow: 'auto',
          backgroundColor: selectedSection === 'editor-3d' ? '#0f0f0f' : '#181818'
        }}>
          {renderSectionContent()}
        </Box>
      </Box>
    </Box>
  );
};

export default TechnicalInsoleHeyGen;