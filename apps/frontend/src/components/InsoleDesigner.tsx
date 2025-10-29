import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment } from '@react-three/drei'
import { ErrorBoundary } from 'react-error-boundary'
import * as THREE from 'three'
import ProfessionalInsoleModel from './ThreeD/ProfessionalInsoleModel'
import { 
  ArrowBack,
  Settings,
  Save,
  Print,
  CloudUpload,
  Undo,
  Redo,
  ZoomIn,
  ZoomOut,
  CenterFocusStrong,
  Tune
} from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import { useState, Suspense, useMemo, useCallback } from 'react'
import FileImportModal from './FileImport/FileImportModal'

// Importar estilos modernos
import '../styles/design-tokens.css'
import '../styles/components.css'
import '../styles/layout.css'
import '../styles/insole-designer.css'
import '../styles/professional-design.css'

interface ImportedFile {
  id: string;
  name: string;
  type: 'baropodometry' | 'scan3d' | 'plantigraphy';
  visible: boolean;
  opacity: number;
  scale: number;
  offsetX: number;
  offsetY: number;
}

interface OrthopedicElement {
  id: string;
  name: string;
  category: string;
  description: string;
  thumbnail: string;
  defaultThickness: number;
  minThickness: number;
  maxThickness: number;
  shoreValues: number[];
  applications: string[];
}

interface PlacedElement {
  id: string;
  elementId: string;
  name: string;
  thickness: number;
  shoreValue: number;
  position: { x: number; y: number };
  rotation: number;
  scale: number;
}

const InsoleDesigner = () => {
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [importModalOpen, setImportModalOpen] = useState(false)
  const [importedFiles, setImportedFiles] = useState<ImportedFile[]>([])
  const [placedElements, setPlacedElements] = useState<PlacedElement[]>([])
  const [insoleSize, setInsoleSize] = useState<number>(40)
  const [insoleFoot, setInsoleFoot] = useState<'left' | 'right'>('right')
  const [shoeType, setShoeType] = useState<'tenis' | 'chinelo' | 'sapato-feminino' | 'sapato-masculino' | 'tres-quartos'>('tenis')
  const [useCustomMeasurement, setUseCustomMeasurement] = useState(false)
  const [customLength, setCustomLength] = useState(260)
  const [customWidth, setCustomWidth] = useState(90)
  const [customHeight, setCustomHeight] = useState(6)
  
  // View control states
  const [showGrid, setShowGrid] = useState(true)
  const [showMeasurements, setShowMeasurements] = useState(false)
  const [wireframe, setWireframe] = useState(false)
  const [showLayers, setShowLayers] = useState(false)
  const [view3D, setView3D] = useState<'3d' | 'top' | 'side' | 'front'>('3d')
  
  // Validação simplificada para o novo layout

  const handleImportFiles = (files: any[]) => {
    const newFiles: ImportedFile[] = files.map(file => ({
      id: file.id,
      name: file.name,
      type: file.type,
      visible: true,
      opacity: 0.8,
      scale: 1,
      offsetX: 0,
      offsetY: 0,
    }));
    setImportedFiles(prev => [...prev, ...newFiles]);
  };

  const handleUpdateFile = (fileId: string, updates: Partial<ImportedFile>) => {
    setImportedFiles(prev => prev.map(file => 
      file.id === fileId ? { ...file, ...updates } : file
    ));
  };

  const handleRemoveFile = (fileId: string) => {
    setImportedFiles(prev => prev.filter(file => file.id !== fileId));
  };

  const handleCenterFile = (fileId: string) => {
    setImportedFiles(prev => prev.map(file => 
      file.id === fileId ? { ...file, offsetX: 0, offsetY: 0 } : file
    ));
  };

  // Handlers simplificados para o novo layout

  const shoeTypeOptions = [
    { value: 'tenis', label: 'Tênis' },
    { value: 'chinelo', label: 'Chinelo' },
    { value: 'sapato-feminino', label: 'Sapato Feminino' },
    { value: 'sapato-masculino', label: 'Sapato Masculino' },
    { value: 'tres-quartos', label: '3/4' }
  ];

  return (
    <div style={{ 
      height: '100vh', 
      display: 'flex', 
      flexDirection: 'column',
      backgroundColor: '#f8fafc'
    }}>
      {/* Header Compacto */}
      <header style={{
        height: '60px',
        backgroundColor: '#1e293b',
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        padding: '0 1rem',
        borderBottom: '1px solid #334155',
        zIndex: 1000
      }}>
        <button
          style={{
            background: 'none',
            border: 'none',
            color: 'white',
            padding: '8px',
            borderRadius: '4px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            marginRight: '1rem'
          }}
          onClick={() => navigate('/')}
          title="Voltar ao Dashboard"
        >
          <ArrowBack />
        </button>
        
        <div style={{ flex: 1 }}>
          <span style={{ fontSize: '1.125rem', fontWeight: '600' }}>Designer de Palmilhas</span>
          <span style={{ fontSize: '0.75rem', opacity: 0.7, marginLeft: '0.5rem' }}>
            {useCustomMeasurement 
              ? `${customLength}×${customWidth}×${customHeight}mm`
              : `Tamanho BR ${insoleSize}`
            } • {insoleFoot === 'left' ? 'Esquerdo' : 'Direito'}
          </span>
        </div>
        
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button 
            style={{
              backgroundColor: '#475569',
              color: 'white',
              border: 'none',
              padding: '6px 12px',
              borderRadius: '4px',
              fontSize: '0.875rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
            onClick={() => setImportModalOpen(true)}
            title="Importar Arquivos"
          >
            <CloudUpload style={{ fontSize: '1rem' }} />
            Importar
          </button>
          
          <button style={{
            backgroundColor: '#059669',
            color: 'white',
            border: 'none',
            padding: '6px 12px',
            borderRadius: '4px',
            fontSize: '0.875rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }} title="Salvar">
            <Save style={{ fontSize: '1rem' }} />
            Salvar
          </button>
          
          <button style={{
            backgroundColor: '#2563eb',
            color: 'white',
            border: 'none',
            padding: '6px 12px',
            borderRadius: '4px',
            fontSize: '0.875rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }} title="Exportar">
            <Print style={{ fontSize: '1rem' }} />
            Exportar
          </button>
        </div>
      </header>

      {/* Layout Principal: Sidebar + Viewport */}
      <div style={{ 
        flex: 1, 
        display: 'flex',
        overflow: 'hidden'
      }}>
        {/* Sidebar Esquerda com Todos os Controles */}
        <aside style={{
          width: '320px',
          backgroundColor: 'white',
          borderRight: '1px solid #e2e8f0',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}>
          {/* Toolbar de Ações Rápidas */}
          <div style={{
            padding: '1rem',
            borderBottom: '1px solid #e2e8f0',
            backgroundColor: '#f8fafc'
          }}>
            <div style={{ 
              display: 'flex', 
              gap: '0.5rem',
              marginBottom: '0.75rem'
            }}>
              <button style={{
                backgroundColor: '#64748b',
                color: 'white',
                border: 'none',
                padding: '6px',
                borderRadius: '4px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center'
              }} title="Desfazer">
                <Undo style={{ fontSize: '1rem' }} />
              </button>
              <button style={{
                backgroundColor: '#64748b',
                color: 'white',
                border: 'none',
                padding: '6px',
                borderRadius: '4px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center'
              }} title="Refazer">
                <Redo style={{ fontSize: '1rem' }} />
              </button>
              
              <div style={{ width: '1px', backgroundColor: '#cbd5e1', margin: '0 0.5rem' }} />
              
              <button style={{
                backgroundColor: '#64748b',
                color: 'white',
                border: 'none',
                padding: '6px',
                borderRadius: '4px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center'
              }} title="Zoom In">
                <ZoomIn style={{ fontSize: '1rem' }} />
              </button>
              <button style={{
                backgroundColor: '#64748b',
                color: 'white',
                border: 'none',
                padding: '6px',
                borderRadius: '4px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center'
              }} title="Zoom Out">
                <ZoomOut style={{ fontSize: '1rem' }} />
              </button>
              <button style={{
                backgroundColor: '#64748b',
                color: 'white',
                border: 'none',
                padding: '6px',
                borderRadius: '4px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center'
              }} title="Centralizar">
                <CenterFocusStrong style={{ fontSize: '1rem' }} />
              </button>
            </div>
          </div>
          
          {/* Área de Controles Scrollável */}
          <div style={{
            flex: 1,
            overflowY: 'auto',
            padding: '1rem'
          }}>
            {/* Configurações da Palmilha */}
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                marginBottom: '1rem'
              }}>
                <Tune style={{ fontSize: '1.125rem', color: '#374151' }} />
                <h3 style={{
                  margin: 0,
                  fontSize: '1rem',
                  fontWeight: '600',
                  color: '#374151'
                }}>
                  Configurações da Palmilha
                </h3>
              </div>
              
              {/* Tipo de Calçado */}
              <div style={{ marginBottom: '1rem' }}>
                <label style={{
                  display: 'block',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  color: '#374151',
                  marginBottom: '0.5rem'
                }}>
                  Tipo de Calçado
                </label>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: '0.5rem'
                }}>
                  {shoeTypeOptions.map(option => (
                    <button
                      key={option.value}
                      style={{
                        padding: '0.5rem',
                        border: shoeType === option.value ? '2px solid #2563eb' : '1px solid #d1d5db',
                        borderRadius: '4px',
                        backgroundColor: shoeType === option.value ? '#eff6ff' : 'white',
                        color: shoeType === option.value ? '#2563eb' : '#374151',
                        fontSize: '0.75rem',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setShoeType(option.value as any);
                      }}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Seleção de Pé */}
              <div style={{ marginBottom: '1rem' }}>
                <label style={{
                  display: 'block',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  color: '#374151',
                  marginBottom: '0.5rem'
                }}>
                  Lateralidade
                </label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    style={{
                      flex: 1,
                      padding: '0.5rem',
                      border: insoleFoot === 'left' ? '2px solid #e53e3e' : '1px solid #d1d5db',
                      borderRadius: '4px',
                      backgroundColor: insoleFoot === 'left' ? '#fef2f2' : 'white',
                      color: insoleFoot === 'left' ? '#e53e3e' : '#374151',
                      fontSize: '0.875rem',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setInsoleFoot('left');
                    }}
                  >
                    Pé Esquerdo
                  </button>
                  <button
                    style={{
                      flex: 1,
                      padding: '0.5rem',
                      border: insoleFoot === 'right' ? '2px solid #22c55e' : '1px solid #d1d5db',
                      borderRadius: '4px',
                      backgroundColor: insoleFoot === 'right' ? '#f0fdf4' : 'white',
                      color: insoleFoot === 'right' ? '#22c55e' : '#374151',
                      fontSize: '0.875rem',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setInsoleFoot('right');
                    }}
                  >
                    Pé Direito
                  </button>
                </div>
              </div>

              {/* Medidas */}
              <div style={{ marginBottom: '1rem' }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '0.5rem'
                }}>
                  <label style={{
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    color: '#374151'
                  }}>
                    Medidas Customizadas
                  </label>
                  <input
                    type="checkbox"
                    checked={useCustomMeasurement}
                    onChange={(e) => setUseCustomMeasurement(e.target.checked)}
                    style={{ cursor: 'pointer' }}
                  />
                </div>

                {!useCustomMeasurement ? (
                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '0.75rem',
                      color: '#6b7280',
                      marginBottom: '0.25rem'
                    }}>
                      Tamanho BR
                    </label>
                    <select 
                      value={insoleSize}
                      onChange={(e) => setInsoleSize(Number(e.target.value))}
                      style={{
                        width: '100%',
                        padding: '0.5rem',
                        border: '1px solid #d1d5db',
                        borderRadius: '4px',
                        fontSize: '0.875rem'
                      }}
                    >
                      {[33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48].map(size => (
                        <option key={size} value={size}>{size}</option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gap: '0.5rem' }}>
                    <div>
                      <label style={{ fontSize: '0.75rem', color: '#6b7280' }}>Comprimento (mm)</label>
                      <input
                        type="number"
                        value={customLength}
                        onChange={(e) => setCustomLength(parseInt(e.target.value) || 0)}
                        min={150}
                        max={400}
                        style={{
                          width: '100%',
                          padding: '0.5rem',
                          border: '1px solid #d1d5db',
                          borderRadius: '4px',
                          fontSize: '0.875rem'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.75rem', color: '#6b7280' }}>Largura (mm)</label>
                      <input
                        type="number"
                        value={customWidth}
                        onChange={(e) => setCustomWidth(parseInt(e.target.value) || 0)}
                        min={50}
                        max={150}
                        style={{
                          width: '100%',
                          padding: '0.5rem',
                          border: '1px solid #d1d5db',
                          borderRadius: '4px',
                          fontSize: '0.875rem'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.75rem', color: '#6b7280' }}>Altura (mm)</label>
                      <input
                        type="number"
                        value={customHeight}
                        onChange={(e) => setCustomHeight(parseInt(e.target.value) || 0)}
                        min={3}
                        max={30}
                        style={{
                          width: '100%',
                          padding: '0.5rem',
                          border: '1px solid #d1d5db',
                          borderRadius: '4px',
                          fontSize: '0.875rem'
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Controles de Visualização */}
              <div style={{ marginBottom: '1rem' }}>
                <label style={{
                  display: 'block',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  color: '#374151',
                  marginBottom: '0.5rem'
                }}>
                  Visualização
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem' }}>
                  <button
                    style={{
                      padding: '0.5rem',
                      border: showGrid ? '2px solid #2563eb' : '1px solid #d1d5db',
                      borderRadius: '4px',
                      backgroundColor: showGrid ? '#eff6ff' : 'white',
                      color: showGrid ? '#2563eb' : '#374151',
                      fontSize: '0.75rem',
                      cursor: 'pointer'
                    }}
                    onClick={() => setShowGrid(!showGrid)}
                  >
                    Grid
                  </button>
                  <button
                    style={{
                      padding: '0.5rem',
                      border: wireframe ? '2px solid #2563eb' : '1px solid #d1d5db',
                      borderRadius: '4px',
                      backgroundColor: wireframe ? '#eff6ff' : 'white',
                      color: wireframe ? '#2563eb' : '#374151',
                      fontSize: '0.75rem',
                      cursor: 'pointer'
                    }}
                    onClick={() => setWireframe(!wireframe)}
                  >
                    Wireframe
                  </button>
                  <button
                    style={{
                      padding: '0.5rem',
                      border: showMeasurements ? '2px solid #2563eb' : '1px solid #d1d5db',
                      borderRadius: '4px',
                      backgroundColor: showMeasurements ? '#eff6ff' : 'white',
                      color: showMeasurements ? '#2563eb' : '#374151',
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                      gridColumn: 'span 2'
                    }}
                    onClick={() => setShowMeasurements(!showMeasurements)}
                  >
                    Medidas Anatômicas
                  </button>
                </div>
              </div>

              {/* Resumo do Status */}
              <div style={{
                padding: '0.75rem',
                backgroundColor: '#f0fdf4',
                border: '1px solid #bbf7d0',
                borderRadius: '4px',
                marginBottom: '1rem'
              }}>
                <div style={{ fontSize: '0.75rem', color: '#166534', fontWeight: '500' }}>
                  ✓ Pronto para análise
                </div>
                <div style={{ fontSize: '0.625rem', color: '#065f46', marginTop: '0.25rem' }}>
                  {useCustomMeasurement 
                    ? `${customLength}×${customWidth}×${customHeight}mm`
                    : `BR ${insoleSize}`
                  } • {shoeTypeOptions.find(opt => opt.value === shoeType)?.label}
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Viewport 3D Central */}
        <main style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: '#ffffff',
          position: 'relative'
        }}>
          {/* Canvas 3D com Error Boundary */}
          <ErrorBoundary
            fallbackRender={({ error, resetErrorBoundary }: { error: Error; resetErrorBoundary: () => void }) => (
              <div style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#f8fafc',
                padding: '2rem'
              }}>
                <div style={{ textAlign: 'center', color: '#ef4444', marginBottom: '1rem' }}>
                  Erro na renderização 3D: {error.message}
                </div>
                <button 
                  onClick={resetErrorBoundary}
                  style={{
                    backgroundColor: '#2563eb',
                    color: 'white',
                    border: 'none',
                    padding: '0.5rem 1rem',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  Tentar Novamente
                </button>
              </div>
            )}
            onError={(error: Error) => {
              console.error('Erro na renderização 3D:', error);
            }}
          >
            <Canvas 
              camera={{ position: [0, 8, 5], fov: 50 }}
              onCreated={({ gl }) => {
                gl.toneMapping = THREE.ACESFilmicToneMapping;
                gl.outputColorSpace = THREE.SRGBColorSpace;
                gl.shadowMap.enabled = true;
                gl.shadowMap.type = THREE.PCFSoftShadowMap;
              }}
              onError={(error) => {
                console.error('Erro no Canvas:', error);
              }}
              style={{ width: '100%', height: '100%' }}
            >
              <Suspense fallback={
                <mesh position={[0, 0, 0]}>
                  <boxGeometry args={[0.1, 0.1, 0.1]} />
                  <meshBasicMaterial color="#2563eb" />
                </mesh>
              }>
                {/* Iluminação otimizada para visualização técnica */}
                <ambientLight intensity={0.6} color="#404040" />
                
                {/* Luz direcional principal */}
                <directionalLight 
                  position={[5, 8, 3]} 
                  intensity={1.0} 
                  castShadow
                  shadow-mapSize-width={2048}
                  shadow-mapSize-height={2048}
                />
                
                {/* Luz de preenchimento */}
                <directionalLight 
                  position={[-3, 4, -2]} 
                  intensity={0.4} 
                  color="#ffffff"
                />
                
                {/* Luz de contorno */}
                <directionalLight 
                  position={[0, 3, -5]} 
                  intensity={0.3} 
                  color="#ffffff"
                />
                
                <ProfessionalInsoleModel
                  placedElements={placedElements}
                  importedFiles={importedFiles}
                  size={useCustomMeasurement ? customLength : insoleSize}
                  width={useCustomMeasurement ? customWidth : undefined}
                  height={useCustomMeasurement ? customHeight : undefined}
                  foot={insoleFoot}
                  shoeType={shoeType}
                  useCustomMeasurement={useCustomMeasurement}
                  showGrid={showGrid}
                  showMeasurements={showMeasurements}
                  wireframe={wireframe}
                />
                
                <Environment preset="studio" />
                <OrbitControls 
                  enablePan 
                  enableZoom 
                  enableRotate 
                  minPolarAngle={0}
                  maxPolarAngle={Math.PI}
                  minDistance={2}
                  maxDistance={20}
                  target={[0, 0, 0]}
                  enableDamping
                  dampingFactor={0.05}
                  screenSpacePanning={true}
                  panSpeed={0.5}
                  rotateSpeed={1.0}
                  zoomSpeed={0.8}
                />
              </Suspense>
            </Canvas>
          </ErrorBoundary>
        </main>

      </div>

      {/* Modal de Importação */}
      <FileImportModal
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        onImport={handleImportFiles}
      />
    </div>
  )
}

export default InsoleDesigner