import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  LinearProgress,
  Alert,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Button
} from '@mui/material';
import {
  ExpandMore,
  Assessment,
  TrendingUp,
  Warning,
  CheckCircle,
  Info,
  Speed,
  Height,
  Straighten,
  Timeline
} from '@mui/icons-material';

import { FootModel3D, InsoleDesign, GeometryAnalysis, PressureMap, AnalysisRecommendation } from '../../types/orthopedic';
import { MeshProcessor } from '../../core/mesh-processing/MeshProcessor';

interface AnalysisPanelProps {
  leftFootModel: FootModel3D | null;
  rightFootModel: FootModel3D | null;
  currentDesign: InsoleDesign | null;
  meshProcessor: MeshProcessor;
}

interface FootAnalysisData {
  model: FootModel3D;
  analysis: GeometryAnalysis;
  side: 'left' | 'right';
}

const AnalysisPanel: React.FC<AnalysisPanelProps> = ({
  leftFootModel,
  rightFootModel,
  currentDesign,
  meshProcessor
}) => {
  const [leftAnalysis, setLeftAnalysis] = useState<FootAnalysisData | null>(null);
  const [rightAnalysis, setRightAnalysis] = useState<FootAnalysisData | null>(null);
  const [comparing, setComparing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);

  // Analyze foot models when they change
  useEffect(() => {
    const analyzeModels = async () => {
      setAnalysisProgress(0);
      
      if (leftFootModel) {
        setAnalysisProgress(25);
        const leftGeometry = createGeometryFromModel(leftFootModel);
        const analysis = meshProcessor.analyzeGeometry(leftGeometry);
        setLeftAnalysis({
          model: leftFootModel,
          analysis,
          side: 'left'
        });
        setAnalysisProgress(50);
      }

      if (rightFootModel) {
        setAnalysisProgress(75);
        const rightGeometry = createGeometryFromModel(rightFootModel);
        const analysis = meshProcessor.analyzeGeometry(rightGeometry);
        setRightAnalysis({
          model: rightFootModel,
          analysis,
          side: 'right'
        });
        setAnalysisProgress(100);
      }

      setTimeout(() => setAnalysisProgress(0), 1000);
    };

    if (leftFootModel || rightFootModel) {
      analyzeModels();
    }
  }, [leftFootModel, rightFootModel, meshProcessor]);

  // Comparison analysis
  const comparisonData = useMemo(() => {
    if (!leftAnalysis || !rightAnalysis) return null;

    const volumeDifference = Math.abs(leftAnalysis.analysis.volume - rightAnalysis.analysis.volume);
    const volumeDifferencePercent = (volumeDifference / Math.max(leftAnalysis.analysis.volume, rightAnalysis.analysis.volume)) * 100;

    const archDifference = Math.abs(leftAnalysis.analysis.archIndex - rightAnalysis.analysis.archIndex);
    
    const surfaceAreaDifference = Math.abs(leftAnalysis.analysis.surfaceArea - rightAnalysis.analysis.surfaceArea);
    const surfaceAreaDifferencePercent = (surfaceAreaDifference / Math.max(leftAnalysis.analysis.surfaceArea, rightAnalysis.analysis.surfaceArea)) * 100;

    return {
      volumeDifference: volumeDifferencePercent,
      archDifference,
      surfaceAreaDifference: surfaceAreaDifferencePercent,
      symmetryScore: 1 - Math.max(volumeDifferencePercent / 100, archDifference, surfaceAreaDifferencePercent / 100),
      recommendations: generateComparisonRecommendations(leftAnalysis.analysis, rightAnalysis.analysis)
    };
  }, [leftAnalysis, rightAnalysis]);

  const createGeometryFromModel = (model: FootModel3D) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(model.vertices, 3));
    geometry.setAttribute('normal', new THREE.BufferAttribute(model.normals, 3));
    geometry.setIndex(new THREE.BufferAttribute(model.faces, 1));
    return geometry;
  };

  if (!leftFootModel && !rightFootModel) {
    return (
      <Box>
        <Typography variant="h5" gutterBottom>
          Biomechanical Analysis
        </Typography>
        
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Assessment sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            No Foot Models Available
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Import 3D foot scans to begin biomechanical analysis
          </Typography>
        </Paper>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5">
          Biomechanical Analysis
        </Typography>
        
        {leftAnalysis && rightAnalysis && (
          <Button
            variant={comparing ? 'contained' : 'outlined'}
            onClick={() => setComparing(!comparing)}
            startIcon={<Assessment />}
          >
            {comparing ? 'Hide' : 'Show'} Comparison
          </Button>
        )}
      </Box>

      {analysisProgress > 0 && (
        <Box sx={{ mb: 3 }}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Analyzing foot geometry...
          </Typography>
          <LinearProgress variant="determinate" value={analysisProgress} />
        </Box>
      )}

      <Grid container spacing={3}>
        {/* Individual Foot Analysis */}
        {leftAnalysis && (
          <Grid item xs={12} md={comparing && rightAnalysis ? 6 : 12}>
            <FootAnalysisCard analysisData={leftAnalysis} />
          </Grid>
        )}

        {rightAnalysis && (
          <Grid item xs={12} md={comparing && leftAnalysis ? 6 : 12}>
            <FootAnalysisCard analysisData={rightAnalysis} />
          </Grid>
        )}

        {/* Comparison Analysis */}
        {comparing && comparisonData && leftAnalysis && rightAnalysis && (
          <Grid item xs={12}>
            <ComparisonAnalysisCard 
              leftAnalysis={leftAnalysis}
              rightAnalysis={rightAnalysis}
              comparisonData={comparisonData}
            />
          </Grid>
        )}

        {/* Design Analysis */}
        {currentDesign && (
          <Grid item xs={12}>
            <DesignAnalysisCard design={currentDesign} />
          </Grid>
        )}

        {/* Pressure Analysis */}
        {(leftAnalysis || rightAnalysis) && (
          <Grid item xs={12}>
            <PressureAnalysisCard 
              leftAnalysis={leftAnalysis}
              rightAnalysis={rightAnalysis}
            />
          </Grid>
        )}

        {/* Clinical Recommendations */}
        {(leftAnalysis || rightAnalysis) && (
          <Grid item xs={12}>
            <ClinicalRecommendationsCard 
              leftAnalysis={leftAnalysis}
              rightAnalysis={rightAnalysis}
              comparisonData={comparisonData}
            />
          </Grid>
        )}
      </Grid>
    </Box>
  );
};

// Individual Foot Analysis Card
interface FootAnalysisCardProps {
  analysisData: FootAnalysisData;
}

const FootAnalysisCard: React.FC<FootAnalysisCardProps> = ({ analysisData }) => {
  const { model, analysis, side } = analysisData;

  const getArchTypeDescription = (archIndex: number) => {
    if (archIndex < 0.3) return { type: 'Flat Foot (Pes Planus)', color: 'warning', severity: 'Low arch' };
    if (archIndex > 0.8) return { type: 'High Arch (Pes Cavus)', color: 'info', severity: 'High arch' };
    return { type: 'Normal Arch', color: 'success', severity: 'Normal' };
  };

  const archType = getArchTypeDescription(analysis.archIndex);

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ textTransform: 'capitalize' }}>
          {side} Foot Analysis
        </Typography>

        {/* Basic Measurements */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle2" gutterBottom>Basic Measurements</Typography>
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <Straighten sx={{ mr: 1, fontSize: 'small' }} />
                <Typography variant="body2">Volume</Typography>
              </Box>
              <Typography variant="h6">{(analysis.volume * 1000).toFixed(1)} cm³</Typography>
            </Grid>
            
            <Grid item xs={6}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <Speed sx={{ mr: 1, fontSize: 'small' }} />
                <Typography variant="body2">Surface Area</Typography>
              </Box>
              <Typography variant="h6">{(analysis.surfaceArea * 100).toFixed(1)} cm²</Typography>
            </Grid>
          </Grid>
        </Box>

        {/* Arch Analysis */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle2" gutterBottom>Arch Analysis</Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Height sx={{ mr: 1 }} />
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="body2">{archType.type}</Typography>
              <LinearProgress 
                variant="determinate" 
                value={analysis.archIndex * 100} 
                color={archType.color as any}
                sx={{ mt: 1 }}
              />
            </Box>
            <Typography variant="body2" sx={{ ml: 2 }}>
              {(analysis.archIndex * 100).toFixed(1)}%
            </Typography>
          </Box>
          <Chip 
            label={archType.severity} 
            color={archType.color as any} 
            size="small"
          />
        </Box>

        {/* Quality Assessment */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle2" gutterBottom>Model Quality</Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <CheckCircle 
              sx={{ 
                mr: 1, 
                color: analysis.qualityScore > 0.8 ? 'success.main' : 
                       analysis.qualityScore > 0.6 ? 'warning.main' : 'error.main'
              }} 
            />
            <Typography variant="body2">
              {analysis.qualityScore > 0.8 ? 'Excellent' :
               analysis.qualityScore > 0.6 ? 'Good' :
               analysis.qualityScore > 0.4 ? 'Fair' : 'Poor'} Quality
            </Typography>
            <Typography variant="body2" sx={{ ml: 'auto' }}>
              {(analysis.qualityScore * 100).toFixed(1)}%
            </Typography>
          </Box>
          <LinearProgress 
            variant="determinate" 
            value={analysis.qualityScore * 100}
            color={analysis.qualityScore > 0.8 ? 'success' : analysis.qualityScore > 0.6 ? 'warning' : 'error'}
          />
        </Box>

        {/* Model Info */}
        <Box>
          <Typography variant="subtitle2" gutterBottom>Scan Information</Typography>
          <Typography variant="body2" color="text.secondary">
            File: {model.metadata.fileName}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Vertices: {(model.vertices.length / 3).toLocaleString()}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Imported: {new Date(model.metadata.importDate).toLocaleDateString()}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

// Comparison Analysis Card
interface ComparisonAnalysisCardProps {
  leftAnalysis: FootAnalysisData;
  rightAnalysis: FootAnalysisData;
  comparisonData: any;
}

const ComparisonAnalysisCard: React.FC<ComparisonAnalysisCardProps> = ({
  leftAnalysis,
  rightAnalysis,
  comparisonData
}) => {
  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Bilateral Comparison
        </Typography>

        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Box textAlign="center">
              <Typography variant="subtitle2" color="text.secondary">Volume Difference</Typography>
              <Typography variant="h4" color={comparisonData.volumeDifference > 10 ? 'warning.main' : 'success.main'}>
                {comparisonData.volumeDifference.toFixed(1)}%
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {comparisonData.volumeDifference < 5 ? 'Normal' : 
                 comparisonData.volumeDifference < 10 ? 'Slight' : 'Significant'} difference
              </Typography>
            </Box>
          </Grid>

          <Grid item xs={12} md={4}>
            <Box textAlign="center">
              <Typography variant="subtitle2" color="text.secondary">Arch Difference</Typography>
              <Typography variant="h4" color={comparisonData.archDifference > 0.2 ? 'warning.main' : 'success.main'}>
                {(comparisonData.archDifference * 100).toFixed(1)}%
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {comparisonData.archDifference < 0.1 ? 'Symmetric' : 
                 comparisonData.archDifference < 0.2 ? 'Slight asymmetry' : 'Significant asymmetry'}
              </Typography>
            </Box>
          </Grid>

          <Grid item xs={12} md={4}>
            <Box textAlign="center">
              <Typography variant="subtitle2" color="text.secondary">Overall Symmetry</Typography>
              <Typography variant="h4" color={comparisonData.symmetryScore > 0.8 ? 'success.main' : 'warning.main'}>
                {(comparisonData.symmetryScore * 100).toFixed(0)}%
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {comparisonData.symmetryScore > 0.9 ? 'Excellent' : 
                 comparisonData.symmetryScore > 0.8 ? 'Good' : 
                 comparisonData.symmetryScore > 0.7 ? 'Fair' : 'Poor'} symmetry
              </Typography>
            </Box>
          </Grid>
        </Grid>

        {comparisonData.recommendations.length > 0 && (
          <Box sx={{ mt: 3 }}>
            <Typography variant="subtitle2" gutterBottom>Bilateral Recommendations</Typography>
            <List dense>
              {comparisonData.recommendations.map((rec: string, index: number) => (
                <ListItem key={index} sx={{ py: 0.5 }}>
                  <ListItemIcon>
                    <Info color="primary" />
                  </ListItemIcon>
                  <ListItemText primary={rec} />
                </ListItem>
              ))}
            </List>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

// Design Analysis Card
interface DesignAnalysisCardProps {
  design: InsoleDesign;
}

const DesignAnalysisCard: React.FC<DesignAnalysisCardProps> = ({ design }) => {
  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Design Analysis
        </Typography>

        <Grid container spacing={2}>
          <Grid item xs={6} md={3}>
            <Typography variant="subtitle2" color="text.secondary">Volume</Typography>
            <Typography variant="h6">{design.volume.toFixed(1)} cm³</Typography>
          </Grid>
          
          <Grid item xs={6} md={3}>
            <Typography variant="subtitle2" color="text.secondary">Weight</Typography>
            <Typography variant="h6">{design.weight.toFixed(1)} g</Typography>
          </Grid>
          
          <Grid item xs={6} md={3}>
            <Typography variant="subtitle2" color="text.secondary">Material</Typography>
            <Typography variant="h6">{design.material}</Typography>
          </Grid>
          
          <Grid item xs={6} md={3}>
            <Typography variant="subtitle2" color="text.secondary">Layers</Typography>
            <Typography variant="h6">{design.layers.length}</Typography>
          </Grid>
        </Grid>

        <Box sx={{ mt: 2 }}>
          <Typography variant="subtitle2" gutterBottom>Layer Composition</Typography>
          {design.layers.map((layer, index) => (
            <Box key={layer.id} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2">{layer.name}</Typography>
              <Chip 
                label={layer.visible ? 'Visible' : 'Hidden'} 
                size="small" 
                color={layer.visible ? 'success' : 'default'}
                variant="outlined"
              />
            </Box>
          ))}
        </Box>
      </CardContent>
    </Card>
  );
};

// Pressure Analysis Card
interface PressureAnalysisCardProps {
  leftAnalysis: FootAnalysisData | null;
  rightAnalysis: FootAnalysisData | null;
}

const PressureAnalysisCard: React.FC<PressureAnalysisCardProps> = ({
  leftAnalysis,
  rightAnalysis
}) => {
  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Pressure Distribution Analysis
        </Typography>

        <Grid container spacing={3}>
          {leftAnalysis && (
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" gutterBottom>Left Foot</Typography>
              <PressureMapVisualization 
                pressureMap={leftAnalysis.analysis.pressureDistribution} 
                side="left"
              />
            </Grid>
          )}
          
          {rightAnalysis && (
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" gutterBottom>Right Foot</Typography>
              <PressureMapVisualization 
                pressureMap={rightAnalysis.analysis.pressureDistribution} 
                side="right"
              />
            </Grid>
          )}
        </Grid>
      </CardContent>
    </Card>
  );
};

// Pressure Map Visualization Component
interface PressureMapVisualizationProps {
  pressureMap: PressureMap;
  side: 'left' | 'right';
}

const PressureMapVisualization: React.FC<PressureMapVisualizationProps> = ({
  pressureMap,
  side
}) => {
  return (
    <Box>
      <Box sx={{ mb: 2 }}>
        <Typography variant="body2" color="text.secondary">
          Max Pressure: {pressureMap.maxPressure.toFixed(1)} kPa
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Average Pressure: {pressureMap.averagePressure.toFixed(1)} kPa
        </Typography>
      </Box>
      
      {pressureMap.hotspots.length > 0 && (
        <Box>
          <Typography variant="subtitle2" gutterBottom>Pressure Hotspots</Typography>
          {pressureMap.hotspots.map((hotspot, index) => (
            <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2">
                Hotspot {index + 1}
              </Typography>
              <Chip 
                label={hotspot.risk} 
                size="small"
                color={hotspot.risk === 'high' ? 'error' : hotspot.risk === 'medium' ? 'warning' : 'default'}
              />
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
};

// Clinical Recommendations Card
interface ClinicalRecommendationsCardProps {
  leftAnalysis: FootAnalysisData | null;
  rightAnalysis: FootAnalysisData | null;
  comparisonData: any;
}

const ClinicalRecommendationsCard: React.FC<ClinicalRecommendationsCardProps> = ({
  leftAnalysis,
  rightAnalysis,
  comparisonData
}) => {
  const allRecommendations = [
    ...(leftAnalysis?.analysis.recommendations || []),
    ...(rightAnalysis?.analysis.recommendations || []),
    ...(comparisonData?.recommendations || [])
  ];

  const groupedRecommendations = allRecommendations.reduce((acc, rec) => {
    if (!acc[rec.type]) acc[rec.type] = [];
    acc[rec.type].push(rec);
    return acc;
  }, {} as Record<string, AnalysisRecommendation[]>);

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Clinical Recommendations
        </Typography>

        {Object.keys(groupedRecommendations).length === 0 ? (
          <Alert severity="info">
            No specific recommendations at this time. Continue with standard insole design protocols.
          </Alert>
        ) : (
          Object.entries(groupedRecommendations).map(([type, recs]) => (
            <Accordion key={type}>
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Typography variant="subtitle1" sx={{ textTransform: 'capitalize' }}>
                  {type.replace('_', ' ')} Recommendations ({recs.length})
                </Typography>
              </AccordionSummary>
              <AccordionDetails>
                <List>
                  {recs.map((rec, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        {rec.priority === 'high' ? 
                          <Warning color="error" /> : 
                          rec.priority === 'medium' ? 
                            <TrendingUp color="warning" /> : 
                            <Info color="info" />
                        }
                      </ListItemIcon>
                      <ListItemText 
                        primary={rec.description}
                        secondary={`Priority: ${rec.priority}`}
                      />
                    </ListItem>
                  ))}
                </List>
              </AccordionDetails>
            </Accordion>
          ))
        )}
      </CardContent>
    </Card>
  );
};

// Helper function to generate comparison recommendations
const generateComparisonRecommendations = (leftAnalysis: GeometryAnalysis, rightAnalysis: GeometryAnalysis): string[] => {
  const recommendations: string[] = [];
  
  const volumeDiff = Math.abs(leftAnalysis.volume - rightAnalysis.volume);
  const volumeDiffPercent = (volumeDiff / Math.max(leftAnalysis.volume, rightAnalysis.volume)) * 100;
  
  if (volumeDiffPercent > 10) {
    recommendations.push('Significant volume difference detected - consider bilateral correction');
  }
  
  const archDiff = Math.abs(leftAnalysis.archIndex - rightAnalysis.archIndex);
  if (archDiff > 0.2) {
    recommendations.push('Arch height asymmetry - consider unilateral arch support modification');
  }
  
  if (leftAnalysis.qualityScore < 0.7 || rightAnalysis.qualityScore < 0.7) {
    recommendations.push('Poor scan quality detected - consider re-scanning for better accuracy');
  }

  return recommendations;
};

export default AnalysisPanel;