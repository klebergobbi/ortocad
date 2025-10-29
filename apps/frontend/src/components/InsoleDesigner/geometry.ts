import * as THREE from 'three';
import { InsoleParameters } from './types';

export function generateInsoleGeometry(parameters: InsoleParameters): THREE.BufferGeometry {
  const {
    toeRadius,
    insideWidth,
    outsideWidth,
    instepOffset,
    outstepOffset,
    heelRadius,
    totalLength,
    height,
  } = parameters;

  const geometry = new THREE.BufferGeometry();
  
  // Create the insole shape using a parametric surface
  const segments = 64;
  const radialSegments = 32;
  
  // Generate the outline curve
  const curve = new THREE.CurvePath<THREE.Vector3>();
  
  // Create anatomical insole shape with bezier curves
  const halfLength = totalLength / 2;
  
  // Toe section (front)
  const toeCurve = new THREE.CubicBezierCurve3(
    new THREE.Vector3(0, halfLength, 0),
    new THREE.Vector3(toeRadius * 0.7, halfLength - toeRadius * 0.3, 0),
    new THREE.Vector3(outsideWidth * 0.8, halfLength - toeRadius * 0.7, 0),
    new THREE.Vector3(outsideWidth, instepOffset, 0)
  );
  curve.add(toeCurve);
  
  // Lateral side (outside)
  const lateralCurve = new THREE.CubicBezierCurve3(
    new THREE.Vector3(outsideWidth, instepOffset, 0),
    new THREE.Vector3(outsideWidth * 0.9, outstepOffset * 0.5, 0),
    new THREE.Vector3(outsideWidth * 0.7, -halfLength * 0.5, 0),
    new THREE.Vector3(heelRadius, -halfLength + heelRadius, 0)
  );
  curve.add(lateralCurve);
  
  // Heel section
  const heelCurve = new THREE.CubicBezierCurve3(
    new THREE.Vector3(heelRadius, -halfLength + heelRadius, 0),
    new THREE.Vector3(heelRadius * 0.5, -halfLength, 0),
    new THREE.Vector3(-heelRadius * 0.5, -halfLength, 0),
    new THREE.Vector3(-heelRadius, -halfLength + heelRadius, 0)
  );
  curve.add(heelCurve);
  
  // Medial side (inside - arch)
  const medialCurve = new THREE.CubicBezierCurve3(
    new THREE.Vector3(-heelRadius, -halfLength + heelRadius, 0),
    new THREE.Vector3(-insideWidth * 0.6, -halfLength * 0.3, 0),
    new THREE.Vector3(-insideWidth * 0.8, outstepOffset * 0.7, 0),
    new THREE.Vector3(-insideWidth, instepOffset, 0)
  );
  curve.add(medialCurve);
  
  // Close the shape back to toe
  const toeCloseCurve = new THREE.CubicBezierCurve3(
    new THREE.Vector3(-insideWidth, instepOffset, 0),
    new THREE.Vector3(-insideWidth * 0.8, halfLength - toeRadius * 0.7, 0),
    new THREE.Vector3(-toeRadius * 0.7, halfLength - toeRadius * 0.3, 0),
    new THREE.Vector3(0, halfLength, 0)
  );
  curve.add(toeCloseCurve);
  
  // Get points from the curve
  const points = curve.getPoints(segments);
  
  // Create the 3D shape by extruding with variable thickness
  const shape = new THREE.Shape();
  points.forEach((point, i) => {
    if (i === 0) {
      shape.moveTo(point.x, point.y);
    } else {
      shape.lineTo(point.x, point.y);
    }
  });
  
  // Extrude settings with custom depth function
  const extrudeSettings = {
    steps: 2,
    depth: 10, // Base thickness
    bevelEnabled: true,
    bevelThickness: 2,
    bevelSize: 1,
    bevelOffset: 0,
    bevelSegments: 8,
  };
  
  // Create extruded geometry
  const extrudedGeometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  
  // Apply anatomical thickness variation
  const positionAttribute = extrudedGeometry.attributes.position;
  const positions = positionAttribute.array;
  
  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i];
    const y = positions[i + 1];
    let z = positions[i + 2];
    
    // Calculate distance from heel and arch
    const distFromHeel = Math.sqrt(x * x + Math.pow(y + halfLength, 2));
    const distFromArch = Math.abs(x + insideWidth * 0.5);
    
    // Vary thickness based on anatomical features
    if (distFromHeel < heelRadius * 1.5) {
      // Thicker at heel (8-12mm)
      z *= 1.2;
    } else if (distFromArch < insideWidth * 0.3 && y < 0) {
      // Thinner at arch (4-6mm)
      z *= 0.6;
    } else if (y > instepOffset * 0.7) {
      // Medium thickness at forefoot (6-8mm)
      z *= 0.8;
    }
    
    positions[i + 2] = z;
  }
  
  // Update the geometry
  positionAttribute.needsUpdate = true;
  extrudedGeometry.computeVertexNormals();
  extrudedGeometry.computeBoundingBox();
  
  return extrudedGeometry;
}

// Export functions for different formats
export function exportToSTL(geometry: THREE.BufferGeometry): ArrayBuffer {
  // STL export implementation
  const positions = geometry.attributes.position.array;
  const normals = geometry.attributes.normal.array;
  const indices = geometry.index ? geometry.index.array : [];
  
  // Binary STL format
  const triangles = indices.length / 3;
  const bufferSize = 84 + triangles * 50;
  const buffer = new ArrayBuffer(bufferSize);
  const view = new DataView(buffer);
  
  // Header (80 bytes) + triangle count (4 bytes)
  let offset = 80;
  view.setUint32(offset, triangles, true);
  offset += 4;
  
  // Write triangles
  for (let i = 0; i < indices.length; i += 3) {
    // Normal
    const normalIndex = indices[i] * 3;
    view.setFloat32(offset, normals[normalIndex], true);
    view.setFloat32(offset + 4, normals[normalIndex + 1], true);
    view.setFloat32(offset + 8, normals[normalIndex + 2], true);
    offset += 12;
    
    // Vertices
    for (let j = 0; j < 3; j++) {
      const vertexIndex = indices[i + j] * 3;
      view.setFloat32(offset, positions[vertexIndex], true);
      view.setFloat32(offset + 4, positions[vertexIndex + 1], true);
      view.setFloat32(offset + 8, positions[vertexIndex + 2], true);
      offset += 12;
    }
    
    // Attribute byte count
    view.setUint16(offset, 0, true);
    offset += 2;
  }
  
  return buffer;
}

export function exportToOBJ(geometry: THREE.BufferGeometry): string {
  const positions = geometry.attributes.position.array;
  const normals = geometry.attributes.normal.array;
  const uvs = geometry.attributes.uv?.array;
  const indices = geometry.index ? geometry.index.array : [];
  
  let obj = '# OrtoCAD Insole Model\n';
  obj += '# Generated by OrtoCAD Insole Designer\n\n';
  
  // Vertices
  for (let i = 0; i < positions.length; i += 3) {
    obj += `v ${positions[i]} ${positions[i + 1]} ${positions[i + 2]}\n`;
  }
  
  // Texture coordinates
  if (uvs) {
    for (let i = 0; i < uvs.length; i += 2) {
      obj += `vt ${uvs[i]} ${uvs[i + 1]}\n`;
    }
  }
  
  // Normals
  for (let i = 0; i < normals.length; i += 3) {
    obj += `vn ${normals[i]} ${normals[i + 1]} ${normals[i + 2]}\n`;
  }
  
  // Faces
  obj += '\n# Faces\n';
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i] + 1;
    const b = indices[i + 1] + 1;
    const c = indices[i + 2] + 1;
    
    if (uvs) {
      obj += `f ${a}/${a}/${a} ${b}/${b}/${b} ${c}/${c}/${c}\n`;
    } else {
      obj += `f ${a}//${a} ${b}//${b} ${c}//${c}\n`;
    }
  }
  
  return obj;
}