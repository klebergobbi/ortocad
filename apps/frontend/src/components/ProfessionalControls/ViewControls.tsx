import React from 'react';
import {
  Visibility,
  VisibilityOff,
  GridOn,
  GridOff,
  Straighten,
  Layers,
  ThreeDRotation,
  ViewInAr,
  CameraAlt,
  Wallpaper
} from '@mui/icons-material';

interface ViewControlsProps {
  showGrid: boolean;
  showMeasurements: boolean;
  wireframe: boolean;
  showLayers: boolean;
  view3D: '3d' | 'top' | 'side' | 'front';
  onToggleGrid: () => void;
  onToggleMeasurements: () => void;
  onToggleWireframe: () => void;
  onToggleLayers: () => void;
  onChangeView: (view: '3d' | 'top' | 'side' | 'front') => void;
  onTakeScreenshot: () => void;
}

export default function ViewControls({
  showGrid,
  showMeasurements,
  wireframe,
  showLayers,
  view3D,
  onToggleGrid,
  onToggleMeasurements,
  onToggleWireframe,
  onToggleLayers,
  onChangeView,
  onTakeScreenshot
}: ViewControlsProps) {
  return (
    <div className="view-controls">
      <div className="view-controls__section">
        <h4 className="view-controls__title">Visualização</h4>
        
        <div className="view-controls__buttons">
          <button
            className={`view-control-btn ${showGrid ? 'view-control-btn--active' : ''}`}
            onClick={onToggleGrid}
            title="Grade"
          >
            {showGrid ? <GridOn /> : <GridOff />}
            <span>Grade</span>
          </button>
          
          <button
            className={`view-control-btn ${showMeasurements ? 'view-control-btn--active' : ''}`}
            onClick={onToggleMeasurements}
            title="Medidas"
          >
            <Straighten />
            <span>Medidas</span>
          </button>
          
          <button
            className={`view-control-btn ${wireframe ? 'view-control-btn--active' : ''}`}
            onClick={onToggleWireframe}
            title="Wireframe"
          >
            <Wallpaper />
            <span>Wireframe</span>
          </button>
          
          <button
            className={`view-control-btn ${showLayers ? 'view-control-btn--active' : ''}`}
            onClick={onToggleLayers}
            title="Camadas"
          >
            <Layers />
            <span>Camadas</span>
          </button>
        </div>
      </div>
      
      <div className="view-controls__section">
        <h4 className="view-controls__title">Perspectiva</h4>
        
        <div className="view-controls__perspective">
          <button
            className={`perspective-btn ${view3D === '3d' ? 'perspective-btn--active' : ''}`}
            onClick={() => onChangeView('3d')}
            title="Vista 3D"
          >
            <ThreeDRotation />
            <span>3D</span>
          </button>
          
          <button
            className={`perspective-btn ${view3D === 'top' ? 'perspective-btn--active' : ''}`}
            onClick={() => onChangeView('top')}
            title="Vista Superior"
          >
            <ViewInAr />
            <span>Superior</span>
          </button>
          
          <button
            className={`perspective-btn ${view3D === 'side' ? 'perspective-btn--active' : ''}`}
            onClick={() => onChangeView('side')}
            title="Vista Lateral"
          >
            <ViewInAr style={{ transform: 'rotate(90deg)' }} />
            <span>Lateral</span>
          </button>
          
          <button
            className={`perspective-btn ${view3D === 'front' ? 'perspective-btn--active' : ''}`}
            onClick={() => onChangeView('front')}
            title="Vista Frontal"
          >
            <ViewInAr style={{ transform: 'rotate(180deg)' }} />
            <span>Frontal</span>
          </button>
        </div>
      </div>
      
      <div className="view-controls__actions">
        <button
          className="btn-professional btn-professional--primary"
          onClick={onTakeScreenshot}
          title="Capturar Tela"
        >
          <CameraAlt />
          Capturar
        </button>
      </div>
    </div>
  );
}