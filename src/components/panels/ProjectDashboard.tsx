import React from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent
} from '@mui/material';

const ProjectDashboard: React.FC = () => {
  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Project Dashboard
      </Typography>
      
      <Paper sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="body1">
          Project dashboard component - would show recent projects, statistics, etc.
        </Typography>
      </Paper>
    </Box>
  );
};

export default ProjectDashboard;