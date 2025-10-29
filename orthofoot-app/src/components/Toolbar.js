import React from 'react';

const TOOLBAR_TOOLS = [
  { id: 'rotate', icon: '🔄', tooltip: 'Rotacionar' },
  { id: 'zoom', icon: '🔍', tooltip: 'Zoom' },
  { id: 'pan', icon: '✋', tooltip: 'Mover' },
  { id: 'measure', icon: '📏', tooltip: 'Medir' },
  { id: 'edit', icon: '✏️', tooltip: 'Editar' },
  { id: 'export', icon: '💾', tooltip: 'Exportar' },
  { id: 'print', icon: '🖨️', tooltip: 'Imprimir 3D' }
];

const Toolbar = ({ selectedTool, onToolChange, onExport, onReset }) => {
  const handleToolClick = (toolId) => {
    onToolChange(toolId);
  };

  const handleExport = () => {
    if (onExport) {
      onExport('stl');
    }
  };

  const handleReset = () => {
    if (onReset) {
      onReset();
    }
  };

  return (
    <div className="toolbar">
      <div className="toolbar-left">
        <div className="toolbar-title">OrthoFoot 3D Palmilha</div>
        <div className="toolbar-tools">
          {TOOLBAR_TOOLS.map((tool) => (
            <button
              key={tool.id}
              className={`tool-button ${selectedTool === tool.id ? 'active' : ''}`}
              onClick={() => handleToolClick(tool.id)}
              title={tool.tooltip}
            >
              <span>{tool.icon}</span>
              <div className="tooltip">{tool.tooltip}</div>
            </button>
          ))}
        </div>
      </div>
      
      <div className="toolbar-right">
        <button 
          className="tool-button"
          onClick={handleReset}
          title="Resetar Visualização"
        >
          🔄
          <div className="tooltip">Resetar</div>
        </button>
        
        <button 
          className="tool-button"
          onClick={handleExport}
          title="Exportar STL"
        >
          📤
          <div className="tooltip">Exportar STL</div>
        </button>
      </div>
    </div>
  );
};

export default Toolbar;