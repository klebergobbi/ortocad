import React, { useState, useEffect } from 'react';
import { 
  ViewInAr,
  CropRotate, 
  ThreeDRotation,
  CenterFocusStrong,
  FlipCameraAndroid,
  PhotoCamera,
  MoreVert
} from '@mui/icons-material';
import { ViewManager } from './ViewManager';

interface ViewControlButtonsProps {
  viewManager: ViewManager;
  onViewChange?: (viewName: string) => void;
  compact?: boolean;
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
}

interface ViewPreset {
  name: string;
  position: string;
  icon: React.ReactElement;
  description: string;
}

const ViewControlButtons: React.FC<ViewControlButtonsProps> = ({
  viewManager,
  onViewChange,
  compact = false,
  position = 'top-right'
}) => {
  const [currentView, setCurrentView] = useState('isometric');
  const [isExpanded, setIsExpanded] = useState(!compact);
  const [isAnimating, setIsAnimating] = useState(false);

  const viewPresets: ViewPreset[] = [
    {
      name: 'top',
      position: 'Superior',
      icon: <ViewInAr />,
      description: 'Vista superior da palmilha'
    },
    {
      name: 'bottom',
      position: 'Inferior',
      icon: <ViewInAr style={{ transform: 'rotateX(180deg)' }} />,
      description: 'Vista inferior da palmilha'
    },
    {
      name: 'front',
      position: 'Frontal',
      icon: <CropRotate />,
      description: 'Vista frontal'
    },
    {
      name: 'back',
      position: 'Posterior',
      icon: <CropRotate style={{ transform: 'rotateY(180deg)' }} />,
      description: 'Vista posterior'
    },
    {
      name: 'left',
      position: 'Lateral Esquerda',
      icon: <ThreeDRotation style={{ transform: 'rotateY(-90deg)' }} />,
      description: 'Vista lateral esquerda'
    },
    {
      name: 'right',
      position: 'Lateral Direita',
      icon: <ThreeDRotation style={{ transform: 'rotateY(90deg)' }} />,
      description: 'Vista lateral direita'
    },
    {
      name: 'isometric',
      position: 'Isométrica',
      icon: <ThreeDRotation />,
      description: 'Vista isométrica (padrão)'
    },
    {
      name: 'perspective',
      position: 'Perspectiva',
      icon: <FlipCameraAndroid />,
      description: 'Vista em perspectiva'
    }
  ];

  useEffect(() => {
    if (viewManager) {
      viewManager.setOnViewChangeCallback((viewName: string) => {
        setCurrentView(viewName);
        if (onViewChange) {
          onViewChange(viewName);
        }
      });
    }
  }, [viewManager, onViewChange]);

  const handleViewChange = async (viewName: string) => {
    if (isAnimating || !viewManager || currentView === viewName) {
      return;
    }

    setIsAnimating(true);
    try {
      await viewManager.animateToView(viewName, 800);
    } catch (error) {
      console.error('Erro ao mudar vista:', error);
    } finally {
      setIsAnimating(false);
    }
  };

  const handleCycleViews = async (direction: 'next' | 'previous') => {
    if (isAnimating || !viewManager) return;

    setIsAnimating(true);
    try {
      await viewManager.cycleViews(direction);
    } catch (error) {
      console.error('Erro ao alternar vistas:', error);
    } finally {
      setIsAnimating(false);
    }
  };

  const handleFocusModel = async () => {
    if (isAnimating || !viewManager) return;

    setIsAnimating(true);
    try {
      // Assumir que há um método para obter o modelo principal
      // await viewManager.focusOnModel(mainModel);
    } catch (error) {
      console.error('Erro ao focar modelo:', error);
    } finally {
      setIsAnimating(false);
    }
  };

  const handleCaptureView = () => {
    if (!viewManager) return;
    
    try {
      const thumbnail = viewManager.captureViewThumbnail(512);
      
      // Criar link para download
      const link = document.createElement('a');
      link.href = thumbnail;
      link.download = `palmilha-vista-${currentView}-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Erro ao capturar vista:', error);
    }
  };

  const getPositionClasses = () => {
    const baseClasses = 'view-controls';
    switch (position) {
      case 'top-left':
        return `${baseClasses} view-controls--top-left`;
      case 'bottom-left':
        return `${baseClasses} view-controls--bottom-left`;
      case 'bottom-right':
        return `${baseClasses} view-controls--bottom-right`;
      default:
        return `${baseClasses} view-controls--top-right`;
    }
  };

  return (
    <div className={getPositionClasses()}>
      {/* Botão de toggle (apenas em modo compacto) */}
      {compact && (
        <button
          className={`view-controls__toggle ${isExpanded ? 'view-controls__toggle--active' : ''}`}
          onClick={() => setIsExpanded(!isExpanded)}
          title="Controles de Vista"
          disabled={isAnimating}
        >
          <MoreVert />
        </button>
      )}

      {/* Painel de controles */}
      <div className={`view-controls__panel ${isExpanded ? 'view-controls__panel--expanded' : ''}`}>
        {/* Botões principais */}
        <div className="view-controls__main-actions">
          <button
            className="view-control-btn view-control-btn--action"
            onClick={() => handleCycleViews('previous')}
            title="Vista Anterior"
            disabled={isAnimating}
          >
            ←
          </button>
          
          <button
            className="view-control-btn view-control-btn--action"
            onClick={() => handleCycleViews('next')}
            title="Próxima Vista"
            disabled={isAnimating}
          >
            →
          </button>
          
          <button
            className="view-control-btn view-control-btn--action"
            onClick={handleFocusModel}
            title="Focar no Modelo"
            disabled={isAnimating}
          >
            <CenterFocusStrong />
          </button>
          
          <button
            className="view-control-btn view-control-btn--action"
            onClick={handleCaptureView}
            title="Capturar Vista"
            disabled={isAnimating}
          >
            <PhotoCamera />
          </button>
        </div>

        {/* Separador */}
        <div className="view-controls__separator"></div>

        {/* Grid de vistas */}
        <div className="view-controls__grid">
          {viewPresets.map((preset) => (
            <button
              key={preset.name}
              className={`view-control-btn ${
                currentView === preset.name ? 'view-control-btn--active' : ''
              } ${isAnimating ? 'view-control-btn--disabled' : ''}`}
              onClick={() => handleViewChange(preset.name)}
              title={preset.description}
              disabled={isAnimating}
            >
              <span className="view-control-btn__icon">
                {preset.icon}
              </span>
              <span className="view-control-btn__label">
                {preset.position}
              </span>
            </button>
          ))}
        </div>

        {/* Indicador de vista atual */}
        <div className="view-controls__current">
          <span className="view-controls__current-label">
            Vista Atual:
          </span>
          <span className="view-controls__current-value">
            {viewPresets.find(p => p.name === currentView)?.position || 'Personalizada'}
          </span>
        </div>
      </div>

      {/* Loading indicator */}
      {isAnimating && (
        <div className="view-controls__loading">
          <div className="view-controls__spinner"></div>
        </div>
      )}
    </div>
  );
};

export default ViewControlButtons;