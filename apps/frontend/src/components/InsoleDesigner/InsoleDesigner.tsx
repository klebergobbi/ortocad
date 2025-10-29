import React, { useState, useRef, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, Grid, PerspectiveCamera } from '@react-three/drei';
import { Box, Paper, Typography, Slider, Button, TextField, Switch, FormControlLabel, Tabs, Tab, Menu, MenuItem } from '@mui/material';
import { Upload, PictureAsPdf, Print, ArrowDropDown } from '@mui/icons-material';
import * as THREE from 'three';
import InsoleModel from './InsoleModel';
import { InsoleParameters } from './types';
import { exportToPDF, downloadSTL, downloadOBJ, downloadAMF } from './exportUtils';
import { generateInsoleGeometry } from './geometry';
import './InsoleDesigner.css';

const defaultParameters: InsoleParameters = {
  toeRadius: 40,
  insideWidth: 50,
  outsideWidth: 50,
  instepOffset: 35,
  outstepOffset: 35,
  heelRadius: 40,
  totalLength: 260,
  height: 180,
  adjustableArchSupport: false,
};

const InsoleDesigner: React.FC = () => {
  const [parameters, setParameters] = useState<InsoleParameters>(defaultParameters);
  const [activeTab, setActiveTab] = useState(0);
  const [showGrid, setShowGrid] = useState(true);
  const [showReferencePoints, setShowReferencePoints] = useState(true);
  const [exportMenuAnchor, setExportMenuAnchor] = useState<null | HTMLElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleParameterChange = (param: keyof InsoleParameters) => (
    event: Event,
    value: number | number[]
  ) => {
    setParameters({
      ...parameters,
      [param]: value as number,
    });
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Handle file upload logic here
      console.log('File uploaded:', file.name);
    }
  };

  const handleExportPDF = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      exportToPDF(parameters, canvas);
    }
  };

  const handleExportModel = (format: 'STL' | 'OBJ' | 'AMF') => {
    const geometry = generateInsoleGeometry(parameters);
    
    switch (format) {
      case 'STL':
        downloadSTL(geometry, `insole-${Date.now()}.stl`);
        break;
      case 'OBJ':
        downloadOBJ(geometry, `insole-${Date.now()}.obj`);
        break;
      case 'AMF':
        downloadAMF(geometry, parameters, `insole-${Date.now()}.amf`);
        break;
    }
    
    setExportMenuAnchor(null);
  };

  const handleReset = () => {
    setParameters(defaultParameters);
  };

  return (
    <Box className="insole-designer">
      <Box className="control-panel">
        <Paper elevation={3} className="panel-content">
          <Typography variant="h5" className="panel-title">
            Insole Profile Designer
          </Typography>

          <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)} className="design-tabs">
            <Tab label="1" />
            <Tab label="2" />
            <Tab label="3" />
            <Tab label="4" />
          </Tabs>

          {activeTab === 0 && (
            <Box className="profile-section">
              <Typography variant="h6" className="section-title">
                Profile
              </Typography>

              <Box className="file-upload-section">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept=".stl,.obj,.amf"
                  style={{ display: 'none' }}
                />
                <Button
                  variant="outlined"
                  onClick={() => fileInputRef.current?.click()}
                  startIcon={<Upload />}
                  fullWidth
                >
                  Choose Shoe Pattern File
                </Button>
              </Box>

              <FormControlLabel
                control={
                  <Switch
                    checked={parameters.adjustableArchSupport}
                    onChange={(e) =>
                      setParameters({ ...parameters, adjustableArchSupport: e.target.checked })
                    }
                  />
                }
                label="Adjustable arch support"
                className="arch-support-toggle"
              />

              <Box className="parameters-section">
                <Typography variant="subtitle1" className="parameters-title">
                  Measurements
                </Typography>

                <Box className="parameter-control">
                  <Typography>Toe Radius: {parameters.toeRadius}mm</Typography>
                  <Slider
                    value={parameters.toeRadius}
                    onChange={handleParameterChange('toeRadius')}
                    min={20}
                    max={60}
                    step={1}
                    className="parameter-slider"
                  />
                </Box>

                <Box className="parameter-control">
                  <Typography>Inside Width: {parameters.insideWidth}mm</Typography>
                  <Slider
                    value={parameters.insideWidth}
                    onChange={handleParameterChange('insideWidth')}
                    min={30}
                    max={70}
                    step={1}
                    className="parameter-slider"
                  />
                </Box>

                <Box className="parameter-control">
                  <Typography>Outside Width: {parameters.outsideWidth}mm</Typography>
                  <Slider
                    value={parameters.outsideWidth}
                    onChange={handleParameterChange('outsideWidth')}
                    min={30}
                    max={70}
                    step={1}
                    className="parameter-slider"
                  />
                </Box>

                <Box className="parameter-control">
                  <Typography>Instep Offset: {parameters.instepOffset}mm</Typography>
                  <Slider
                    value={parameters.instepOffset}
                    onChange={handleParameterChange('instepOffset')}
                    min={20}
                    max={50}
                    step={1}
                    className="parameter-slider"
                  />
                </Box>

                <Box className="parameter-control">
                  <Typography>Outstep Offset: {parameters.outstepOffset}mm</Typography>
                  <Slider
                    value={parameters.outstepOffset}
                    onChange={handleParameterChange('outstepOffset')}
                    min={20}
                    max={50}
                    step={1}
                    className="parameter-slider"
                  />
                </Box>

                <Box className="parameter-control">
                  <Typography>Heel Radius: {parameters.heelRadius}mm</Typography>
                  <Slider
                    value={parameters.heelRadius}
                    onChange={handleParameterChange('heelRadius')}
                    min={20}
                    max={60}
                    step={1}
                    className="parameter-slider"
                  />
                </Box>

                <Box className="parameter-info">
                  <TextField
                    label="Total Length"
                    value={`${parameters.totalLength}mm`}
                    InputProps={{ readOnly: true }}
                    size="small"
                    fullWidth
                  />
                  <TextField
                    label="Height"
                    value={`${parameters.height}mm`}
                    InputProps={{ readOnly: true }}
                    size="small"
                    fullWidth
                  />
                </Box>
              </Box>

              <Box className="status-indicator">
                <Typography variant="body2" className="status-ready">
                  ✓ Ready for analysis
                </Typography>
              </Box>

              <Box className="action-buttons">
                <Button variant="outlined" onClick={handleReset}>
                  Reset
                </Button>
                <Button variant="contained" color="primary">
                  Next
                </Button>
              </Box>

              <Box className="export-buttons">
                <Button
                  variant="outlined"
                  startIcon={<PictureAsPdf />}
                  onClick={handleExportPDF}
                  fullWidth
                >
                  Export PDF
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<Print />}
                  endIcon={<ArrowDropDown />}
                  onClick={(e) => setExportMenuAnchor(e.currentTarget)}
                  fullWidth
                >
                  Export 3D Model
                </Button>
                <Menu
                  anchorEl={exportMenuAnchor}
                  open={Boolean(exportMenuAnchor)}
                  onClose={() => setExportMenuAnchor(null)}
                >
                  <MenuItem onClick={() => handleExportModel('STL')}>Export as STL</MenuItem>
                  <MenuItem onClick={() => handleExportModel('OBJ')}>Export as OBJ</MenuItem>
                  <MenuItem onClick={() => handleExportModel('AMF')}>Export as AMF</MenuItem>
                </Menu>
              </Box>
            </Box>
          )}
        </Paper>
      </Box>

      <Box className="viewport-container">
        <Paper elevation={3} className="viewport">
          <Box className="viewport-controls">
            <FormControlLabel
              control={
                <Switch
                  checked={showGrid}
                  onChange={(e) => setShowGrid(e.target.checked)}
                  size="small"
                />
              }
              label="Grid"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={showReferencePoints}
                  onChange={(e) => setShowReferencePoints(e.target.checked)}
                  size="small"
                />
              }
              label="Reference Points"
            />
          </Box>

          <Canvas
            shadows
            className="three-canvas"
            ref={canvasRef}
            gl={{ preserveDrawingBuffer: true }}
          >
            <PerspectiveCamera makeDefault position={[0, 200, 300]} fov={50} />
            <OrbitControls
              enablePan={true}
              enableZoom={true}
              enableRotate={true}
              target={[0, 0, 0]}
            />
            
            <ambientLight intensity={0.5} />
            <directionalLight
              position={[100, 200, 100]}
              intensity={0.8}
              castShadow
              shadow-mapSize-width={2048}
              shadow-mapSize-height={2048}
            />
            
            <InsoleModel
              parameters={parameters}
              showReferencePoints={showReferencePoints}
            />
            
            {showGrid && (
              <Grid
                args={[400, 400]}
                cellSize={10}
                cellThickness={0.5}
                cellColor="#666666"
                sectionSize={50}
                sectionThickness={1}
                sectionColor="#333333"
                fadeDistance={800}
                fadeStrength={1}
                followCamera={false}
                infiniteGrid={false}
              />
            )}
          </Canvas>
        </Paper>
      </Box>
    </Box>
  );
};

export default InsoleDesigner;