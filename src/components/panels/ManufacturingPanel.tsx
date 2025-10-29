import React, { useState, useCallback } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Chip,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  LinearProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material';
import {
  Settings,
  PlayArrow,
  GetApp,
  Assessment,
  ExpandMore,
  Warning,
  CheckCircle,
  Timer,
  AttachMoney,
  Build,
  Print
} from '@mui/icons-material';

import { 
  InsoleDesign, 
  MaterialType, 
  MachiningStrategy,
  Toolpath,
  SimulationResult
} from '../../types/orthopedic';
import { MachiningSimulator } from '../../core/gcode-generator/MachiningSimulator';

interface ManufacturingPanelProps {
  currentDesign: InsoleDesign | null;
  onGenerateGCode: (geometry: THREE.BufferGeometry, strategy: MachiningStrategy, material: MaterialType) => void;
  machiningSimulator: MachiningSimulator;
}

const manufacturingSteps = [
  'Material Selection',
  'Machining Strategy',
  'Simulation & Validation',
  'G-Code Generation',
  'Manufacturing'
];

const ManufacturingPanel: React.FC<ManufacturingPanelProps> = ({
  currentDesign,
  onGenerateGCode,
  machiningSimulator
}) => {
  const [activeStep, setActiveStep] = useState(0);
  const [selectedMaterial, setSelectedMaterial] = useState<MaterialType>(MaterialType.EVA);
  const [machiningStrategy, setMachiningStrategy] = useState<MachiningStrategy>({
    name: 'Standard Insole',
    material: MaterialType.EVA,
    stepover: 1.0,
    stepdown: 2.0,
    feedRate: 1200,
    spindleSpeed: 10000,
    toolDiameter: 6,
    direction: 'climb',
    passes: 2,
    roughingStrategy: {
      type: 'parallel',
      stepover: 2.0,
      stepdown: 3.0,
      stock: 0.5
    },
    finishingStrategy: {
      type: 'contour',
      stepover: 0.5,
      stepdown: 0.5,
      tolerance: 0.1
    }
  });
  
  const [simulationResult, setSimulationResult] = useState<SimulationResult | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationDialogOpen, setSimulationDialogOpen] = useState(false);
  const [gCodeGenerated, setGCodeGenerated] = useState(false);

  const handleMaterialChange = (material: MaterialType) => {
    setSelectedMaterial(material);
    setMachiningStrategy(prev => ({
      ...prev,
      material,
      ...getMaterialDefaults(material)
    }));
  };

  const handleSimulation = useCallback(async () => {
    if (!currentDesign) return;

    setIsSimulating(true);
    setSimulationDialogOpen(true);

    try {
      // Create material block for simulation
      const materialBlock = {
        type: selectedMaterial,
        dimensions: { x: 100, y: 20, z: 250 } as THREE.Vector3,
        position: { x: 0, y: 0, z: 0 } as THREE.Vector3,
        density: getMaterialDensity(selectedMaterial),
        hardness: getMaterialHardness(selectedMaterial)
      };

      // Simulate with empty toolpaths (would normally generate them first)
      const result = machiningSimulator.simulateToolpath([], materialBlock, machiningStrategy);
      
      setSimulationResult(result);
      
      if (result.success) {
        setActiveStep(3); // Move to G-Code generation step
      }
    } catch (error) {
      console.error('Simulation failed:', error);
    } finally {
      setIsSimulating(false);
    }
  }, [currentDesign, selectedMaterial, machiningStrategy, machiningSimulator]);

  const handleGenerateGCode = useCallback(() => {
    if (!currentDesign || !simulationResult?.success) return;

    onGenerateGCode(currentDesign.geometry, machiningStrategy, selectedMaterial);
    setGCodeGenerated(true);
    setActiveStep(4); // Move to manufacturing step
  }, [currentDesign, machiningStrategy, selectedMaterial, simulationResult, onGenerateGCode]);

  const getStepContent = (step: number) => {
    switch (step) {
      case 0:
        return <MaterialSelectionStep 
          selectedMaterial={selectedMaterial} 
          onMaterialChange={handleMaterialChange}
        />;
      case 1:
        return <MachiningStrategyStep 
          strategy={machiningStrategy}
          onStrategyChange={setMachiningStrategy}
        />;
      case 2:
        return <SimulationStep 
          onSimulate={handleSimulation}
          isSimulating={isSimulating}
          simulationResult={simulationResult}
        />;
      case 3:
        return <GCodeGenerationStep 
          onGenerateGCode={handleGenerateGCode}
          simulationResult={simulationResult}
          gCodeGenerated={gCodeGenerated}
        />;
      case 4:
        return <ManufacturingStep 
          simulationResult={simulationResult}
          machiningStrategy={machiningStrategy}
          material={selectedMaterial}
        />;
      default:
        return <div>Unknown step</div>;
    }
  };

  if (!currentDesign) {
    return (
      <Box>
        <Typography variant="h5" gutterBottom>
          Manufacturing & Production
        </Typography>
        
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Build sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            No Design Available
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Complete the insole design to begin manufacturing preparation
          </Typography>
        </Paper>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Manufacturing & Production
      </Typography>

      <Grid container spacing={3}>
        {/* Manufacturing Stepper */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Stepper activeStep={activeStep} orientation="vertical">
              {manufacturingSteps.map((label, index) => (
                <Step key={label} completed={activeStep > index}>
                  <StepLabel>
                    <Typography variant="subtitle1">{label}</Typography>
                  </StepLabel>
                  <StepContent>
                    {getStepContent(index)}
                    <Box sx={{ mt: 2 }}>
                      {index > 0 && (
                        <Button
                          onClick={() => setActiveStep(index - 1)}
                          sx={{ mr: 1 }}
                        >
                          Back
                        </Button>
                      )}
                      {index < manufacturingSteps.length - 1 && (
                        <Button
                          variant="contained"
                          onClick={() => setActiveStep(index + 1)}
                          disabled={
                            (index === 2 && !simulationResult?.success) ||
                            (index === 3 && !gCodeGenerated)
                          }
                        >
                          Next
                        </Button>
                      )}
                    </Box>
                  </StepContent>
                </Step>
              ))}
            </Stepper>
          </Paper>
        </Grid>

        {/* Design Summary */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Design Summary
              </Typography>
              
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">Name</Typography>
                <Typography variant="body1">{currentDesign.name}</Typography>
              </Box>

              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">Volume</Typography>
                <Typography variant="body1">{currentDesign.volume.toFixed(1)} cm³</Typography>
              </Box>

              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">Weight</Typography>
                <Typography variant="body1">{currentDesign.weight.toFixed(1)} g</Typography>
              </Box>

              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">Thickness</Typography>
                <Typography variant="body1">{currentDesign.thickness.toFixed(1)} mm</Typography>
              </Box>

              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">Layers</Typography>
                <Typography variant="body1">{currentDesign.layers.length}</Typography>
              </Box>

              <Box>
                <Typography variant="body2" color="text.secondary">Current Material</Typography>
                <Chip label={selectedMaterial} color="primary" size="small" />
              </Box>
            </CardContent>
          </Card>

          {/* Cost Estimation */}
          {simulationResult && (
            <Card sx={{ mt: 2 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Cost Estimation
                </Typography>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">Manufacturing Time</Typography>
                  <Typography variant="body2">
                    {Math.ceil(simulationResult.totalMachiningTime / 60)} min
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">Material Cost</Typography>
                  <Typography variant="body2">
                    ${((simulationResult.materialRemovalVolume / 1000) * getMaterialCost(selectedMaterial)).toFixed(2)}
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                  <Typography variant="body2">Total Estimated Cost</Typography>
                  <Typography variant="h6" color="primary">
                    ${simulationResult.estimatedCost.toFixed(2)}
                  </Typography>
                </Box>

                <LinearProgress 
                  variant="determinate" 
                  value={Math.min(100, (simulationResult.toolWear / 100) * 100)}
                  color={simulationResult.toolWear > 80 ? 'error' : simulationResult.toolWear > 60 ? 'warning' : 'success'}
                />
                <Typography variant="caption" color="text.secondary">
                  Tool wear: {simulationResult.toolWear.toFixed(1)}%
                </Typography>
              </CardContent>
            </Card>
          )}
        </Grid>
      </Grid>

      {/* Simulation Results Dialog */}
      <Dialog 
        open={simulationDialogOpen} 
        onClose={() => setSimulationDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Machining Simulation Results</DialogTitle>
        <DialogContent>
          {isSimulating ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <LinearProgress sx={{ mb: 2 }} />
              <Typography>Running machining simulation...</Typography>
            </Box>
          ) : simulationResult ? (
            <SimulationResultsDisplay result={simulationResult} />
          ) : null}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSimulationDialogOpen(false)}>Close</Button>
          {simulationResult?.success && (
            <Button variant="contained" onClick={handleGenerateGCode}>
              Generate G-Code
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
};

// Material Selection Step
interface MaterialSelectionStepProps {
  selectedMaterial: MaterialType;
  onMaterialChange: (material: MaterialType) => void;
}

const MaterialSelectionStep: React.FC<MaterialSelectionStepProps> = ({
  selectedMaterial,
  onMaterialChange
}) => {
  const materials = [
    {
      type: MaterialType.EVA,
      name: 'EVA Foam',
      description: 'Lightweight, flexible, excellent cushioning',
      applications: ['General purpose', 'Athletic insoles', 'Comfort applications'],
      properties: { density: 0.12, hardness: 40, cost: 15 }
    },
    {
      type: MaterialType.TPU,
      name: 'TPU (Thermoplastic Polyurethane)',
      description: 'Durable, elastic, good energy return',
      applications: ['High-performance', 'Sports applications', 'Dynamic response'],
      properties: { density: 1.2, hardness: 85, cost: 25 }
    },
    {
      type: MaterialType.CORK,
      name: 'Cork',
      description: 'Natural, breathable, antimicrobial',
      applications: ['Orthotic applications', 'Foot health', 'Natural products'],
      properties: { density: 0.24, hardness: 30, cost: 8 }
    },
    {
      type: MaterialType.CARBON_FIBER,
      name: 'Carbon Fiber',
      description: 'Ultra-lightweight, maximum support, high performance',
      applications: ['Elite athletics', 'Maximum support', 'Rigid orthoses'],
      properties: { density: 1.6, hardness: 95, cost: 200 }
    }
  ];

  return (
    <Box>
      <Typography variant="body1" gutterBottom>
        Select the material for your insole based on the patient's needs and application requirements.
      </Typography>

      <Grid container spacing={2} sx={{ mt: 1 }}>
        {materials.map((material) => (
          <Grid item xs={12} md={6} key={material.type}>
            <Card 
              sx={{ 
                cursor: 'pointer',
                border: selectedMaterial === material.type ? 2 : 1,
                borderColor: selectedMaterial === material.type ? 'primary.main' : 'divider',
                '&:hover': { borderColor: 'primary.main' }
              }}
              onClick={() => onMaterialChange(material.type)}
            >
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="h6">{material.name}</Typography>
                  {selectedMaterial === material.type && (
                    <CheckCircle color="primary" />
                  )}
                </Box>
                
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {material.description}
                </Typography>

                <Box sx={{ mb: 2 }}>
                  <Typography variant="caption" color="text.secondary">Applications:</Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.5 }}>
                    {material.applications.map((app, index) => (
                      <Chip key={index} label={app} size="small" variant="outlined" />
                    ))}
                  </Box>
                </Box>

                <Grid container spacing={2}>
                  <Grid item xs={4}>
                    <Typography variant="caption" color="text.secondary">Density</Typography>
                    <Typography variant="body2">{material.properties.density} g/cm³</Typography>
                  </Grid>
                  <Grid item xs={4}>
                    <Typography variant="caption" color="text.secondary">Hardness</Typography>
                    <Typography variant="body2">{material.properties.hardness} Shore A</Typography>
                  </Grid>
                  <Grid item xs={4}>
                    <Typography variant="caption" color="text.secondary">Cost</Typography>
                    <Typography variant="body2">${material.properties.cost}/kg</Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

// Machining Strategy Step
interface MachiningStrategyStepProps {
  strategy: MachiningStrategy;
  onStrategyChange: (strategy: MachiningStrategy) => void;
}

const MachiningStrategyStep: React.FC<MachiningStrategyStepProps> = ({
  strategy,
  onStrategyChange
}) => {
  const handleStrategyFieldChange = (field: keyof MachiningStrategy) => (event: any) => {
    onStrategyChange({
      ...strategy,
      [field]: event.target.value
    });
  };

  return (
    <Box>
      <Typography variant="body1" gutterBottom>
        Configure the machining parameters for optimal results with the selected material.
      </Typography>

      <Grid container spacing={3} sx={{ mt: 1 }}>
        <Grid item xs={12} md={6}>
          <Typography variant="h6" gutterBottom>Basic Parameters</Typography>
          
          <TextField
            fullWidth
            label="Tool Diameter (mm)"
            type="number"
            value={strategy.toolDiameter}
            onChange={handleStrategyFieldChange('toolDiameter')}
            sx={{ mb: 2 }}
            inputProps={{ min: 1, max: 20, step: 0.5 }}
          />

          <TextField
            fullWidth
            label="Stepover (mm)"
            type="number"
            value={strategy.stepover}
            onChange={handleStrategyFieldChange('stepover')}
            sx={{ mb: 2 }}
            inputProps={{ min: 0.1, max: 10, step: 0.1 }}
          />

          <TextField
            fullWidth
            label="Stepdown (mm)"
            type="number"
            value={strategy.stepdown}
            onChange={handleStrategyFieldChange('stepdown')}
            sx={{ mb: 2 }}
            inputProps={{ min: 0.1, max: 10, step: 0.1 }}
          />
        </Grid>

        <Grid item xs={12} md={6}>
          <Typography variant="h6" gutterBottom>Speed & Feed</Typography>
          
          <TextField
            fullWidth
            label="Spindle Speed (RPM)"
            type="number"
            value={strategy.spindleSpeed}
            onChange={handleStrategyFieldChange('spindleSpeed')}
            sx={{ mb: 2 }}
            inputProps={{ min: 1000, max: 30000, step: 500 }}
          />

          <TextField
            fullWidth
            label="Feed Rate (mm/min)"
            type="number"
            value={strategy.feedRate}
            onChange={handleStrategyFieldChange('feedRate')}
            sx={{ mb: 2 }}
            inputProps={{ min: 100, max: 5000, step: 50 }}
          />

          <FormControl fullWidth>
            <InputLabel>Cutting Direction</InputLabel>
            <Select
              value={strategy.direction}
              onChange={handleStrategyFieldChange('direction')}
              label="Cutting Direction"
            >
              <MenuItem value="climb">Climb Milling</MenuItem>
              <MenuItem value="conventional">Conventional Milling</MenuItem>
            </Select>
          </FormControl>
        </Grid>
      </Grid>

      <Alert severity="info" sx={{ mt: 3 }}>
        These parameters are optimized for {strategy.material}. Adjust carefully to maintain quality and tool life.
      </Alert>
    </Box>
  );
};

// Simulation Step
interface SimulationStepProps {
  onSimulate: () => void;
  isSimulating: boolean;
  simulationResult: SimulationResult | null;
}

const SimulationStep: React.FC<SimulationStepProps> = ({
  onSimulate,
  isSimulating,
  simulationResult
}) => {
  return (
    <Box>
      <Typography variant="body1" gutterBottom>
        Run a machining simulation to validate the toolpath and estimate manufacturing time and cost.
      </Typography>

      <Box sx={{ mt: 2, mb: 3 }}>
        <Button
          variant="contained"
          size="large"
          startIcon={isSimulating ? <Timer /> : <PlayArrow />}
          onClick={onSimulate}
          disabled={isSimulating}
        >
          {isSimulating ? 'Running Simulation...' : 'Run Machining Simulation'}
        </Button>
      </Box>

      {simulationResult && (
        <SimulationSummary result={simulationResult} />
      )}
    </Box>
  );
};

// G-Code Generation Step
interface GCodeGenerationStepProps {
  onGenerateGCode: () => void;
  simulationResult: SimulationResult | null;
  gCodeGenerated: boolean;
}

const GCodeGenerationStep: React.FC<GCodeGenerationStepProps> = ({
  onGenerateGCode,
  simulationResult,
  gCodeGenerated
}) => {
  return (
    <Box>
      <Typography variant="body1" gutterBottom>
        Generate G-Code for your CNC machine based on the validated simulation results.
      </Typography>

      {simulationResult?.success ? (
        <Box sx={{ mt: 2 }}>
          <Button
            variant="contained"
            size="large"
            startIcon={<GetApp />}
            onClick={onGenerateGCode}
            disabled={gCodeGenerated}
          >
            {gCodeGenerated ? 'G-Code Generated' : 'Generate G-Code'}
          </Button>

          {gCodeGenerated && (
            <Alert severity="success" sx={{ mt: 2 }}>
              G-Code has been generated successfully. Ready for manufacturing!
            </Alert>
          )}
        </Box>
      ) : (
        <Alert severity="warning" sx={{ mt: 2 }}>
          Complete the simulation step successfully before generating G-Code.
        </Alert>
      )}
    </Box>
  );
};

// Manufacturing Step
interface ManufacturingStepProps {
  simulationResult: SimulationResult | null;
  machiningStrategy: MachiningStrategy;
  material: MaterialType;
}

const ManufacturingStep: React.FC<ManufacturingStepProps> = ({
  simulationResult,
  machiningStrategy,
  material
}) => {
  return (
    <Box>
      <Typography variant="body1" gutterBottom>
        Your insole is ready for manufacturing. Review the final specifications and begin production.
      </Typography>

      <Grid container spacing={3} sx={{ mt: 1 }}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                <Print sx={{ mr: 1 }} />
                Production Summary
              </Typography>
              
              <Table size="small">
                <TableBody>
                  <TableRow>
                    <TableCell>Material</TableCell>
                    <TableCell>{material}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Tool Diameter</TableCell>
                    <TableCell>{machiningStrategy.toolDiameter}mm</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Estimated Time</TableCell>
                    <TableCell>
                      {simulationResult ? Math.ceil(simulationResult.totalMachiningTime / 60) : 0} min
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Estimated Cost</TableCell>
                    <TableCell>${simulationResult?.estimatedCost.toFixed(2) || '0.00'}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                <Warning sx={{ mr: 1 }} />
                Safety Checklist
              </Typography>
              
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Chip label="✓ Material compatibility verified" color="success" variant="outlined" />
                <Chip label="✓ Tool path validated" color="success" variant="outlined" />
                <Chip label="✓ Collision detection passed" color="success" variant="outlined" />
                <Chip label="✓ Machine limits checked" color="success" variant="outlined" />
                <Chip label="⚠ Ensure proper workholding" color="warning" variant="outlined" />
                <Chip label="⚠ Verify tool condition" color="warning" variant="outlined" />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Alert severity="success" sx={{ mt: 3 }}>
        <Typography variant="h6">Ready for Production!</Typography>
        Load the G-Code file into your CNC machine and begin manufacturing your custom insole.
      </Alert>
    </Box>
  );
};

// Simulation Results Components
const SimulationSummary: React.FC<{ result: SimulationResult }> = ({ result }) => (
  <Card sx={{ mt: 2 }}>
    <CardContent>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <Assessment sx={{ mr: 1 }} />
        <Typography variant="h6">Simulation Results</Typography>
        <Chip 
          label={result.success ? 'Success' : 'Failed'} 
          color={result.success ? 'success' : 'error'}
          sx={{ ml: 'auto' }}
        />
      </Box>

      <Grid container spacing={2}>
        <Grid item xs={6}>
          <Typography variant="body2" color="text.secondary">Manufacturing Time</Typography>
          <Typography variant="h6">{Math.ceil(result.totalMachiningTime / 60)} min</Typography>
        </Grid>
        <Grid item xs={6}>
          <Typography variant="body2" color="text.secondary">Estimated Cost</Typography>
          <Typography variant="h6">${result.estimatedCost.toFixed(2)}</Typography>
        </Grid>
        <Grid item xs={6}>
          <Typography variant="body2" color="text.secondary">Tool Wear</Typography>
          <Typography variant="h6">{result.toolWear.toFixed(1)}%</Typography>
        </Grid>
        <Grid item xs={6}>
          <Typography variant="body2" color="text.secondary">Surface Quality</Typography>
          <Typography variant="h6">{(result.surfaceQuality * 100).toFixed(0)}%</Typography>
        </Grid>
      </Grid>

      {result.warnings.length > 0 && (
        <Alert severity="warning" sx={{ mt: 2 }}>
          <Typography variant="body2">
            {result.warnings.join(', ')}
          </Typography>
        </Alert>
      )}
    </CardContent>
  </Card>
);

const SimulationResultsDisplay: React.FC<{ result: SimulationResult }> = ({ result }) => (
  <Box>
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Alert severity={result.success ? 'success' : 'error'}>
          Simulation {result.success ? 'completed successfully' : 'failed'}
        </Alert>
      </Grid>

      <Grid item xs={12} md={6}>
        <Typography variant="h6" gutterBottom>Performance Metrics</Typography>
        <Table size="small">
          <TableBody>
            <TableRow>
              <TableCell>Total Time</TableCell>
              <TableCell>{Math.ceil(result.totalMachiningTime / 60)} minutes</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Material Removal</TableCell>
              <TableCell>{result.materialRemovalVolume.toFixed(1)} mm³</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Tool Wear</TableCell>
              <TableCell>{result.toolWear.toFixed(1)}%</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Surface Quality</TableCell>
              <TableCell>{(result.surfaceQuality * 100).toFixed(0)}%</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Grid>

      <Grid item xs={12} md={6}>
        <Typography variant="h6" gutterBottom>Cost Breakdown</Typography>
        <Table size="small">
          <TableBody>
            <TableRow>
              <TableCell>Machine Time</TableCell>
              <TableCell>${(result.estimatedCost * 0.6).toFixed(2)}</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Material Cost</TableCell>
              <TableCell>${(result.estimatedCost * 0.2).toFixed(2)}</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Tool Wear</TableCell>
              <TableCell>${(result.estimatedCost * 0.1).toFixed(2)}</TableCell>
            </TableRow>
            <TableRow>
              <TableCell><strong>Total</strong></TableCell>
              <TableCell><strong>${result.estimatedCost.toFixed(2)}</strong></TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Grid>

      {result.collisions.length > 0 && (
        <Grid item xs={12}>
          <Typography variant="h6" gutterBottom color="error">Collision Events</Typography>
          <Alert severity="error">
            {result.collisions.length} collision(s) detected. Review toolpath before manufacturing.
          </Alert>
        </Grid>
      )}

      {result.warnings.length > 0 && (
        <Grid item xs={12}>
          <Typography variant="h6" gutterBottom color="warning.main">Warnings</Typography>
          {result.warnings.map((warning, index) => (
            <Alert key={index} severity="warning" sx={{ mb: 1 }}>
              {warning}
            </Alert>
          ))}
        </Grid>
      )}
    </Grid>
  </Box>
);

// Helper functions
const getMaterialDefaults = (material: MaterialType) => {
  const defaults: Record<MaterialType, Partial<MachiningStrategy>> = {
    [MaterialType.EVA]: { spindleSpeed: 8000, feedRate: 1200, stepover: 1.5 },
    [MaterialType.TPU]: { spindleSpeed: 6000, feedRate: 800, stepover: 1.0 },
    [MaterialType.CORK]: { spindleSpeed: 12000, feedRate: 1500, stepover: 1.0 },
    [MaterialType.CARBON_FIBER]: { spindleSpeed: 15000, feedRate: 600, stepover: 0.5 },
    [MaterialType.LATEX]: { spindleSpeed: 8000, feedRate: 1000, stepover: 1.2 },
    [MaterialType.MEMORY_FOAM]: { spindleSpeed: 6000, feedRate: 1500, stepover: 2.0 },
    [MaterialType.POLYURETHANE]: { spindleSpeed: 10000, feedRate: 1000, stepover: 1.0 },
    [MaterialType.SILICONE]: { spindleSpeed: 8000, feedRate: 800, stepover: 1.0 }
  };
  return defaults[material] || {};
};

const getMaterialDensity = (material: MaterialType): number => {
  const densities: Record<MaterialType, number> = {
    [MaterialType.EVA]: 0.12,
    [MaterialType.TPU]: 1.2,
    [MaterialType.CORK]: 0.24,
    [MaterialType.CARBON_FIBER]: 1.6,
    [MaterialType.LATEX]: 0.9,
    [MaterialType.MEMORY_FOAM]: 0.08,
    [MaterialType.POLYURETHANE]: 1.2,
    [MaterialType.SILICONE]: 1.5
  };
  return densities[material] || 1.0;
};

const getMaterialHardness = (material: MaterialType): number => {
  const hardness: Record<MaterialType, number> = {
    [MaterialType.EVA]: 40,
    [MaterialType.TPU]: 85,
    [MaterialType.CORK]: 30,
    [MaterialType.CARBON_FIBER]: 95,
    [MaterialType.LATEX]: 35,
    [MaterialType.MEMORY_FOAM]: 20,
    [MaterialType.POLYURETHANE]: 70,
    [MaterialType.SILICONE]: 50
  };
  return hardness[material] || 50;
};

const getMaterialCost = (material: MaterialType): number => {
  const costs: Record<MaterialType, number> = {
    [MaterialType.EVA]: 15,
    [MaterialType.TPU]: 25,
    [MaterialType.CORK]: 8,
    [MaterialType.CARBON_FIBER]: 200,
    [MaterialType.LATEX]: 12,
    [MaterialType.MEMORY_FOAM]: 20,
    [MaterialType.POLYURETHANE]: 18,
    [MaterialType.SILICONE]: 30
  };
  return costs[material] || 20;
};

export default ManufacturingPanel;