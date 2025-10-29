import * as THREE from 'three';

// Constants for foot dimensions and anatomy
export const FOOT_DIMENSIONS = {
  length: 25,
  width: 10,
  archHeight: 2.5,
  heelWidth: 6,
  toesWidth: 9,
  thickness: 0.5
};

export const ANATOMY_CURVES = {
  medialArch: {
    points: [
      [0, 0, 0],
      [7, -1, 1.5],
      [12, -1.5, 2.5],
      [18, -1, 1],
      [25, 0, 0]
    ],
    tension: 0.5
  },
  lateralBorder: {
    points: [
      [0, 5, 0],
      [8, 5, 0.5],
      [15, 4.5, 0.3],
      [25, 4, 0]
    ],
    tension: 0.3
  }
};

export const COLORS = {
  background: '#2B4A7C',
  footModel: '#D4B08A',
  supportBase: '#0066FF',
  interface: '#F0F0F0',
  text: '#FFFFFF',
  accent: '#00D4AA'
};

export const LIGHTING = {
  ambient: {
    color: 0xffffff,
    intensity: 0.4
  },
  directional: {
    color: 0xffffff,
    intensity: 0.8,
    position: [10, 10, 5],
    castShadow: true
  },
  point: {
    color: 0xffffff,
    intensity: 0.3,
    position: [0, 0, 10]
  }
};

export const CAMERA_SETTINGS = {
  position: [15, 15, 15],
  target: [0, 0, 0],
  fov: 45,
  near: 0.1,
  far: 1000,
  enableDamping: true,
  dampingFactor: 0.05,
  enableZoom: true,
  enableRotate: true,
  enablePan: true,
  maxPolarAngle: Math.PI * 0.8,
  minDistance: 5,
  maxDistance: 50
};

// B-spline interpolation for smooth curves
export function createBSplineCurve(points, tension = 0.5) {
  const curve = new THREE.CatmullRomCurve3(
    points.map(point => new THREE.Vector3(point[0], point[1], point[2]))
  );
  curve.tension = tension;
  return curve;
}

// Generate foot outline based on anatomical curves
export function generateFootOutline() {
  const { length, width, heelWidth, toesWidth } = FOOT_DIMENSIONS;
  
  const points = [];
  const segments = 50;
  
  // Generate medial (inner) curve
  const medialCurve = createBSplineCurve(ANATOMY_CURVES.medialArch.points, ANATOMY_CURVES.medialArch.tension);
  const medialPoints = medialCurve.getPoints(segments);
  
  // Generate lateral (outer) curve
  const lateralCurve = createBSplineCurve(ANATOMY_CURVES.lateralBorder.points, ANATOMY_CURVES.lateralBorder.tension);
  const lateralPoints = lateralCurve.getPoints(segments);
  
  // Combine curves to create complete foot outline
  for (let i = 0; i < medialPoints.length; i++) {
    points.push(medialPoints[i]);
  }
  
  // Add lateral border in reverse
  for (let i = lateralPoints.length - 1; i >= 0; i--) {
    points.push(lateralPoints[i]);
  }
  
  return points;
}

// Create 3D foot geometry with proper thickness and arch
export function createFootGeometry() {
  const outlinePoints = generateFootOutline();
  const { thickness, archHeight } = FOOT_DIMENSIONS;
  
  // Create extruded geometry from foot outline
  const shape = new THREE.Shape();
  
  if (outlinePoints.length > 0) {
    shape.moveTo(outlinePoints[0].x, outlinePoints[0].y);
    for (let i = 1; i < outlinePoints.length; i++) {
      shape.lineTo(outlinePoints[i].x, outlinePoints[i].y);
    }
    shape.closePath();
  }
  
  // Extrude settings for basic thickness
  const extrudeSettings = {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.1,
    bevelSegments: 3
  };
  
  const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  
  // Apply arch deformation
  applyArchDeformation(geometry);
  
  // Compute vertex normals for smooth shading
  geometry.computeVertexNormals();
  
  return geometry;
}

// Apply anatomical arch deformation to the geometry
function applyArchDeformation(geometry) {
  const positions = geometry.attributes.position;
  const { length, archHeight } = FOOT_DIMENSIONS;
  
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const y = positions.getY(i);
    const z = positions.getZ(i);
    
    // Calculate arch influence based on position
    const normalizedX = x / length;
    const archInfluence = Math.sin(normalizedX * Math.PI) * archHeight;
    
    // Apply medial arch lift (more prominent on inner side)
    const medialFactor = Math.max(0, 1 - Math.abs(y) / 5);
    const newZ = z + (archInfluence * medialFactor * 0.3);
    
    positions.setZ(i, newZ);
  }
  
  positions.needsUpdate = true;
}

// Create support base geometry
export function createSupportBase() {
  const geometry = new THREE.BoxGeometry(30, 12, 1);
  const material = new THREE.MeshPhongMaterial({
    color: COLORS.supportBase,
    transparent: true,
    opacity: 0.7,
    roughness: 0.1,
    metalness: 0.2
  });
  
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(0, 0, -0.5);
  mesh.receiveShadow = true;
  
  return mesh;
}

// Create coordinate axes helper
export function createCoordinateAxes() {
  const axesHelper = new THREE.AxesHelper(5);
  axesHelper.position.set(-12, -5, 0);
  return axesHelper;
}

// Foot material configuration
export function createFootMaterial() {
  return new THREE.MeshPhongMaterial({
    color: COLORS.footModel,
    shininess: 30,
    transparent: false,
    side: THREE.DoubleSide,
    flatShading: false
  });
}

// Validate foot parameters
export function validateFootParameters(params) {
  const { length, width, archHeight } = params;
  
  const errors = [];
  
  if (length < 15 || length > 35) {
    errors.push('Foot length must be between 15-35 cm');
  }
  
  if (width < 6 || width > 15) {
    errors.push('Foot width must be between 6-15 cm');
  }
  
  if (archHeight < 0 || archHeight > 5) {
    errors.push('Arch height must be between 0-5 cm');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

// Export foot model to different formats
export function exportFootModel(geometry, format = 'stl') {
  switch (format.toLowerCase()) {
    case 'stl':
      return exportToSTL(geometry);
    case 'obj':
      return exportToOBJ(geometry);
    case 'json':
      return exportToJSON(geometry);
    default:
      throw new Error(`Unsupported format: ${format}`);
  }
}

// STL export utility
function exportToSTL(geometry) {
  const positions = geometry.attributes.position;
  const indices = geometry.index;
  
  let stlString = 'solid foot_model\n';
  
  for (let i = 0; i < indices.count; i += 3) {
    const a = indices.getX(i);
    const b = indices.getX(i + 1);
    const c = indices.getX(i + 2);
    
    const va = new THREE.Vector3().fromBufferAttribute(positions, a);
    const vb = new THREE.Vector3().fromBufferAttribute(positions, b);
    const vc = new THREE.Vector3().fromBufferAttribute(positions, c);
    
    const cb = new THREE.Vector3().subVectors(vc, vb);
    const ab = new THREE.Vector3().subVectors(va, vb);
    const normal = new THREE.Vector3().crossVectors(cb, ab).normalize();
    
    stlString += `  facet normal ${normal.x} ${normal.y} ${normal.z}\n`;
    stlString += '    outer loop\n';
    stlString += `      vertex ${va.x} ${va.y} ${va.z}\n`;
    stlString += `      vertex ${vb.x} ${vb.y} ${vb.z}\n`;
    stlString += `      vertex ${vc.x} ${vc.y} ${vc.z}\n`;
    stlString += '    endloop\n';
    stlString += '  endfacet\n';
  }
  
  stlString += 'endsolid foot_model\n';
  return stlString;
}

// OBJ export utility
function exportToOBJ(geometry) {
  const positions = geometry.attributes.position;
  const indices = geometry.index;
  
  let objString = '# OBJ file generated by OrthoFoot 3D\n';
  objString += 'o foot_model\n';
  
  // Export vertices
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const y = positions.getY(i);
    const z = positions.getZ(i);
    objString += `v ${x} ${y} ${z}\n`;
  }
  
  // Export faces
  for (let i = 0; i < indices.count; i += 3) {
    const a = indices.getX(i) + 1; // OBJ indices start at 1
    const b = indices.getX(i + 1) + 1;
    const c = indices.getX(i + 2) + 1;
    objString += `f ${a} ${b} ${c}\n`;
  }
  
  return objString;
}

// JSON export utility
function exportToJSON(geometry) {
  return JSON.stringify({
    metadata: {
      generator: 'OrthoFoot 3D',
      version: '1.0',
      type: 'Geometry'
    },
    data: geometry.toJSON()
  }, null, 2);
}