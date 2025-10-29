import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Switch,
  FormControlLabel,
  TextField,
  Button,
  Divider,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Slider,
  Alert,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton
} from '@mui/material';
import {
  Settings,
  ExpandMore,
  Folder,
  Language,
  Palette,
  Security,
  Build,
  Cloud,
  Notifications,
  Restore,
  Save,
  Delete
} from '@mui/icons-material';

interface SettingsPanelProps {}

interface AppSettings {
  general: {
    language: string;
    theme: 'light' | 'dark' | 'auto';
    autoSave: boolean;
    autoSaveInterval: number;
    defaultUnits: 'mm' | 'inch';
  };
  workspace: {
    gridVisible: boolean;
    gridSize: number;
    backgroundGradient: boolean;
    autoRotate: boolean;
    cameraSpeed: number;
  };
  manufacturing: {
    defaultMaterial: string;
    safetyChecks: boolean;
    simulationQuality: 'low' | 'medium' | 'high';
    toolLibraryPath: string;
    gcodeOutputPath: string;
  };
  analysis: {
    autoAnalysis: boolean;
    pressureMapping: boolean;
    symmetryThreshold: number;
    qualityThreshold: number;
  };
  security: {
    encryptProjects: boolean;
    backupFrequency: 'daily' | 'weekly' | 'monthly';
    retainBackups: number;
    hipaaCompliant: boolean;
  };
  advanced: {
    debugMode: boolean;
    performanceMonitoring: boolean;
    experimentalFeatures: boolean;
    maxMemoryUsage: number;
  };
}

const defaultSettings: AppSettings = {
  general: {
    language: 'en-US',
    theme: 'light',
    autoSave: true,
    autoSaveInterval: 5,
    defaultUnits: 'mm'
  },
  workspace: {
    gridVisible: true,
    gridSize: 10,
    backgroundGradient: true,
    autoRotate: false,
    cameraSpeed: 1.0
  },
  manufacturing: {
    defaultMaterial: 'EVA',
    safetyChecks: true,
    simulationQuality: 'medium',
    toolLibraryPath: './tools/',
    gcodeOutputPath: './output/'
  },
  analysis: {
    autoAnalysis: true,
    pressureMapping: true,
    symmetryThreshold: 0.1,
    qualityThreshold: 0.7
  },
  security: {
    encryptProjects: true,
    backupFrequency: 'daily',
    retainBackups: 30,
    hipaaCompliant: true
  },
  advanced: {
    debugMode: false,
    performanceMonitoring: true,
    experimentalFeatures: false,
    maxMemoryUsage: 4096
  }
};

const SettingsPanel: React.FC<SettingsPanelProps> = () => {
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [hasChanges, setHasChanges] = useState(false);
  const [savedNotification, setSavedNotification] = useState(false);

  const updateSetting = (category: keyof AppSettings, key: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: value
      }
    }));
    setHasChanges(true);
  };

  const saveSettings = () => {
    // In real implementation, would save to file/database
    localStorage.setItem('orthofoot-settings', JSON.stringify(settings));
    setHasChanges(false);
    setSavedNotification(true);
    setTimeout(() => setSavedNotification(false), 3000);
  };

  const resetSettings = () => {
    setSettings(defaultSettings);
    setHasChanges(true);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5">
          Application Settings
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<Restore />}
            onClick={resetSettings}
          >
            Reset to Defaults
          </Button>
          <Button
            variant="contained"
            startIcon={<Save />}
            onClick={saveSettings}
            disabled={!hasChanges}
          >
            Save Settings
          </Button>
        </Box>
      </Box>

      {savedNotification && (
        <Alert severity="success" sx={{ mb: 3 }}>
          Settings saved successfully!
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12}>
          {/* General Settings */}
          <Accordion defaultExpanded>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Settings sx={{ mr: 1 }} />
                <Typography variant="h6">General</Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Language</InputLabel>
                    <Select
                      value={settings.general.language}
                      onChange={(e) => updateSetting('general', 'language', e.target.value)}
                      label="Language"
                    >
                      <MenuItem value="en-US">English (US)</MenuItem>
                      <MenuItem value="pt-BR">Português (Brasil)</MenuItem>
                      <MenuItem value="es-ES">Español</MenuItem>
                      <MenuItem value="fr-FR">Français</MenuItem>
                      <MenuItem value="de-DE">Deutsch</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Theme</InputLabel>
                    <Select
                      value={settings.general.theme}
                      onChange={(e) => updateSetting('general', 'theme', e.target.value)}
                      label="Theme"
                    >
                      <MenuItem value="light">Light</MenuItem>
                      <MenuItem value="dark">Dark</MenuItem>
                      <MenuItem value="auto">Auto (System)</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.general.autoSave}
                        onChange={(e) => updateSetting('general', 'autoSave', e.target.checked)}
                      />
                    }
                    label="Enable Auto-Save"
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <Typography gutterBottom>Auto-Save Interval (minutes)</Typography>
                  <Slider
                    value={settings.general.autoSaveInterval}
                    onChange={(e, value) => updateSetting('general', 'autoSaveInterval', value)}
                    min={1}
                    max={30}
                    step={1}
                    marks
                    valueLabelDisplay="auto"
                    disabled={!settings.general.autoSave}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Default Units</InputLabel>
                    <Select
                      value={settings.general.defaultUnits}
                      onChange={(e) => updateSetting('general', 'defaultUnits', e.target.value)}
                      label="Default Units"
                    >
                      <MenuItem value="mm">Millimeters</MenuItem>
                      <MenuItem value="inch">Inches</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>

          {/* 3D Workspace Settings */}
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Palette sx={{ mr: 1 }} />
                <Typography variant="h6">3D Workspace</Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.workspace.gridVisible}
                        onChange={(e) => updateSetting('workspace', 'gridVisible', e.target.checked)}
                      />
                    }
                    label="Show Grid"
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.workspace.backgroundGradient}
                        onChange={(e) => updateSetting('workspace', 'backgroundGradient', e.target.checked)}
                      />
                    }
                    label="Background Gradient"
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <Typography gutterBottom>Grid Size (mm)</Typography>
                  <Slider
                    value={settings.workspace.gridSize}
                    onChange={(e, value) => updateSetting('workspace', 'gridSize', value)}
                    min={5}
                    max={50}
                    step={5}
                    marks
                    valueLabelDisplay="auto"
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <Typography gutterBottom>Camera Speed</Typography>
                  <Slider
                    value={settings.workspace.cameraSpeed}
                    onChange={(e, value) => updateSetting('workspace', 'cameraSpeed', value)}
                    min={0.1}
                    max={3.0}
                    step={0.1}
                    marks={[
                      { value: 0.1, label: 'Slow' },
                      { value: 1.0, label: 'Normal' },
                      { value: 3.0, label: 'Fast' }
                    ]}
                    valueLabelDisplay="auto"
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.workspace.autoRotate}
                        onChange={(e) => updateSetting('workspace', 'autoRotate', e.target.checked)}
                      />
                    }
                    label="Auto-Rotate Camera"
                  />
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>

          {/* Manufacturing Settings */}
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Build sx={{ mr: 1 }} />
                <Typography variant="h6">Manufacturing</Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Default Material</InputLabel>
                    <Select
                      value={settings.manufacturing.defaultMaterial}
                      onChange={(e) => updateSetting('manufacturing', 'defaultMaterial', e.target.value)}
                      label="Default Material"
                    >
                      <MenuItem value="EVA">EVA Foam</MenuItem>
                      <MenuItem value="TPU">TPU</MenuItem>
                      <MenuItem value="Cork">Cork</MenuItem>
                      <MenuItem value="Carbon_Fiber">Carbon Fiber</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Simulation Quality</InputLabel>
                    <Select
                      value={settings.manufacturing.simulationQuality}
                      onChange={(e) => updateSetting('manufacturing', 'simulationQuality', e.target.value)}
                      label="Simulation Quality"
                    >
                      <MenuItem value="low">Low (Fast)</MenuItem>
                      <MenuItem value="medium">Medium</MenuItem>
                      <MenuItem value="high">High (Accurate)</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Tool Library Path"
                    value={settings.manufacturing.toolLibraryPath}
                    onChange={(e) => updateSetting('manufacturing', 'toolLibraryPath', e.target.value)}
                    InputProps={{
                      endAdornment: (
                        <IconButton>
                          <Folder />
                        </IconButton>
                      )
                    }}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="G-Code Output Path"
                    value={settings.manufacturing.gcodeOutputPath}
                    onChange={(e) => updateSetting('manufacturing', 'gcodeOutputPath', e.target.value)}
                    InputProps={{
                      endAdornment: (
                        <IconButton>
                          <Folder />
                        </IconButton>
                      )
                    }}
                  />
                </Grid>

                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.manufacturing.safetyChecks}
                        onChange={(e) => updateSetting('manufacturing', 'safetyChecks', e.target.checked)}
                      />
                    }
                    label="Enable Safety Checks (Recommended)"
                  />
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>

          {/* Analysis Settings */}
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Language sx={{ mr: 1 }} />
                <Typography variant="h6">Analysis</Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.analysis.autoAnalysis}
                        onChange={(e) => updateSetting('analysis', 'autoAnalysis', e.target.checked)}
                      />
                    }
                    label="Auto-Run Analysis on Import"
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.analysis.pressureMapping}
                        onChange={(e) => updateSetting('analysis', 'pressureMapping', e.target.checked)}
                      />
                    }
                    label="Generate Pressure Maps"
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <Typography gutterBottom>Symmetry Threshold</Typography>
                  <Slider
                    value={settings.analysis.symmetryThreshold}
                    onChange={(e, value) => updateSetting('analysis', 'symmetryThreshold', value)}
                    min={0.05}
                    max={0.3}
                    step={0.01}
                    valueLabelDisplay="auto"
                    valueLabelFormat={(value) => `${(value * 100).toFixed(0)}%`}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <Typography gutterBottom>Quality Threshold</Typography>
                  <Slider
                    value={settings.analysis.qualityThreshold}
                    onChange={(e, value) => updateSetting('analysis', 'qualityThreshold', value)}
                    min={0.3}
                    max={0.9}
                    step={0.05}
                    valueLabelDisplay="auto"
                    valueLabelFormat={(value) => `${(value * 100).toFixed(0)}%`}
                  />
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>

          {/* Security & Privacy Settings */}
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Security sx={{ mr: 1 }} />
                <Typography variant="h6">Security & Privacy</Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.security.encryptProjects}
                        onChange={(e) => updateSetting('security', 'encryptProjects', e.target.checked)}
                      />
                    }
                    label="Encrypt Project Files"
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.security.hipaaCompliant}
                        onChange={(e) => updateSetting('security', 'hipaaCompliant', e.target.checked)}
                      />
                    }
                    label="HIPAA Compliant Mode"
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Backup Frequency</InputLabel>
                    <Select
                      value={settings.security.backupFrequency}
                      onChange={(e) => updateSetting('security', 'backupFrequency', e.target.value)}
                      label="Backup Frequency"
                    >
                      <MenuItem value="daily">Daily</MenuItem>
                      <MenuItem value="weekly">Weekly</MenuItem>
                      <MenuItem value="monthly">Monthly</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Typography gutterBottom>Retain Backups (days)</Typography>
                  <Slider
                    value={settings.security.retainBackups}
                    onChange={(e, value) => updateSetting('security', 'retainBackups', value)}
                    min={7}
                    max={365}
                    step={7}
                    marks={[
                      { value: 7, label: '1 week' },
                      { value: 30, label: '1 month' },
                      { value: 90, label: '3 months' },
                      { value: 365, label: '1 year' }
                    ]}
                    valueLabelDisplay="auto"
                  />
                </Grid>
              </Grid>

              <Alert severity="info" sx={{ mt: 2 }}>
                HIPAA compliant mode enables additional security measures for handling patient data.
                Ensure your organization's policies are followed.
              </Alert>
            </AccordionDetails>
          </Accordion>

          {/* Advanced Settings */}
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Build sx={{ mr: 1 }} />
                <Typography variant="h6">Advanced</Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={3}>
                <Grid item xs={12} md={4}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.advanced.debugMode}
                        onChange={(e) => updateSetting('advanced', 'debugMode', e.target.checked)}
                      />
                    }
                    label="Debug Mode"
                  />
                </Grid>

                <Grid item xs={12} md={4}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.advanced.performanceMonitoring}
                        onChange={(e) => updateSetting('advanced', 'performanceMonitoring', e.target.checked)}
                      />
                    }
                    label="Performance Monitoring"
                  />
                </Grid>

                <Grid item xs={12} md={4}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.advanced.experimentalFeatures}
                        onChange={(e) => updateSetting('advanced', 'experimentalFeatures', e.target.checked)}
                      />
                    }
                    label="Experimental Features"
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <Typography gutterBottom>Max Memory Usage (MB)</Typography>
                  <Slider
                    value={settings.advanced.maxMemoryUsage}
                    onChange={(e, value) => updateSetting('advanced', 'maxMemoryUsage', value)}
                    min={1024}
                    max={16384}
                    step={256}
                    marks={[
                      { value: 1024, label: '1GB' },
                      { value: 4096, label: '4GB' },
                      { value: 8192, label: '8GB' },
                      { value: 16384, label: '16GB' }
                    ]}
                    valueLabelDisplay="auto"
                    valueLabelFormat={(value) => `${(value / 1024).toFixed(1)}GB`}
                  />
                </Grid>
              </Grid>

              <Alert severity="warning" sx={{ mt: 2 }}>
                Advanced settings should only be modified by experienced users. Incorrect settings may affect performance or stability.
              </Alert>
            </AccordionDetails>
          </Accordion>
        </Grid>

        {/* System Information */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                System Information
              </Typography>
              
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <List dense>
                    <ListItem>
                      <ListItemText primary="Version" secondary="1.0.0" />
                    </ListItem>
                    <ListItem>
                      <ListItemText primary="Build" secondary="2024.08.001" />
                    </ListItem>
                    <ListItem>
                      <ListItemText primary="Platform" secondary={navigator.platform} />
                    </ListItem>
                  </List>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <List dense>
                    <ListItem>
                      <ListItemText primary="Memory Usage" secondary="245 MB / 4 GB" />
                    </ListItem>
                    <ListItem>
                      <ListItemText primary="Graphics Renderer" secondary="WebGL 2.0" />
                    </ListItem>
                    <ListItem>
                      <ListItemText primary="License" secondary="Professional" />
                    </ListItem>
                  </List>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default SettingsPanel;