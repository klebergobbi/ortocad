import React, { useState, useCallback } from 'react';
import Toolbar from './components/Toolbar.js';
import Viewer3D from './components/Viewer3D.js';
import Controls from './components/Controls.js';
import { exportFootModel, validateFootParameters, FOOT_DIMENSIONS } from './utils/geometryUtils.js';
import './styles/main.css';

const OrthoFootApp = () => {
  const [selectedTool, setSelectedTool] = useState('rotate');
  const [footModel, setFootModel] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [parameters, setParameters] = useState(FOOT_DIMENSIONS);
  const [viewChanger, setViewChanger] = useState(null);

  // Handle tool changes
  const handleToolChange = useCallback((newTool) => {
    setSelectedTool(newTool);
  }, []);

  // Handle parameter changes from controls
  const handleParameterChange = useCallback((newParameters) => {
    // Validate parameters
    const validation = validateFootParameters(newParameters);
    
    if (validation.isValid) {
      setParameters(prevParams => ({ ...prevParams, ...newParameters }));
    } else {
      console.warn('Invalid parameters:', validation.errors);
      // You could show a toast notification here
    }
  }, []);

  // Handle view changes
  const handleViewChange = useCallback((viewChangeFunction) => {
    setViewChanger(() => viewChangeFunction);
  }, []);

  // Handle model ready callback
  const handleModelReady = useCallback((geometry) => {
    setFootModel(geometry);
    setIsLoading(false);
  }, []);

  // Handle export functionality
  const handleExport = useCallback((format = 'stl') => {
    if (!footModel) {
      console.warn('No model to export');
      return;
    }

    try {
      const exportedData = exportFootModel(footModel, format);
      
      // Create and download file
      const blob = new Blob([exportedData], { 
        type: format === 'stl' ? 'application/sla' : 'text/plain' 
      });
      
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `palmilha-ortopedica.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      console.log(`Model exported as ${format.toUpperCase()}`);
    } catch (error) {
      console.error('Export failed:', error);
    }
  }, [footModel]);

  // Handle reset functionality
  const handleReset = useCallback(() => {
    setParameters(FOOT_DIMENSIONS);
    setSelectedTool('rotate');
    
    // Reset camera view if viewChanger is available
    if (viewChanger) {
      viewChanger('isometric');
    }
  }, [viewChanger]);

  return (
    <div className="orthofoot-app">
      <Toolbar
        selectedTool={selectedTool}
        onToolChange={handleToolChange}
        onExport={handleExport}
        onReset={handleReset}
      />
      
      <div className="viewer-container" style={{ position: 'relative', flex: 1 }}>
        <Viewer3D
          model={footModel}
          tool={selectedTool}
          parameters={parameters}
          onViewChange={handleViewChange}
          onModelReady={handleModelReady}
        />
        
        <Controls
          onParameterChange={handleParameterChange}
          onViewChange={viewChanger}
        />

        {/* View Control Buttons */}
        {viewChanger && (
          <div className="view-controls">
            <button 
              className="view-button" 
              onClick={() => viewChanger('top')}
              title="Vista Superior"
            >
              ⬆️
            </button>
            <button 
              className="view-button" 
              onClick={() => viewChanger('front')}
              title="Vista Frontal"
            >
              ⬅️
            </button>
            <button 
              className="view-button" 
              onClick={() => viewChanger('side')}
              title="Vista Lateral"
            >
              ➡️
            </button>
            <button 
              className="view-button" 
              onClick={() => viewChanger('isometric')}
              title="Vista Isométrica"
            >
              🔄
            </button>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="loading-spinner fade-in">
            <div className="spinner"></div>
            <div>Gerando modelo anatômico...</div>
          </div>
        )}

        {/* Status Information */}
        <div 
          className="status-info"
          style={{
            position: 'absolute',
            top: '10px',
            left: '10px',
            background: 'rgba(240, 240, 240, 0.9)',
            color: '#333',
            padding: '8px 12px',
            borderRadius: '4px',
            fontSize: '12px',
            zIndex: 100
          }}
        >
          <div>Ferramenta: {getToolName(selectedTool)}</div>
          <div>Modelo: {footModel ? 'Carregado' : 'Gerando...'}</div>
        </div>
      </div>
    </div>
  );
};

// Helper function to get tool display name
function getToolName(toolId) {
  const toolNames = {
    rotate: 'Rotação',
    zoom: 'Zoom',
    pan: 'Panorâmica',
    measure: 'Medição',
    edit: 'Edição',
    export: 'Exportação',
    print: 'Impressão 3D'
  };
  
  return toolNames[toolId] || toolId;
}

export default OrthoFootApp;