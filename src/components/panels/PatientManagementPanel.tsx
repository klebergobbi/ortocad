import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  Card,
  CardContent,
  CardActions,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  ExpandMore,
  Person,
  FitnessCenter,
  LocalHospital,
  Warning
} from '@mui/icons-material';

import { PatientData, FootCondition, FootConditionType, MedicalCondition } from '../../types/orthopedic';

interface PatientManagementPanelProps {
  currentPatient: PatientData | null;
  onPatientUpdate: (patient: PatientData) => void;
  onCreateProject: (patient: PatientData) => void;
}

const PatientManagementPanel: React.FC<PatientManagementPanelProps> = ({
  currentPatient,
  onPatientUpdate,
  onCreateProject
}) => {
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<PatientData>>({
    name: '',
    birthDate: new Date(),
    gender: 'male',
    weight: 70,
    height: 170,
    activityLevel: 'moderate',
    medicalHistory: [],
    footConditions: [],
    allergies: [],
    notes: ''
  });

  const handleCreatePatient = () => {
    const newPatient: PatientData = {
      id: `patient_${Date.now()}`,
      name: formData.name || '',
      birthDate: formData.birthDate || new Date(),
      gender: formData.gender || 'male',
      weight: formData.weight || 70,
      height: formData.height || 170,
      activityLevel: formData.activityLevel || 'moderate',
      medicalHistory: formData.medicalHistory || [],
      footConditions: formData.footConditions || [],
      allergies: formData.allergies || [],
      notes: formData.notes || ''
    };

    onPatientUpdate(newPatient);
    onCreateProject(newPatient);
    setEditDialogOpen(false);
    setFormData({});
  };

  const handleEditPatient = () => {
    if (!currentPatient) return;
    
    setFormData(currentPatient);
    setEditDialogOpen(true);
  };

  const addFootCondition = () => {
    const newCondition: FootCondition = {
      condition: FootConditionType.FLAT_FEET,
      severity: 'mild',
      side: 'both',
      symptoms: []
    };

    setFormData(prev => ({
      ...prev,
      footConditions: [...(prev.footConditions || []), newCondition]
    }));
  };

  const removeFootCondition = (index: number) => {
    setFormData(prev => ({
      ...prev,
      footConditions: prev.footConditions?.filter((_, i) => i !== index) || []
    }));
  };

  const updateFootCondition = (index: number, field: keyof FootCondition, value: any) => {
    setFormData(prev => ({
      ...prev,
      footConditions: prev.footConditions?.map((condition, i) => 
        i === index ? { ...condition, [field]: value } : condition
      ) || []
    }));
  };

  if (!currentPatient) {
    return (
      <Box>
        <Typography variant="h5" gutterBottom>
          Patient Management
        </Typography>
        
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Person sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            No Patient Selected
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Create a new patient to begin the insole design process
          </Typography>
          
          <Button
            variant="contained"
            size="large"
            startIcon={<Add />}
            onClick={() => setEditDialogOpen(true)}
          >
            Create New Patient
          </Button>
        </Paper>

        {/* Patient Creation/Edit Dialog */}
        <PatientFormDialog
          open={editDialogOpen}
          onClose={() => setEditDialogOpen(false)}
          formData={formData}
          setFormData={setFormData}
          onSave={handleCreatePatient}
          isEdit={false}
        />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5">
          Patient Information
        </Typography>
        <Button
          variant="outlined"
          startIcon={<Edit />}
          onClick={handleEditPatient}
        >
          Edit Patient
        </Button>
      </Box>

      <Grid container spacing={3}>
        {/* Basic Information */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <Person sx={{ mr: 1 }} />
                Basic Information
              </Typography>
              
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary">Name</Typography>
                  <Typography variant="body1">{currentPatient.name}</Typography>
                </Box>
                
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">Age</Typography>
                    <Typography variant="body1">
                      {new Date().getFullYear() - new Date(currentPatient.birthDate).getFullYear()} years
                    </Typography>
                  </Box>
                  
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">Gender</Typography>
                    <Typography variant="body1" sx={{ textTransform: 'capitalize' }}>
                      {currentPatient.gender}
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">Weight</Typography>
                    <Typography variant="body1">{currentPatient.weight} kg</Typography>
                  </Box>
                  
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">Height</Typography>
                    <Typography variant="body1">{currentPatient.height} cm</Typography>
                  </Box>
                </Box>

                <Box>
                  <Typography variant="subtitle2" color="text.secondary">Activity Level</Typography>
                  <Chip 
                    label={currentPatient.activityLevel.replace('_', ' ')}
                    color={
                      currentPatient.activityLevel === 'very_active' ? 'success' :
                      currentPatient.activityLevel === 'active' ? 'primary' :
                      currentPatient.activityLevel === 'moderate' ? 'default' : 'secondary'
                    }
                    sx={{ textTransform: 'capitalize' }}
                  />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Medical History */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <LocalHospital sx={{ mr: 1 }} />
                Medical History
              </Typography>

              {currentPatient.medicalHistory.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No medical conditions recorded
                </Typography>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {currentPatient.medicalHistory.map((condition, index) => (
                    <Box
                      key={index}
                      sx={{
                        p: 2,
                        border: 1,
                        borderColor: 'divider',
                        borderRadius: 1,
                        backgroundColor: condition.severity === 'severe' ? 'error.light' : 
                                       condition.severity === 'moderate' ? 'warning.light' : 'info.light'
                      }}
                    >
                      <Typography variant="subtitle2">{condition.condition}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        Severity: {condition.severity} | Affecting: {condition.affecting}
                      </Typography>
                      {condition.treatment && (
                        <Typography variant="body2" color="text.secondary">
                          Treatment: {condition.treatment}
                        </Typography>
                      )}
                    </Box>
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Foot Conditions */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <FitnessCenter sx={{ mr: 1 }} />
                Foot Conditions
              </Typography>

              {currentPatient.footConditions.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No foot conditions recorded
                </Typography>
              ) : (
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Condition</TableCell>
                        <TableCell>Severity</TableCell>
                        <TableCell>Side</TableCell>
                        <TableCell>Symptoms</TableCell>
                        <TableCell>Treatment History</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {currentPatient.footConditions.map((condition, index) => (
                        <TableRow key={index}>
                          <TableCell>
                            <Typography variant="body2">
                              {condition.condition.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={condition.severity}
                              color={
                                condition.severity === 'severe' ? 'error' :
                                condition.severity === 'moderate' ? 'warning' : 'default'
                              }
                              size="small"
                            />
                          </TableCell>
                          <TableCell>{condition.side}</TableCell>
                          <TableCell>
                            {condition.symptoms.length > 0 ? (
                              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                {condition.symptoms.map((symptom, i) => (
                                  <Chip key={i} label={symptom} size="small" variant="outlined" />
                                ))}
                              </Box>
                            ) : (
                              <Typography variant="body2" color="text.secondary">None</Typography>
                            )}
                          </TableCell>
                          <TableCell>
                            {condition.treatmentHistory && condition.treatmentHistory.length > 0 ? (
                              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                                {condition.treatmentHistory.map((treatment, i) => (
                                  <Typography key={i} variant="body2" color="text.secondary">
                                    {treatment}
                                  </Typography>
                                ))}
                              </Box>
                            ) : (
                              <Typography variant="body2" color="text.secondary">None</Typography>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Allergies and Notes */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <Warning sx={{ mr: 1 }} />
                Allergies
              </Typography>
              
              {currentPatient.allergies && currentPatient.allergies.length > 0 ? (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {currentPatient.allergies.map((allergy, index) => (
                    <Chip
                      key={index}
                      label={allergy}
                      color="error"
                      variant="outlined"
                      size="small"
                    />
                  ))}
                </Box>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No allergies recorded
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Clinical Notes
              </Typography>
              
              {currentPatient.notes ? (
                <Typography variant="body2">{currentPatient.notes}</Typography>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No notes recorded
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Patient Edit Dialog */}
      <PatientFormDialog
        open={editDialogOpen}
        onClose={() => setEditDialogOpen(false)}
        formData={formData}
        setFormData={setFormData}
        onSave={handleCreatePatient}
        isEdit={!!currentPatient}
      />
    </Box>
  );
};

// Patient Form Dialog Component
interface PatientFormDialogProps {
  open: boolean;
  onClose: () => void;
  formData: Partial<PatientData>;
  setFormData: React.Dispatch<React.SetStateAction<Partial<PatientData>>>;
  onSave: () => void;
  isEdit: boolean;
}

const PatientFormDialog: React.FC<PatientFormDialogProps> = ({
  open,
  onClose,
  formData,
  setFormData,
  onSave,
  isEdit
}) => {
  const handleFieldChange = (field: keyof PatientData) => (event: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  const addFootCondition = () => {
    const newCondition: FootCondition = {
      condition: FootConditionType.FLAT_FEET,
      severity: 'mild',
      side: 'both',
      symptoms: []
    };

    setFormData(prev => ({
      ...prev,
      footConditions: [...(prev.footConditions || []), newCondition]
    }));
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {isEdit ? 'Edit Patient Information' : 'Create New Patient'}
      </DialogTitle>
      
      <DialogContent>
        <Box sx={{ pt: 2 }}>
          <Grid container spacing={3}>
            {/* Basic Information */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>Basic Information</Typography>
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Full Name"
                value={formData.name || ''}
                onChange={handleFieldChange('name')}
                required
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Birth Date"
                type="date"
                value={formData.birthDate ? new Date(formData.birthDate).toISOString().split('T')[0] : ''}
                onChange={handleFieldChange('birthDate')}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth>
                <InputLabel>Gender</InputLabel>
                <Select
                  value={formData.gender || 'male'}
                  onChange={handleFieldChange('gender')}
                  label="Gender"
                >
                  <MenuItem value="male">Male</MenuItem>
                  <MenuItem value="female">Female</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Weight (kg)"
                type="number"
                value={formData.weight || ''}
                onChange={handleFieldChange('weight')}
              />
            </Grid>
            
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Height (cm)"
                type="number"
                value={formData.height || ''}
                onChange={handleFieldChange('height')}
              />
            </Grid>
            
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Activity Level</InputLabel>
                <Select
                  value={formData.activityLevel || 'moderate'}
                  onChange={handleFieldChange('activityLevel')}
                  label="Activity Level"
                >
                  <MenuItem value="sedentary">Sedentary</MenuItem>
                  <MenuItem value="moderate">Moderate</MenuItem>
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="very_active">Very Active</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {/* Notes */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Clinical Notes"
                multiline
                rows={3}
                value={formData.notes || ''}
                onChange={handleFieldChange('notes')}
              />
            </Grid>
          </Grid>
        </Box>
      </DialogContent>
      
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={onSave} variant="contained">
          {isEdit ? 'Update' : 'Create'} Patient
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default PatientManagementPanel;