import React, { useState, useCallback, useEffect } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Paper,
  Tabs,
  Tab,
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert,
  LinearProgress,
  Chip,
  Divider
} from '@mui/material';
import {
  FileUpload,
  Person,
  Build,
  Assessment,
  Print,
  Settings,
  Help
} from '@mui/icons-material';

// Import all our core modules
import { FootModelImporter } from '../core/file-handlers/FootModelImporter';
import { ShoeTemplateLibrary } from '../data/shoe-templates/ShoeTemplateLibrary';
import { CorrectionLibrary } from '../data/correction-library/CorrectionLibrary';
import { MeshProcessor } from '../core/mesh-processing/MeshProcessor';
import { CorrectionApplicator } from '../core/cad-operations/CorrectionApplicator';
import { GCodeGenerator } from '../core/gcode-generator/GCodeGenerator';
import { MachiningSimulator } from '../core/gcode-generator/MachiningSimulator';
import InsoleEditor from './3d-viewer/InsoleEditor';

// Import types
import {
  Project,
  PatientData,
  FootModel3D,
  InsoleDesign,
  CorrectionTemplate,
  CorrectionParameters,
  ShoeTemplate,
  MachiningStrategy,
  MaterialType,
  ProjectStatus
} from '../types/orthopedic';

// Individual panels
import PatientManagementPanel from './panels/PatientManagementPanel';
import ProjectDashboard from './panels/ProjectDashboard';
import AnalysisPanel from './panels/AnalysisPanel';
import ManufacturingPanel from './panels/ManufacturingPanel';
import SettingsPanel from './panels/SettingsPanel';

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
      id={`main-tabpanel-${index}`}
      aria-labelledby={`main-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

const OrthoFootApp: React.FC = () => {
  // Core state
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [currentPatient, setCurrentPatient] = useState<PatientData | null>(null);
  const [leftFootModel, setLeftFootModel] = useState<FootModel3D | null>(null);
  const [rightFootModel, setRightFootModel] = useState<FootModel3D | null>(null);
  const [currentDesign, setCurrentDesign] = useState<InsoleDesign | null>(null);
  
  // UI state
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [notification, setNotification] = useState<{
    open: boolean;
    message: string;
    severity: 'error' | 'warning' | 'info' | 'success';
  }>({
    open: false,
    message: '',
    severity: 'info'
  });

  // Core modules instances
  const [footModelImporter] = useState(() => new FootModelImporter());
  const [shoeTemplateLibrary] = useState(() => new ShoeTemplateLibrary());
  const [correctionLibrary] = useState(() => new CorrectionLibrary());
  const [meshProcessor] = useState(() => new MeshProcessor());
  const [correctionApplicator] = useState(() => new CorrectionApplicator());
  const [gCodeGenerator] = useState(() => new GCodeGenerator({
    machineType: 'router',
    workArea: { x: 300, y: 300, z: 100 },
    units: 'mm',
    safeHeight: 5,
    homePosition: { x: 0, y: 0, z: 0 } as any,
    postProcessor: 'generic'
  }));
  const [machiningSimulator] = useState(() => new MachiningSimulator());

  // Project management
  const createNewProject = useCallback((patient: PatientData) => {
    const newProject: Project = {
      id: `project_${Date.now()}`,
      name: `${patient.name} - ${new Date().toLocaleDateString()}`,
      patient,
      createdDate: new Date(),
      lastModified: new Date(),
      status: ProjectStatus.DRAFT,
      version: '1.0.0'
    };

    setCurrentProject(newProject);
    setCurrentPatient(patient);
    showNotification('New project created successfully', 'success');
  }, []);

  const loadProject = useCallback((project: Project) => {
    setCurrentProject(project);
    setCurrentPatient(project.patient);
    setLeftFootModel(project.leftFoot?.originalScan || null);
    setRightFootModel(project.rightFoot?.originalScan || null);
    setCurrentDesign(project.leftFoot?.currentDesign || project.rightFoot?.currentDesign || null);
    showNotification('Project loaded successfully', 'success');
  }, []);

  // File import handling
  const handleFileImport = useCallback(async (files: FileList) => {
    if (files.length === 0) return;

    setLoading(true);
    setProgress(0);

    try {
      const file = files[0];
      const filePath = file.name; // In real implementation, would be actual file path

      // Import foot model
      setProgress(25);
      const footModel = await footModelImporter.importModel(filePath, currentPatient?.id);
      
      // Process and analyze
      setProgress(50);
      const processedModel = meshProcessor.cleanMesh(footModel as any);
      const analysis = meshProcessor.analyzeGeometry(processedModel);
      
      setProgress(75);
      
      // Determine which foot (left/right) and update state
      if (footModel.metadata.footSide === 'left') {
        setLeftFootModel(footModel);
      } else {
        setRightFootModel(footModel);
      }

      setProgress(100);
      showNotification(`${footModel.metadata.footSide} foot model imported successfully`, 'success');
      
    } catch (error) {
      console.error('Import failed:', error);
      showNotification(`Import failed: ${error}`, 'error');
    } finally {
      setLoading(false);
      setProgress(0);
    }
  }, [currentPatient, footModelImporter, meshProcessor]);

  // Design operations
  const handleApplyCorrection = useCallback((
    template: CorrectionTemplate,
    parameters: CorrectionParameters
  ) => {
    if (!currentDesign) return;

    try {
      const updatedDesign = correctionApplicator.applyCorrection(
        currentDesign.geometry,
        template,
        parameters
      );
      
      setCurrentDesign({
        ...currentDesign,
        geometry: updatedDesign
      });

      showNotification(`Applied ${template.name} correction`, 'success');
    } catch (error) {
      showNotification(`Failed to apply correction: ${error}`, 'error');
    }
  }, [currentDesign, correctionApplicator]);

  // Manufacturing operations
  const generateGCode = useCallback(async (
    geometry: THREE.BufferGeometry,
    strategy: MachiningStrategy,
    material: MaterialType
  ) => {
    setLoading(true);
    try {
      // First simulate the machining process
      const simulationResult = machiningSimulator.simulateToolpath([], {
        type: material,
        dimensions: { x: 100, y: 20, z: 250 } as any,
        position: { x: 0, y: 0, z: 0 } as any,
        density: 0.5,
        hardness: 40
      }, strategy);

      if (!simulationResult.success) {
        showNotification('Machining simulation failed - check for collisions', 'error');
        return;
      }

      // Generate G-Code
      const gcode = gCodeGenerator.generateGCode(geometry, strategy, material);
      
      // In real implementation, would save to file
      console.log('Generated G-Code:', gcode);
      
      showNotification(`G-Code generated successfully (${simulationResult.totalMachiningTime.toFixed(1)}s estimated time)`, 'success');
    } catch (error) {
      showNotification(`G-Code generation failed: ${error}`, 'error');
    } finally {
      setLoading(false);
    }
  }, [gCodeGenerator, machiningSimulator]);

  // UI helpers
  const showNotification = useCallback((message: string, severity: 'error' | 'warning' | 'info' | 'success') => {
    setNotification({
      open: true,
      message,
      severity
    });
  }, []);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  // Drag and drop file handling
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileImport(files);
    }
  }, [handleFileImport]);

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Top App Bar */}
      <AppBar position="static" color="primary">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            OrthoFoot 3D - Professional Insole Design System
          </Typography>
          
          {/* Project Status Indicator */}
          {currentProject && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Chip
                label={currentProject.status}
                color={currentProject.status === ProjectStatus.COMPLETED ? 'success' : 'default'}
                size="small"
              />
              <Typography variant="body2">
                {currentProject.name}
              </Typography>
            </Box>
          )}

          <Button color="inherit" startIcon={<Help />}>
            Help
          </Button>
        </Toolbar>
        
        {/* Progress bar for loading operations */}
        {loading && (
          <LinearProgress 
            variant={progress > 0 ? 'determinate' : 'indeterminate'} 
            value={progress}
          />
        )}
      </AppBar>

      {/* Main Content Area */}
      <Container maxWidth={false} sx={{ flex: 1, display: 'flex', flexDirection: 'column', py: 2 }}>
        {!currentProject ? (
          // Welcome/Project Selection Screen
          <Paper 
            sx={{ 
              flex: 1, 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center', 
              justifyContent: 'center',
              p: 4,
              border: '2px dashed',
              borderColor: 'primary.main',
              backgroundColor: 'background.paper'
            }}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          >
            <Typography variant="h4" gutterBottom>
              Welcome to OrthoFoot 3D
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 4, textAlign: 'center' }}>
              Professional CAD/CAM system for custom orthopedic insoles
            </Typography>

            <Box sx={{ display: 'flex', gap: 2, mb: 4 }}>
              <Button
                variant="contained"
                size="large"
                startIcon={<Person />}
                onClick={() => setActiveTab(0)}
              >
                New Patient
              </Button>
              <Button
                variant="outlined"
                size="large"
                startIcon={<FileUpload />}
              >
                Load Project
              </Button>
            </Box>

            <Typography variant="body2" color="text.secondary">
              Drag and drop 3D scan files (STL, PLY, OBJ) to import
            </Typography>
          </Paper>
        ) : (
          // Main Application Interface
          <>
            {/* Navigation Tabs */}
            <Paper sx={{ mb: 2 }}>
              <Tabs value={activeTab} onChange={handleTabChange}>
                <Tab icon={<Person />} label="Patient" />
                <Tab icon={<FileUpload />} label="Import & Scan" />
                <Tab icon={<Build />} label="Design" />
                <Tab icon={<Assessment />} label="Analysis" />
                <Tab icon={<Print />} label="Manufacturing" />
                <Tab icon={<Settings />} label="Settings" />
              </Tabs>
            </Paper>

            {/* Tab Content */}
            <TabPanel value={activeTab} index={0}>
              <PatientManagementPanel
                currentPatient={currentPatient}
                onPatientUpdate={setCurrentPatient}
                onCreateProject={createNewProject}
              />
            </TabPanel>

            <TabPanel value={activeTab} index={1}>
              <Box>
                <Typography variant="h5" gutterBottom>
                  3D Scan Import & Processing
                </Typography>
                
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 3, mb: 3 }}>
                  <Paper sx={{ p: 3 }}>
                    <Typography variant="h6" gutterBottom>
                      Left Foot
                    </Typography>
                    {leftFootModel ? (
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          File: {leftFootModel.metadata.fileName}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Quality: {leftFootModel.metadata.quality}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Vertices: {leftFootModel.vertices.length / 3}
                        </Typography>
                      </Box>
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        No left foot model loaded
                      </Typography>
                    )}
                  </Paper>

                  <Paper sx={{ p: 3 }}>
                    <Typography variant="h6" gutterBottom>
                      Right Foot
                    </Typography>
                    {rightFootModel ? (
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          File: {rightFootModel.metadata.fileName}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Quality: {rightFootModel.metadata.quality}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Vertices: {rightFootModel.vertices.length / 3}
                        </Typography>
                      </Box>
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        No right foot model loaded
                      </Typography>
                    )}
                  </Paper>
                </Box>

                <input
                  type="file"
                  accept=".stl,.ply,.obj"
                  multiple
                  onChange={(e) => e.target.files && handleFileImport(e.target.files)}
                  style={{ display: 'none' }}
                  id="file-input"
                />
                <label htmlFor="file-input">
                  <Button variant="contained" component="span" startIcon={<FileUpload />}>
                    Import 3D Scan
                  </Button>
                </label>
              </Box>
            </TabPanel>

            <TabPanel value={activeTab} index={2}>
              {leftFootModel || rightFootModel ? (
                <InsoleEditor
                  footModel={leftFootModel || rightFootModel!}
                  currentDesign={currentDesign!}
                  onDesignChange={setCurrentDesign}
                  corrections={correctionLibrary.getAllCorrections()}
                  onApplyCorrection={handleApplyCorrection}
                />
              ) : (
                <Paper sx={{ p: 4, textAlign: 'center' }}>
                  <Typography variant="h6" color="text.secondary">
                    Import a 3D foot scan to begin designing
                  </Typography>
                </Paper>
              )}
            </TabPanel>

            <TabPanel value={activeTab} index={3}>
              <AnalysisPanel
                leftFootModel={leftFootModel}
                rightFootModel={rightFootModel}
                currentDesign={currentDesign}
                meshProcessor={meshProcessor}
              />
            </TabPanel>

            <TabPanel value={activeTab} index={4}>
              <ManufacturingPanel
                currentDesign={currentDesign}
                onGenerateGCode={generateGCode}
                machiningSimulator={machiningSimulator}
              />
            </TabPanel>

            <TabPanel value={activeTab} index={5}>
              <SettingsPanel />
            </TabPanel>
          </>
        )}
      </Container>

      {/* Status Bar */}
      <Paper sx={{ px: 2, py: 1 }} elevation={3}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="caption" color="text.secondary">
            {currentProject ? `Project: ${currentProject.name}` : 'No project loaded'}
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <Typography variant="caption" color="text.secondary">
              Status: Ready
            </Typography>
            <Divider orientation="vertical" flexItem />
            <Typography variant="caption" color="text.secondary">
              Version: 1.0.0
            </Typography>
          </Box>
        </Box>
      </Paper>

      {/* Notification Snackbar */}
      <Snackbar
        open={notification.open}
        autoHideDuration={6000}
        onClose={() => setNotification(prev => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={() => setNotification(prev => ({ ...prev, open: false }))}
          severity={notification.severity}
          sx={{ width: '100%' }}
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default OrthoFootApp;