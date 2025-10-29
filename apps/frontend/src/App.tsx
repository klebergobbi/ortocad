import React, { useState } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Layout
import MainLayout from './components/Layout/MainLayout';

// Pages
import Dashboard from './pages/dashboard';
import Library from './pages/Library';
import Patients from './pages/patients';
import MedicalAnalysis from './pages/MedicalAnalysis';
import TechnicalInsolePage from './pages/TechnicalInsole';
import TechFeetDesignerPage from './pages/TechFeetDesigner';
import RealisticInsoles from './pages/RealisticInsoles';

// Components
import SimpleErrorBoundary from './components/common/SimpleErrorBoundary';
import Production from './pages/production/Production';

// Estilos
import './styles/design-tokens.css';
import './styles/components.css';
import './styles/layout.css';

function App() {
  const [darkMode, setDarkMode] = useState(false);

  const theme = createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
      primary: {
        main: '#2563eb',
      },
      secondary: {
        main: '#64748b',
      },
      success: {
        main: '#10b981',
      },
      warning: {
        main: '#f59e0b',
      },
      error: {
        main: '#ef4444',
      },
      info: {
        main: '#3b82f6',
      },
      background: {
        default: darkMode ? '#0f172a' : '#f9fafb',
        paper: darkMode ? '#1e293b' : '#ffffff',
      },
      text: {
        primary: darkMode ? '#f1f5f9' : '#1f2937',
        secondary: darkMode ? '#94a3b8' : '#6b7280',
      },
    },
    typography: {
      fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", sans-serif',
      h1: {
        fontSize: '2.25rem',
        fontWeight: 700,
        lineHeight: 1.25,
      },
      h2: {
        fontSize: '1.875rem',
        fontWeight: 600,
        lineHeight: 1.25,
      },
      h3: {
        fontSize: '1.5rem',
        fontWeight: 600,
        lineHeight: 1.25,
      },
      h4: {
        fontSize: '1.25rem',
        fontWeight: 600,
        lineHeight: 1.4,
      },
      h5: {
        fontSize: '1.125rem',
        fontWeight: 600,
        lineHeight: 1.4,
      },
      h6: {
        fontSize: '1rem',
        fontWeight: 600,
        lineHeight: 1.4,
      },
      body1: {
        fontSize: '1rem',
        lineHeight: 1.5,
      },
      body2: {
        fontSize: '0.875rem',
        lineHeight: 1.5,
      },
    },
    shape: {
      borderRadius: 8,
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            fontWeight: 500,
            borderRadius: '8px',
            padding: '8px 16px',
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: '12px',
            boxShadow: darkMode
              ? '0 1px 3px 0 rgba(0, 0, 0, 0.3), 0 1px 2px 0 rgba(0, 0, 0, 0.2)'
              : '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
          },
        },
      },
    },
  });

  const handleToggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  // Placeholder components for remaining modules
  const Manufacturing = () => (
    <div style={{ padding: 24 }}>
      <h1>Módulo de Manufatura</h1>
      <p>Sistema de controle de produção e manufatura de palmilhas e órteses.</p>
    </div>
  );

  const Engineering = () => (
    <div style={{ padding: 24 }}>
      <h1>Módulo de Engenharia</h1>
      <p>Design e modelagem 3D avançada de produtos ortopédicos.</p>
    </div>
  );

  const Analytics = () => (
    <div style={{ padding: 24 }}>
      <h1>Módulo de Analytics</h1>
      <p>Análise de dados e relatórios gerenciais.</p>
    </div>
  );

  const Settings = () => (
    <div style={{ padding: 24 }}>
      <h1>Configurações</h1>
      <p>Configurações do sistema e preferências do usuário.</p>
    </div>
  );

  return (
    <SimpleErrorBoundary>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Router>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<div>Login Page</div>} />

            {/* Protected Routes with Layout */}
            <Route
              path="/*"
              element={
                <MainLayout darkMode={darkMode} onToggleDarkMode={handleToggleDarkMode}>
                  <Routes>
                    <Route path="/" element={<Navigate to="/dashboard" replace />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/library" element={<Library />} />
                    <Route path="/patients" element={<Patients />} />
                    <Route path="/medical-analysis" element={<MedicalAnalysis />} />
                    <Route path="/manufacturing" element={<Production />} />
                    <Route path="/engineering" element={<Engineering />} />
                    <Route path="/analytics" element={<Analytics />} />
                    <Route path="/settings" element={<Settings />} />

                    {/* Legacy Routes */}
                    <Route path="/technical-insole" element={<TechnicalInsolePage />} />
                    <Route path="/techfeet-designer" element={<TechFeetDesignerPage />} />
                    <Route path="/realistic-insoles" element={<RealisticInsoles />} />

                    {/* 404 */}
                    <Route path="*" element={<Navigate to="/dashboard" replace />} />
                  </Routes>
                </MainLayout>
              }
            />
          </Routes>
        </Router>
      </ThemeProvider>
    </SimpleErrorBoundary>
  );
}

export default App;