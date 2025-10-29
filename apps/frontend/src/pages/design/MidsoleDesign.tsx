import {
  Box,
  Typography,
  Button,
  Paper,
  Card,
  CardContent,
} from '@mui/material';

export default function MidsoleDesign() {
  return (
    <Box>
      <Typography variant='h4' gutterBottom>
        Design de Entressolas
      </Typography>
      
      <Card>
        <CardContent>
          <Typography variant='h6' gutterBottom>
            Design Rápido de Entressolas
          </Typography>
          <Typography variant='body1' color='textSecondary' paragraph>
            O módulo de design de entressolas permitirá a criação rápida 
            de entressolas personalizadas em menos de 2 minutos.
          </Typography>
          <Typography variant='body2' color='textSecondary'>
            Funcionalidades planejadas:
          </Typography>
          <ul>
            <li>Conversão automática de fôrma para entressola</li>
            <li>Controle de espessuras (calcanhar, meio-pé, antepé)</li>
            <li>Gradientes suaves entre zonas</li>
            <li>Padrões de amortecimento (honeycomb, ondas, geometrias customizadas)</li>
            <li>Zonas de diferentes densidades</li>
            <li>Otimização para produção</li>
            <li>Análise de material necessário</li>
            <li>Orientação ideal para impressão</li>
          </ul>
        </CardContent>
      </Card>
    </Box>
  );
}