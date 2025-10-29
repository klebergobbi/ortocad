import React, { useState } from 'react';
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
  Container,
  InputAdornment,
  IconButton,
  FormControlLabel,
  Checkbox,
} from '@mui/material';
import {
  Email as EmailIcon,
  Lock as LockIcon,
  Visibility,
  VisibilityOff,
  Login as LoginIcon,
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../../store';
import { loginStart, loginSuccess, loginFailure } from '../../store/authSlice';
import AuthService from '../../services/authService';

interface LoginProps {
  onLoginSuccess: () => void;
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.auth);
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });
  const [showPassword, setShowPassword] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'rememberMe' ? checked : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.email || !formData.password) {
      dispatch(loginFailure('Por favor, preencha todos os campos'));
      return;
    }

    dispatch(loginStart());
    
    try {
      const response = await AuthService.login({
        email: formData.email,
        password: formData.password,
      });
      
      dispatch(loginSuccess({
        user: response.user,
        token: response.access_token,
      }));
      
      onLoginSuccess();
    } catch (error: any) {
      dispatch(loginFailure(
        error.response?.data?.message || 'Erro ao fazer login. Verifique suas credenciais.'
      ));
    }
  };

  // Demo login function
  const handleDemoLogin = () => {
    dispatch(loginStart());
    
    // Simulate API call
    setTimeout(() => {
      dispatch(loginSuccess({
        user: {
          id: 'demo-user',
          email: 'demo@ortocad.com',
          name: 'Usuário Demo',
          role: 'professional',
          permissions: ['read', 'write', 'design', 'export'],
          isActive: true,
          lastLoginAt: new Date().toISOString(),
        },
        token: 'demo-token-' + Date.now(),
      }));
      
      onLoginSuccess();
    }, 1000);
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 8 }}>
      <Paper elevation={8} sx={{ p: 4, borderRadius: 3 }}>
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography variant="h3" component="h1" gutterBottom sx={{ 
            fontWeight: 700,
            background: 'linear-gradient(135deg, #2563eb 0%, #1e40af 100%)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            OrtoCAD
          </Typography>
          <Typography variant="h6" color="text.secondary">
            Sistema Completo de Design Ortopédico
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Acesso direto a todos os módulos CAD/CAM
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 3 }}>
          <TextField
            fullWidth
            label="Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleInputChange}
            margin="normal"
            required
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <EmailIcon color="action" />
                </InputAdornment>
              ),
            }}
            sx={{ mb: 2 }}
          />

          <TextField
            fullWidth
            label="Senha"
            name="password"
            type={showPassword ? 'text' : 'password'}
            value={formData.password}
            onChange={handleInputChange}
            margin="normal"
            required
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LockIcon color="action" />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowPassword(!showPassword)}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
            sx={{ mb: 2 }}
          />

          <FormControlLabel
            control={
              <Checkbox
                name="rememberMe"
                checked={formData.rememberMe}
                onChange={handleInputChange}
                color="primary"
              />
            }
            label="Lembrar de mim"
            sx={{ mb: 3 }}
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={isLoading}
            startIcon={isLoading ? <CircularProgress size={20} /> : <LoginIcon />}
            sx={{
              py: 1.5,
              mb: 2,
              background: 'linear-gradient(135deg, #2563eb 0%, #1e40af 100%)',
              '&:hover': {
                background: 'linear-gradient(135deg, #1d4ed8 0%, #1e3a8a 100%)',
              },
            }}
          >
            {isLoading ? 'Entrando...' : 'Entrar no Sistema'}
          </Button>

          <Button
            fullWidth
            variant="outlined"
            size="large"
            onClick={handleDemoLogin}
            disabled={isLoading}
            sx={{ py: 1.5, mb: 3 }}
          >
            Acesso Demo (Teste Rápido)
          </Button>
        </Box>

        <Box sx={{ textAlign: 'center', mt: 3, p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
          <Typography variant="h6" gutterBottom color="primary">
            🚀 Sistema SaaS Completo
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            <strong>10 Módulos Integrados:</strong><br/>
            • Editor 3D Avançado • Sistema CAM/CNC<br/>
            • Gestão de Pacientes • Biblioteca de Correções<br/>
            • Controle de Qualidade • IA Assistente<br/>
            • Análise de Desgaste • Designer Terapêutico<br/>
            • Import/Export • Templates de Calçados
          </Typography>
          
          <Typography variant="caption" display="block" sx={{ mt: 2 }}>
            <strong>Credenciais Demo:</strong> demo@ortocad.com / demo123<br/>
            <strong>Admin:</strong> admin@ortocad.com / admin123
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
};

export default Login;