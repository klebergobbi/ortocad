import { 
  AppBar, 
  Toolbar, 
  Typography, 
  IconButton,
  Box,
  Container,
  Card,
  CardContent,
  Button,
  Grid,
  LinearProgress
} from '@mui/material'
import { 
  ArrowBack,
  CameraAlt,
  Stop,
  Refresh
} from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import { useState } from 'react'

const ScanModule = () => {
  const navigate = useNavigate()
  const [scanning, setScanning] = useState(false)
  const [progress, setProgress] = useState(0)

  const startScan = () => {
    setScanning(true)
    setProgress(0)
    
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          setScanning(false)
          return 100
        }
        return prev + 10
      })
    }, 500)
  }

  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="static">
        <Toolbar>
          <IconButton
            edge="start"
            color="inherit"
            onClick={() => navigate('/')}
            sx={{ mr: 2 }}
          >
            <ArrowBack />
          </IconButton>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Módulo de Escaneamento 3D
          </Typography>
        </Toolbar>
      </AppBar>
      
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Card>
              <CardContent sx={{ textAlign: 'center', p: 4 }}>
                <Typography variant="h4" gutterBottom>
                  Scanner de Pé Pronto
                </Typography>
                <Typography variant="body1" color="textSecondary" paragraph>
                  Posicione o pé na plataforma de escaneamento e clique em iniciar
                </Typography>
                
                {scanning && (
                  <Box sx={{ width: '100%', mt: 3, mb: 3 }}>
                    <LinearProgress variant="determinate" value={progress} />
                    <Typography variant="body2" sx={{ mt: 1 }}>
                      Escaneando... {progress}%
                    </Typography>
                  </Box>
                )}
                
                <Box sx={{ mt: 4 }}>
                  {!scanning ? (
                    <Button
                      variant="contained"
                      size="large"
                      startIcon={<CameraAlt />}
                      onClick={startScan}
                      sx={{ mr: 2 }}
                    >
                      Iniciar Escaneamento
                    </Button>
                  ) : (
                    <Button
                      variant="outlined"
                      size="large"
                      startIcon={<Stop />}
                      onClick={() => setScanning(false)}
                      sx={{ mr: 2 }}
                    >
                      Parar Escaneamento
                    </Button>
                  )}
                  
                  <Button
                    variant="outlined"
                    size="large"
                    startIcon={<Refresh />}
                    disabled={scanning}
                  >
                    Reiniciar
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </Box>
  )
}

export default ScanModule