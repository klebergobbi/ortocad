export interface InsoleParameters {
  toeRadius: number;
  insideWidth: number;
  outsideWidth: number;
  instepOffset: number;
  outstepOffset: number;
  heelRadius: number;
  totalLength: number;
  height: number;
  adjustableArchSupport: boolean;
}

export interface ReferencePoint {
  id: string;
  position: [number, number, number];
  label: string;
}

export interface InsoleGeometry {
  vertices: Float32Array;
  indices: Uint16Array;
  normals: Float32Array;
  uvs: Float32Array;
}

export interface ExportOptions {
  format: 'STL' | 'OBJ' | 'AMF';
  includeTexture: boolean;
  scale: number;
}