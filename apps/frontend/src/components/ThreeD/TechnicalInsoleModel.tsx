import React, { useRef, useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { 
  TechnicalInsoleGeometry, 
  TechnicalInsoleParams, 
  defaultTechnicalParams 
} from './TechnicalInsoleGeometry';

/**
 * Componente de renderização da palmilha técnica
 * Implementa as especificações exatas de material e iluminação
 */

export interface TechnicalInsoleModelProps {
  params?: Partial<TechnicalInsoleParams>;
  showWireframe?: boolean;
  showNormals?: boolean;
  enableQualityAnalysis?: boolean;
  onGeometryUpdate?: (geometry: THREE.BufferGeometry) => void;
  color?: string;
  roughness?: number;
  metalness?: number;
  envMapIntensity?: number;
}

export const TechnicalInsoleModel: React.FC<TechnicalInsoleModelProps> = ({
  params = {},
  showWireframe = false,
  showNormals = false,
  enableQualityAnalysis = false,
  onGeometryUpdate,
  color = '#A4D65E', // RGB: (164, 214, 94)
  roughness = 0.15,
  metalness = 0.0,
  envMapIntensity = 0.8
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const wireframeRef = useRef<THREE.LineSegments>(null);
  const normalHelperRef = useRef<THREE.Group>(null);
  const qualityAnalysisRef = useRef<THREE.Group>(null);
  
  // Combinar parâmetros padrão com os fornecidos
  const finalParams = useMemo(() => ({
    ...defaultTechnicalParams,
    ...params
  }), [params]);

  // Gerar geometria
  const { geometry, technicalData } = useMemo(() => {
    const insoleGeometry = new TechnicalInsoleGeometry(finalParams);
    const geo = insoleGeometry.getGeometry();
    const data = insoleGeometry.exportManufacturingData();
    
    return {
      geometry: geo,
      technicalData: data
    };
  }, [finalParams]);

  // Material principal com especificações técnicas
  const material = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color(color),
      roughness: roughness,
      metalness: metalness,
      envMapIntensity: envMapIntensity,
      side: THREE.DoubleSide,
      transparent: false,
      opacity: 1.0,
      // Sem reflexões especulares intensas
      // Superfície Lambert-like
      flatShading: false,
      vertexColors: false
    });
  }, [color, roughness, metalness, envMapIntensity]);

  // Material wireframe
  const wireframeMaterial = useMemo(() => {
    return new THREE.LineBasicMaterial({
      color: 0x000000,
      opacity: 0.3,
      transparent: true,
      linewidth: 1
    });
  }, []);

  // Efeito para notificar sobre atualizações de geometria
  useEffect(() => {
    if (onGeometryUpdate && geometry) {
      onGeometryUpdate(geometry);
    }
  }, [geometry, onGeometryUpdate]);

  // Helpers para visualização de normais
  const normalHelper = useMemo(() => {
    if (!showNormals || !geometry) return null;
    
    const helper = new THREE.BufferGeometry();
    const positions = geometry.attributes.position.array as Float32Array;
    const normals = geometry.attributes.normal.array as Float32Array;
    
    const normalPositions: number[] = [];
    const normalLength = 2.0;
    
    for (let i = 0; i < positions.length; i += 3) {
      const x = positions[i];
      const y = positions[i + 1];
      const z = positions[i + 2];
      
      const nx = normals[i];
      const ny = normals[i + 1];
      const nz = normals[i + 2];
      
      // Linha da posição do vértice
      normalPositions.push(x, y, z);
      // Para a ponta da normal
      normalPositions.push(
        x + nx * normalLength,
        y + ny * normalLength,
        z + nz * normalLength
      );
    }
    
    helper.setAttribute('position', new THREE.Float32BufferAttribute(normalPositions, 3));
    
    return helper;
  }, [geometry, showNormals]);

  // Análise de qualidade visual
  const qualityAnalysis = useMemo(() => {
    if (!enableQualityAnalysis || !geometry) return null;
    
    const analysis = {
      curvatureVisualization: null as THREE.Points | null,
      thicknessVisualization: null as THREE.Points | null,
      continuityCheck: null as THREE.Points | null
    };
    
    // Visualização de curvatura (zebra stripes simulada)
    const positions = geometry.attributes.position.array as Float32Array;
    const normals = geometry.attributes.normal.array as Float32Array;
    const curvatureColors: number[] = [];
    
    for (let i = 0; i < positions.length; i += 3) {
      const nx = normals[i];
      const ny = normals[i + 1];
      const nz = normals[i + 2];
      
      // Calcular curvatura aproximada baseada na variação da normal
      const curvature = Math.abs(nx) + Math.abs(ny) + Math.abs(nz);
      
      // Cor baseada na curvatura
      if (curvature > 0.8) {
        curvatureColors.push(1, 0, 0); // Vermelho = alta curvatura
      } else if (curvature > 0.5) {
        curvatureColors.push(1, 1, 0); // Amarelo = média curvatura
      } else {
        curvatureColors.push(0, 1, 0); // Verde = baixa curvatura
      }
    }
    
    const curvatureGeometry = new THREE.BufferGeometry();
    curvatureGeometry.setAttribute('position', geometry.attributes.position);
    curvatureGeometry.setAttribute('color', new THREE.Float32BufferAttribute(curvatureColors, 3));
    
    analysis.curvatureVisualization = new THREE.Points(
      curvatureGeometry,
      new THREE.PointsMaterial({
        vertexColors: true,
        size: 0.5,
        transparent: true,
        opacity: 0.7
      })
    );
    
    return analysis;
  }, [geometry, enableQualityAnalysis]);

  // Animação e updates
  useFrame((state) => {
    if (meshRef.current && enableQualityAnalysis) {
      // Rotação suave para análise
      meshRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.2) * 0.1;
    }
  });

  return (
    <group>
      {/* Modelo principal */}
      <mesh
        ref={meshRef}
        geometry={geometry}
        material={material}
        castShadow={true}
        receiveShadow={true}
      />
      
      {/* Wireframe */}
      {showWireframe && (
        <lineSegments
          ref={wireframeRef}
          geometry={new THREE.WireframeGeometry(geometry)}
          material={wireframeMaterial}
        />
      )}
      
      {/* Helpers de normais */}
      {showNormals && normalHelper && (
        <group ref={normalHelperRef}>
          <lineSegments
            geometry={normalHelper}
            material={new THREE.LineBasicMaterial({ color: 0x0000ff, opacity: 0.5, transparent: true })}
          />
        </group>
      )}
      
      {/* Análise de qualidade */}
      {enableQualityAnalysis && qualityAnalysis && (
        <group ref={qualityAnalysisRef}>
          {qualityAnalysis.curvatureVisualization && (
            <primitive object={qualityAnalysis.curvatureVisualization} />
          )}
        </group>
      )}
    </group>
  );
};

/**
 * Configuração de iluminação técnica
 * Implementa especificações de iluminação: 45° acima, 30° lateral
 */
export const TechnicalInsoleSceneLighting: React.FC = () => {
  return (
    <>
      {/* Luz principal: 45° acima, 30° lateral */}
      <directionalLight
        intensity={1.0}
        position={[30, 45, 30]}
        castShadow={true}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={200}
        shadow-camera-left={-50}
        shadow-camera-right={50}
        shadow-camera-top={50}
        shadow-camera-bottom={-50}
        shadow-radius={5}
        shadow-bias={-0.0001}
      />
      
      {/* Luz de preenchimento: 20-30% da intensidade principal */}
      <ambientLight intensity={0.25} />
      
      {/* Luz de contorno suave */}
      <directionalLight
        intensity={0.3}
        position={[-20, 20, -20]}
        castShadow={false}
      />
      
      {/* Iluminação ambiente para detalhes */}
      <hemisphereLight
        intensity={0.2}
        groundColor={0x404040}
        color={0xffffff}
      />
    </>
  );
};

/**
 * Controles de parâmetros técnicos
 */
export interface TechnicalInsoleControlsProps {
  params: TechnicalInsoleParams;
  onChange: (params: TechnicalInsoleParams) => void;
  onExport?: (format: 'stl' | 'obj' | 'ply') => void;
  onValidate?: () => void;
}

export const TechnicalInsoleControls: React.FC<TechnicalInsoleControlsProps> = ({
  params,
  onChange,
  onExport,
  onValidate
}) => {
  const handleParamChange = (key: keyof TechnicalInsoleParams, value: number) => {
    onChange({
      ...params,
      [key]: value
    });
  };

  return (
    <div className="technical-insole-controls" style={{ 
      position: 'absolute', 
      top: 10, 
      left: 10, 
      background: 'rgba(0,0,0,0.8)', 
      color: 'white', 
      padding: '10px',
      borderRadius: '5px',
      fontSize: '12px',
      maxWidth: '300px'
    }}>
      <h3>Parâmetros Técnicos</h3>
      
      <div>
        <label>Comprimento: {params.length}mm</label>
        <input
          type="range"
          min="200"
          max="300"
          step="1"
          value={params.length}
          onChange={(e) => handleParamChange('length', parseFloat(e.target.value))}
        />
      </div>
      
      <div>
        <label>Largura Máxima: {params.maxWidth}mm</label>
        <input
          type="range"
          min="60"
          max="120"
          step="1"
          value={params.maxWidth}
          onChange={(e) => handleParamChange('maxWidth', parseFloat(e.target.value))}
        />
      </div>
      
      <div>
        <label>Altura do Arco: {params.archHeight}mm</label>
        <input
          type="range"
          min="15"
          max="25"
          step="0.5"
          value={params.archHeight}
          onChange={(e) => handleParamChange('archHeight', parseFloat(e.target.value))}
        />
      </div>
      
      <div>
        <label>Profundidade do Calcanhar: {params.heelDepth}mm</label>
        <input
          type="range"
          min="2"
          max="8"
          step="0.5"
          value={params.heelDepth}
          onChange={(e) => handleParamChange('heelDepth', parseFloat(e.target.value))}
        />
      </div>
      
      <div>
        <label>Concavidade do Arco: {params.archConcavity}mm</label>
        <input
          type="range"
          min="5"
          max="15"
          step="0.5"
          value={params.archConcavity}
          onChange={(e) => handleParamChange('archConcavity', parseFloat(e.target.value))}
        />
      </div>
      
      <div>
        <label>Resolução da Malha: {params.meshResolution}mm</label>
        <input
          type="range"
          min="0.5"
          max="2.0"
          step="0.1"
          value={params.meshResolution}
          onChange={(e) => handleParamChange('meshResolution', parseFloat(e.target.value))}
        />
      </div>
      
      <div style={{ marginTop: '10px', display: 'flex', gap: '5px' }}>
        {onExport && (
          <>
            <button onClick={() => onExport('stl')}>Export STL</button>
            <button onClick={() => onExport('obj')}>Export OBJ</button>
            <button onClick={() => onExport('ply')}>Export PLY</button>
          </>
        )}
        {onValidate && (
          <button onClick={onValidate}>Validar</button>
        )}
      </div>
      
      <div style={{ marginTop: '10px', fontSize: '10px', color: '#ccc' }}>
        <div>Especificações Técnicas:</div>
        <div>• Continuidade G2</div>
        <div>• Tolerância: ±0.1mm</div>
        <div>• Espessura mín: 2.0mm</div>
        <div>• Raio mín: 3.0mm</div>
      </div>
    </div>
  );
};

export default TechnicalInsoleModel;