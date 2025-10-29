import React, { useState } from 'react';
import { FOOT_DIMENSIONS } from '../utils/geometryUtils.js';

const Controls = ({ onParameterChange, onViewChange }) => {
  const [parameters, setParameters] = useState({
    length: FOOT_DIMENSIONS.length,
    width: FOOT_DIMENSIONS.width,
    archHeight: FOOT_DIMENSIONS.archHeight,
    thickness: FOOT_DIMENSIONS.thickness,
    heelWidth: FOOT_DIMENSIONS.heelWidth,
    toesWidth: FOOT_DIMENSIONS.toesWidth
  });

  const [corrections, setCorrections] = useState({
    medialArchSupport: 1.0,
    metatarsalSupport: 0.5,
    heelCup: 0.8,
    lateralSupport: 0.3
  });

  const handleParameterChange = (param, value) => {
    const newParameters = { ...parameters, [param]: value };
    setParameters(newParameters);
    
    if (onParameterChange) {
      onParameterChange(newParameters);
    }
  };

  const handleCorrectionChange = (correction, value) => {
    const newCorrections = { ...corrections, [correction]: value };
    setCorrections(newCorrections);
    
    if (onParameterChange) {
      onParameterChange({ corrections: newCorrections });
    }
  };

  const handleViewPreset = (view) => {
    if (onViewChange) {
      onViewChange(view);
    }
  };

  return (
    <div className="controls-panel">
      <div className="controls-section">
        <h3>Dimensões</h3>
        
        <div className="control-group">
          <label className="control-label">Comprimento: {parameters.length.toFixed(1)} cm</label>
          <input
            type="range"
            className="control-slider"
            min="15"
            max="35"
            step="0.5"
            value={parameters.length}
            onChange={(e) => handleParameterChange('length', parseFloat(e.target.value))}
          />
        </div>

        <div className="control-group">
          <label className="control-label">Largura: {parameters.width.toFixed(1)} cm</label>
          <input
            type="range"
            className="control-slider"
            min="6"
            max="15"
            step="0.2"
            value={parameters.width}
            onChange={(e) => handleParameterChange('width', parseFloat(e.target.value))}
          />
        </div>

        <div className="control-group">
          <label className="control-label">Altura do Arco: {parameters.archHeight.toFixed(1)} cm</label>
          <input
            type="range"
            className="control-slider"
            min="0"
            max="5"
            step="0.1"
            value={parameters.archHeight}
            onChange={(e) => handleParameterChange('archHeight', parseFloat(e.target.value))}
          />
        </div>

        <div className="control-group">
          <label className="control-label">Espessura: {parameters.thickness.toFixed(1)} cm</label>
          <input
            type="range"
            className="control-slider"
            min="0.2"
            max="2"
            step="0.1"
            value={parameters.thickness}
            onChange={(e) => handleParameterChange('thickness', parseFloat(e.target.value))}
          />
        </div>
      </div>

      <div className="controls-section">
        <h3>Correções Ortopédicas</h3>
        
        <div className="control-group">
          <label className="control-label">Suporte Arco Medial: {corrections.medialArchSupport.toFixed(1)}</label>
          <input
            type="range"
            className="control-slider"
            min="0"
            max="2"
            step="0.1"
            value={corrections.medialArchSupport}
            onChange={(e) => handleCorrectionChange('medialArchSupport', parseFloat(e.target.value))}
          />
        </div>

        <div className="control-group">
          <label className="control-label">Almofada Metatarsal: {corrections.metatarsalSupport.toFixed(1)}</label>
          <input
            type="range"
            className="control-slider"
            min="0"
            max="1"
            step="0.1"
            value={corrections.metatarsalSupport}
            onChange={(e) => handleCorrectionChange('metatarsalSupport', parseFloat(e.target.value))}
          />
        </div>

        <div className="control-group">
          <label className="control-label">Concha do Calcanhar: {corrections.heelCup.toFixed(1)}</label>
          <input
            type="range"
            className="control-slider"
            min="0"
            max="1.5"
            step="0.1"
            value={corrections.heelCup}
            onChange={(e) => handleCorrectionChange('heelCup', parseFloat(e.target.value))}
          />
        </div>

        <div className="control-group">
          <label className="control-label">Suporte Lateral: {corrections.lateralSupport.toFixed(1)}</label>
          <input
            type="range"
            className="control-slider"
            min="0"
            max="1"
            step="0.1"
            value={corrections.lateralSupport}
            onChange={(e) => handleCorrectionChange('lateralSupport', parseFloat(e.target.value))}
          />
        </div>
      </div>

      <div className="controls-section">
        <h3>Visualização</h3>
        
        <div className="view-controls">
          <button 
            className="view-button" 
            onClick={() => handleViewPreset('top')}
          >
            Vista Superior
          </button>
          <button 
            className="view-button" 
            onClick={() => handleViewPreset('side')}
          >
            Vista Lateral
          </button>
          <button 
            className="view-button" 
            onClick={() => handleViewPreset('front')}
          >
            Vista Frontal
          </button>
          <button 
            className="view-button" 
            onClick={() => handleViewPreset('isometric')}
          >
            Vista Isométrica
          </button>
        </div>
      </div>

      <div className="controls-section">
        <h3>Medidas</h3>
        <div style={{ fontSize: '12px', color: '#666' }}>
          <div>Volume: {(parameters.length * parameters.width * parameters.thickness * 0.7).toFixed(1)} cm³</div>
          <div>Área: {(parameters.length * parameters.width * 0.75).toFixed(1)} cm²</div>
          <div>Peso est.: {(parameters.length * parameters.width * parameters.thickness * 0.3).toFixed(0)}g</div>
        </div>
      </div>
    </div>
  );
};

export default Controls;