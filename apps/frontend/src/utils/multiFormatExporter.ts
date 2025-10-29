import * as THREE from 'three';

export interface ExportOptions {
  format: 'stl' | 'obj';
  binary?: boolean; // Para STL, usar formato binário ou ASCII
  scale?: number;   // Escala para conversão de unidades
  mergeGeometries?: boolean; // Mesclar todas as geometrias em uma
  includeNormals?: boolean;  // Incluir normais nos arquivos
  precision?: number; // Número de casas decimais
}

export interface ExportResult {
  data: Blob;
  filename: string;
  size: number;
  format: string;
}

export class MultiFormatExporter {
  
  /**
   * Exporta um modelo 3D em formato STL ou OBJ
   */
  public static exportModel(
    objects: THREE.Object3D[],
    options: ExportOptions = { format: 'stl' }
  ): Promise<ExportResult> {
    const {
      format = 'stl',
      binary = true,
      scale = 1,
      mergeGeometries = true,
      includeNormals = true,
      precision = 6
    } = options;

    // Coletar todas as geometrias
    const geometries = this.collectGeometries(objects, scale);
    
    if (geometries.length === 0) {
      throw new Error('Nenhuma geometria válida encontrada para exportação');
    }

    // Mesclar geometrias se solicitado
    const finalGeometry = mergeGeometries 
      ? this.mergeGeometries(geometries)
      : geometries[0];

    // Gerar normais se necessário
    if (includeNormals && !finalGeometry.attributes.normal) {
      finalGeometry.computeVertexNormals();
    }

    switch (format) {
      case 'stl':
        return this.exportSTL(finalGeometry, binary, precision);
      case 'obj':
        return this.exportOBJ(finalGeometry, includeNormals, precision);
      default:
        throw new Error(`Formato de exportação não suportado: ${format}`);
    }
  }

  /**
   * Coleta todas as geometrias dos objetos 3D
   */
  private static collectGeometries(
    objects: THREE.Object3D[], 
    scale: number
  ): THREE.BufferGeometry[] {
    const geometries: THREE.BufferGeometry[] = [];

    const processObject = (obj: THREE.Object3D) => {
      if (obj instanceof THREE.Mesh && obj.geometry) {
        const geometry = obj.geometry.clone();
        
        // Aplicar transformações do objeto
        const matrix = obj.matrixWorld.clone();
        if (scale !== 1) {
          matrix.scale(new THREE.Vector3(scale, scale, scale));
        }
        geometry.applyMatrix4(matrix);
        
        geometries.push(geometry);
      }

      // Processar filhos recursivamente
      obj.children.forEach(child => processObject(child));
    };

    objects.forEach(obj => processObject(obj));
    return geometries;
  }

  /**
   * Mescla múltiplas geometrias em uma única
   */
  private static mergeGeometries(geometries: THREE.BufferGeometry[]): THREE.BufferGeometry {
    if (geometries.length === 1) {
      return geometries[0];
    }

    // Usar BufferGeometryUtils para mesclar eficientemente
    const mergedGeometry = new THREE.BufferGeometry();
    
    // Calcular totais
    let totalVertices = 0;
    let totalIndices = 0;
    
    for (const geo of geometries) {
      const positions = geo.attributes.position;
      if (positions) {
        totalVertices += positions.count;
      }
      
      const indices = geo.index;
      if (indices) {
        totalIndices += indices.count;
      } else {
        totalIndices += positions ? positions.count : 0;
      }
    }

    // Criar arrays combinados
    const mergedPositions = new Float32Array(totalVertices * 3);
    const mergedNormals = new Float32Array(totalVertices * 3);
    const mergedIndices = new Uint32Array(totalIndices);

    let vertexOffset = 0;
    let indexOffset = 0;
    let currentVertexIndex = 0;

    for (const geo of geometries) {
      const positions = geo.attributes.position;
      const normals = geo.attributes.normal;
      const indices = geo.index;

      if (positions) {
        // Copiar posições
        mergedPositions.set(positions.array, vertexOffset);
        
        // Copiar normais se existirem
        if (normals) {
          mergedNormals.set(normals.array, vertexOffset);
        }

        // Copiar/gerar índices
        if (indices) {
          for (let i = 0; i < indices.count; i++) {
            mergedIndices[indexOffset + i] = indices.array[i] + currentVertexIndex;
          }
          indexOffset += indices.count;
        } else {
          // Gerar índices sequenciais
          for (let i = 0; i < positions.count; i++) {
            mergedIndices[indexOffset + i] = currentVertexIndex + i;
          }
          indexOffset += positions.count;
        }

        vertexOffset += positions.count * 3;
        currentVertexIndex += positions.count;
      }
    }

    // Configurar geometria mesclada
    mergedGeometry.setAttribute('position', new THREE.BufferAttribute(mergedPositions, 3));
    
    if (mergedNormals.some(n => n !== 0)) {
      mergedGeometry.setAttribute('normal', new THREE.BufferAttribute(mergedNormals, 3));
    }
    
    mergedGeometry.setIndex(new THREE.BufferAttribute(mergedIndices, 1));

    return mergedGeometry;
  }

  /**
   * Exporta geometria em formato STL
   */
  private static async exportSTL(
    geometry: THREE.BufferGeometry,
    binary: boolean,
    precision: number
  ): Promise<ExportResult> {
    const positions = geometry.attributes.position;
    const indices = geometry.index;

    if (!positions) {
      throw new Error('Geometria não possui atributo de posição');
    }

    if (binary) {
      return this.exportSTLBinary(geometry);
    } else {
      return this.exportSTLAscii(geometry, precision);
    }
  }

  /**
   * Exporta STL em formato binário
   */
  private static async exportSTLBinary(geometry: THREE.BufferGeometry): Promise<ExportResult> {
    const positions = geometry.attributes.position;
    const normals = geometry.attributes.normal;
    const indices = geometry.index;

    // Calcular número de triângulos
    const triangleCount = indices ? indices.count / 3 : positions.count / 3;
    
    // Header (80 bytes) + número de triângulos (4 bytes) + triângulos (50 bytes cada)
    const bufferSize = 80 + 4 + (triangleCount * 50);
    const buffer = new ArrayBuffer(bufferSize);
    const view = new DataView(buffer);
    
    let offset = 0;

    // Header (80 bytes) - pode ser qualquer coisa
    const headerText = 'OrthoCAD STL Export';
    const encoder = new TextEncoder();
    const headerBytes = encoder.encode(headerText);
    for (let i = 0; i < Math.min(headerBytes.length, 80); i++) {
      view.setUint8(offset + i, headerBytes[i]);
    }
    offset += 80;

    // Número de triângulos
    view.setUint32(offset, triangleCount, true);
    offset += 4;

    // Triângulos
    for (let i = 0; i < triangleCount; i++) {
      const i0 = indices ? indices.array[i * 3] : i * 3;
      const i1 = indices ? indices.array[i * 3 + 1] : i * 3 + 1;
      const i2 = indices ? indices.array[i * 3 + 2] : i * 3 + 2;

      // Calcular normal do triângulo
      const v0 = new THREE.Vector3(
        positions.array[i0 * 3],
        positions.array[i0 * 3 + 1],
        positions.array[i0 * 3 + 2]
      );
      const v1 = new THREE.Vector3(
        positions.array[i1 * 3],
        positions.array[i1 * 3 + 1],
        positions.array[i1 * 3 + 2]
      );
      const v2 = new THREE.Vector3(
        positions.array[i2 * 3],
        positions.array[i2 * 3 + 1],
        positions.array[i2 * 3 + 2]
      );

      const normal = new THREE.Vector3()
        .crossVectors(
          new THREE.Vector3().subVectors(v1, v0),
          new THREE.Vector3().subVectors(v2, v0)
        )
        .normalize();

      // Escrever normal
      view.setFloat32(offset, normal.x, true); offset += 4;
      view.setFloat32(offset, normal.y, true); offset += 4;
      view.setFloat32(offset, normal.z, true); offset += 4;

      // Escrever vértices
      view.setFloat32(offset, v0.x, true); offset += 4;
      view.setFloat32(offset, v0.y, true); offset += 4;
      view.setFloat32(offset, v0.z, true); offset += 4;

      view.setFloat32(offset, v1.x, true); offset += 4;
      view.setFloat32(offset, v1.y, true); offset += 4;
      view.setFloat32(offset, v1.z, true); offset += 4;

      view.setFloat32(offset, v2.x, true); offset += 4;
      view.setFloat32(offset, v2.y, true); offset += 4;
      view.setFloat32(offset, v2.z, true); offset += 4;

      // Attribute byte count (sempre 0)
      view.setUint16(offset, 0, true); offset += 2;
    }

    const blob = new Blob([buffer], { type: 'application/octet-stream' });
    
    return {
      data: blob,
      filename: 'palmilha.stl',
      size: blob.size,
      format: 'STL Binary'
    };
  }

  /**
   * Exporta STL em formato ASCII
   */
  private static async exportSTLAscii(geometry: THREE.BufferGeometry, precision: number): Promise<ExportResult> {
    const positions = geometry.attributes.position;
    const indices = geometry.index;
    
    const triangleCount = indices ? indices.count / 3 : positions.count / 3;
    
    let stlText = 'solid OrthoCAD_Palmilha\n';

    for (let i = 0; i < triangleCount; i++) {
      const i0 = indices ? indices.array[i * 3] : i * 3;
      const i1 = indices ? indices.array[i * 3 + 1] : i * 3 + 1;
      const i2 = indices ? indices.array[i * 3 + 2] : i * 3 + 2;

      // Vértices
      const v0 = new THREE.Vector3(
        positions.array[i0 * 3],
        positions.array[i0 * 3 + 1],
        positions.array[i0 * 3 + 2]
      );
      const v1 = new THREE.Vector3(
        positions.array[i1 * 3],
        positions.array[i1 * 3 + 1],
        positions.array[i1 * 3 + 2]
      );
      const v2 = new THREE.Vector3(
        positions.array[i2 * 3],
        positions.array[i2 * 3 + 1],
        positions.array[i2 * 3 + 2]
      );

      // Calcular normal
      const normal = new THREE.Vector3()
        .crossVectors(
          new THREE.Vector3().subVectors(v1, v0),
          new THREE.Vector3().subVectors(v2, v0)
        )
        .normalize();

      stlText += `  facet normal ${normal.x.toFixed(precision)} ${normal.y.toFixed(precision)} ${normal.z.toFixed(precision)}\n`;
      stlText += `    outer loop\n`;
      stlText += `      vertex ${v0.x.toFixed(precision)} ${v0.y.toFixed(precision)} ${v0.z.toFixed(precision)}\n`;
      stlText += `      vertex ${v1.x.toFixed(precision)} ${v1.y.toFixed(precision)} ${v1.z.toFixed(precision)}\n`;
      stlText += `      vertex ${v2.x.toFixed(precision)} ${v2.y.toFixed(precision)} ${v2.z.toFixed(precision)}\n`;
      stlText += `    endloop\n`;
      stlText += `  endfacet\n`;
    }

    stlText += 'endsolid OrthoCAD_Palmilha\n';

    const blob = new Blob([stlText], { type: 'text/plain' });
    
    return {
      data: blob,
      filename: 'palmilha.stl',
      size: blob.size,
      format: 'STL ASCII'
    };
  }

  /**
   * Exporta geometria em formato OBJ
   */
  private static async exportOBJ(
    geometry: THREE.BufferGeometry,
    includeNormals: boolean,
    precision: number
  ): Promise<ExportResult> {
    const positions = geometry.attributes.position;
    const normals = geometry.attributes.normal;
    const uvs = geometry.attributes.uv;
    const indices = geometry.index;

    let objText = '# OrthoCAD Palmilha Export\n';
    objText += '# Generated by OrthoCAD 3D Designer\n\n';

    // Vértices
    objText += '# Vertices\n';
    for (let i = 0; i < positions.count; i++) {
      const x = positions.array[i * 3].toFixed(precision);
      const y = positions.array[i * 3 + 1].toFixed(precision);
      const z = positions.array[i * 3 + 2].toFixed(precision);
      objText += `v ${x} ${y} ${z}\n`;
    }

    // Normais
    if (includeNormals && normals) {
      objText += '\n# Normals\n';
      for (let i = 0; i < normals.count; i++) {
        const x = normals.array[i * 3].toFixed(precision);
        const y = normals.array[i * 3 + 1].toFixed(precision);
        const z = normals.array[i * 3 + 2].toFixed(precision);
        objText += `vn ${x} ${y} ${z}\n`;
      }
    }

    // Coordenadas de textura
    if (uvs) {
      objText += '\n# Texture Coordinates\n';
      for (let i = 0; i < uvs.count; i++) {
        const u = uvs.array[i * 2].toFixed(precision);
        const v = uvs.array[i * 2 + 1].toFixed(precision);
        objText += `vt ${u} ${v}\n`;
      }
    }

    // Faces
    objText += '\n# Faces\n';
    const triangleCount = indices ? indices.count / 3 : positions.count / 3;
    
    for (let i = 0; i < triangleCount; i++) {
      const i0 = (indices ? indices.array[i * 3] : i * 3) + 1; // OBJ usa índices 1-based
      const i1 = (indices ? indices.array[i * 3 + 1] : i * 3 + 1) + 1;
      const i2 = (indices ? indices.array[i * 3 + 2] : i * 3 + 2) + 1;

      if (includeNormals && normals && uvs) {
        objText += `f ${i0}/${i0}/${i0} ${i1}/${i1}/${i1} ${i2}/${i2}/${i2}\n`;
      } else if (includeNormals && normals) {
        objText += `f ${i0}//${i0} ${i1}//${i1} ${i2}//${i2}\n`;
      } else if (uvs) {
        objText += `f ${i0}/${i0} ${i1}/${i1} ${i2}/${i2}\n`;
      } else {
        objText += `f ${i0} ${i1} ${i2}\n`;
      }
    }

    const blob = new Blob([objText], { type: 'text/plain' });
    
    return {
      data: blob,
      filename: 'palmilha.obj',
      size: blob.size,
      format: 'OBJ'
    };
  }

  /**
   * Download do arquivo exportado
   */
  public static downloadExportedFile(result: ExportResult): void {
    const url = URL.createObjectURL(result.data);
    const link = document.createElement('a');
    link.href = url;
    link.download = result.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  /**
   * Valida se a geometria é adequada para exportação
   */
  public static validateGeometry(geometry: THREE.BufferGeometry): {
    isValid: boolean;
    issues: string[];
    triangleCount: number;
    vertexCount: number;
  } {
    const issues: string[] = [];
    const positions = geometry.attributes.position;
    
    if (!positions) {
      issues.push('Geometria não possui atributo de posição');
      return { isValid: false, issues, triangleCount: 0, vertexCount: 0 };
    }

    const vertexCount = positions.count;
    const indices = geometry.index;
    const triangleCount = indices ? indices.count / 3 : vertexCount / 3;

    if (vertexCount === 0) {
      issues.push('Geometria não possui vértices');
    }

    if (triangleCount === 0) {
      issues.push('Geometria não possui faces');
    }

    if (vertexCount > 1000000) {
      issues.push('Geometria muito complexa (> 1M vértices), considere simplificar');
    }

    // Verificar vértices degenerados
    let degenerateCount = 0;
    for (let i = 0; i < triangleCount; i++) {
      const i0 = indices ? indices.array[i * 3] : i * 3;
      const i1 = indices ? indices.array[i * 3 + 1] : i * 3 + 1;
      const i2 = indices ? indices.array[i * 3 + 2] : i * 3 + 2;

      if (i0 === i1 || i1 === i2 || i2 === i0) {
        degenerateCount++;
      }
    }

    if (degenerateCount > 0) {
      issues.push(`${degenerateCount} triângulos degenerados encontrados`);
    }

    return {
      isValid: issues.length === 0,
      issues,
      triangleCount,
      vertexCount
    };
  }

  /**
   * Otimiza geometria para exportação
   */
  public static optimizeForExport(geometry: THREE.BufferGeometry): THREE.BufferGeometry {
    const optimized = geometry.clone();
    
    // Remover atributos desnecessários para exportação
    const attributesToKeep = ['position', 'normal', 'uv'];
    Object.keys(optimized.attributes).forEach(attr => {
      if (!attributesToKeep.includes(attr)) {
        optimized.deleteAttribute(attr);
      }
    });

    // Recomputar normais se necessário
    if (!optimized.attributes.normal) {
      optimized.computeVertexNormals();
    }

    // Centralize na origem se muito deslocado
    const box = new THREE.Box3().setFromBufferAttribute(optimized.attributes.position);
    const center = box.getCenter(new THREE.Vector3());
    
    if (center.length() > 1000) {
      optimized.translate(-center.x, -center.y, -center.z);
    }

    return optimized;
  }
}

export default MultiFormatExporter;