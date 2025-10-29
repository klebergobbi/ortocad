import * as THREE from 'three';

export interface OrthopedicGeometryConfig {
  elementType: string;
  thickness: number;
  scale: number;
  color?: string;
}

/**
 * Cria geometrias anatômicas específicas para elementos ortopédicos
 */
export class OrthopedicGeometryFactory {
  
  /**
   * Cria a geometria apropriada baseada no tipo de elemento
   */
  static createGeometry(config: OrthopedicGeometryConfig): THREE.BufferGeometry {
    const { elementType, thickness, scale } = config;
    
    // Normalizar tipo de elemento
    const type = elementType.toLowerCase().replace(/-/g, '_');
    
    switch (type) {
      // ELEMENTOS DO ANTEPÉ
      case 'almofada_metatarsal':
      case 'metatarsal_pad':
      case 'metatarsalgia':
        return this.createMetatarsalPadGeometry(thickness, scale);
        
      case 'neuroma_morton':
      case 'morton_pad':
      case 'recorte_neuroma_morton':
        return this.createNeuromaMortonGeometry(thickness, scale);
        
      case 'metatarsal_bar':
      case 'barra_metatarsal':
        return this.createMetatarsalBarGeometry(thickness, scale);
        
      // ELEMENTOS DE FASCITE PLANTAR
      case 'fasceite_plantar':
      case 'fascite_plantar':
      case 'arch_support':
      case 'suporte_arco_medial':
      case 'medial_arch_support':
        return this.createArchSupportGeometry(thickness, scale);
        
      // ELEMENTOS PÉ PLANO
      case 'pe_plano':
      case 'suporte_arco_lateral':
        return this.createFlatFootSupportGeometry(thickness, scale);
        
      // ELEMENTOS PÉ CAVO
      case 'pe_cavo':
      case 'almofada_calcanear':
      case 'shock_absorber':
        return this.createCavusFootPadGeometry(thickness, scale);
        
      // ELEMENTOS CALCÂNEOS
      case 'heel_cup':
      case 'copo_calcaneo':
      case 'contorno_calcaneo':
        return this.createHeelCupGeometry(thickness, scale);
        
      case 'heel_lift':
      case 'elevacao_calcanea':
        return this.createHeelLiftGeometry(thickness, scale);
        
      case 'heel_ring':
      case 'anel_calcaneo':
        return this.createHeelRingGeometry(thickness, scale);
        
      // ELEMENTOS SESAMÓIDES
      case 'dancer_pad':
      case 'almofada_sesamoide':
        return this.createDancerPadGeometry(thickness, scale);
        
      case 'sesamoid_relief':
      case 'alivio_sesamoide':
        return this.createCutOutGeometry(scale);
        
      // CUNHAS
      case 'lateral_wedge':
      case 'cunha_lateral':
        return this.createWedgeGeometry(thickness, scale, 'lateral');
        
      case 'medial_wedge':
      case 'cunha_medial':
        return this.createWedgeGeometry(thickness, scale, 'medial');
        
      // ELEMENTOS ESPECIAIS
      case 'total_contact':
      case 'contato_total':
        return this.createTotalContactGeometry(thickness, scale);
        
      case 'toe_separator':
      case 'separador_dedos':
        return this.createToeSeparatorGeometry(thickness, scale);
        
      case 'achilles_relief':
      case 'alivio_aquiles':
        return this.createAchillesReliefGeometry(thickness, scale);
        
      case 'protective_dome':
      case 'domo_protetor':
        return this.createProtectiveDomeGeometry(thickness, scale);
        
      case 'lateral_filling':
      case 'preenchimento_lateral':
        return this.createLateralFillingGeometry(thickness, scale);
        
      case 'forefoot_rocker':
      case 'balancim_anterior':
        return this.createForefootRockerGeometry(thickness, scale);
        
      case 'ankle_support':
      case 'suporte_tornozelo':
        return this.createAnkleSupportGeometry(thickness, scale);
        
      case 'stabilizer':
      case 'estabilizador':
        return this.createStabilizerGeometry(thickness, scale);
        
      // CUNHAS
      case 'cunha_medial':
      case 'cunha_lateral':
      case 'cunha_salto':
        return this.createWedgeGeometry(thickness, scale, type);
        
      // ELEMENTOS DE RECORTE (cut-out)
      case 'cut_out':
      case 'orificio':
      case 'descarga':
      case 'esporao_calcaneo':
        return this.createCutOutGeometry(scale);
        
      // BARRA RETROCAPITAL
      case 'barra_retrocapital':
        return this.createRetrocapitalBarGeometry(thickness, scale);
        
      // COPO DE CALCÂNEO
      case 'copo_calcaneo':
      case 'contorno_calcaneo':
        return this.createHeelCupGeometry(thickness, scale);
        
      // ELEVAÇÕES
      case 'elevacao_subprimeiro':
      case 'elevacao_subquinto':
        return this.createElevationGeometry(thickness, scale);
        
      // ELEMENTOS ESPECÍFICOS PARA DEFORMIDADES
      case 'halux_valgus':
      case 'joanete':
        return this.createHalluxValgusGeometry(thickness, scale);
        
      case 'dedos_garra':
      case 'dedos_martelo':
        return this.createClawToeGeometry(thickness, scale);
        
      case 'esporao_calcaneo':
      case 'fascite_esporao':
        return this.createHeelSpurGeometry(thickness, scale);
        
      case 'calcaneo_varo':
      case 'calcaneo_valgo':
        return this.createHeelWedgeGeometry(thickness, scale, elementType.includes('varo'));
        
      case 'drop_metatarsal':
      case 'gota_metatarsal':
        return this.createMetatarsalDropGeometry(thickness, scale);
        
      // PADRÃO: geometria anatômica genérica em formato de almofada
      default:
        return this.createGenericOrthopedicPadGeometry(thickness, scale, elementType);
    }
  }
  
  /**
   * Cria geometria para almofada metatarsal (formato de gota)
   */
  private static createMetatarsalPadGeometry(thickness: number, scale: number): THREE.BufferGeometry {
    const shape = new THREE.Shape();
    
    // Formato de gota anatômica
    shape.moveTo(0, -20 * scale);
    shape.bezierCurveTo(
      -15 * scale, -15 * scale,
      -20 * scale, 0,
      -15 * scale, 15 * scale
    );
    shape.bezierCurveTo(
      -10 * scale, 25 * scale,
      10 * scale, 25 * scale,
      15 * scale, 15 * scale
    );
    shape.bezierCurveTo(
      20 * scale, 0,
      15 * scale, -15 * scale,
      0, -20 * scale
    );
    
    const extrudeSettings = {
      depth: Math.max(thickness, 2),
      bevelEnabled: true,
      bevelThickness: 1,
      bevelSize: 2,
      bevelSegments: 8,
      curveSegments: 24
    };
    
    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }
  
  /**
   * Cria geometria para neuroma de Morton (formato especial com cavidade)
   */
  private static createNeuromaMortonGeometry(thickness: number, scale: number): THREE.BufferGeometry {
    if (thickness === 0) {
      // Elemento de recorte - criar anel
      return new THREE.RingGeometry(8 * scale, 12 * scale, 16);
    }
    
    // Criar forma com cavidade central
    const shape = new THREE.Shape();
    
    // Contorno externo arredondado
    const radius = 15 * scale;
    shape.absarc(0, 0, radius, 0, Math.PI * 2, false);
    
    // Cavidade interna para alívio
    const hole = new THREE.Path();
    hole.absarc(0, 0, radius * 0.4, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    
    const extrudeSettings = {
      depth: Math.max(thickness, 2),
      bevelEnabled: true,
      bevelThickness: 0.5,
      bevelSize: 1,
      bevelSegments: 8
    };
    
    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }
  
  /**
   * Cria geometria para suporte de arco (fascite plantar)
   */
  private static createArchSupportGeometry(thickness: number, scale: number): THREE.BufferGeometry {
    const shape = new THREE.Shape();
    
    // Forma anatômica do arco longitudinal medial
    shape.moveTo(-30 * scale, 0);
    shape.bezierCurveTo(
      -30 * scale, 10 * scale,
      -15 * scale, 15 * scale,
      0, 18 * scale
    );
    shape.bezierCurveTo(
      15 * scale, 15 * scale,
      25 * scale, 10 * scale,
      30 * scale, 0
    );
    shape.bezierCurveTo(
      25 * scale, -5 * scale,
      15 * scale, -8 * scale,
      0, -10 * scale
    );
    shape.bezierCurveTo(
      -15 * scale, -8 * scale,
      -25 * scale, -5 * scale,
      -30 * scale, 0
    );
    
    const extrudeSettings = {
      depth: Math.max(thickness, 4),
      bevelEnabled: true,
      bevelThickness: 2,
      bevelSize: 3,
      bevelSegments: 12,
      curveSegments: 24
    };
    
    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }
  
  /**
   * Cria geometria para suporte de pé plano (meio cilindro)
   */
  private static createFlatFootSupportGeometry(thickness: number, scale: number): THREE.BufferGeometry {
    // Criar meio cilindro para suporte do arco
    const radiusTop = 12 * scale;
    const radiusBottom = 15 * scale;
    const height = Math.max(thickness, 4);
    const radialSegments = 16;
    const heightSegments = 1;
    const openEnded = false;
    const thetaStart = 0;
    const thetaLength = Math.PI; // Meio cilindro
    
    return new THREE.CylinderGeometry(
      radiusTop,
      radiusBottom,
      height,
      radialSegments,
      heightSegments,
      openEnded,
      thetaStart,
      thetaLength
    );
  }
  
  /**
   * Cria geometria para almofada de pé cavo (meia esfera)
   */
  private static createCavusFootPadGeometry(thickness: number, scale: number): THREE.BufferGeometry {
    // Criar meia esfera para almofada
    const radius = 15 * scale;
    const widthSegments = 16;
    const heightSegments = 8;
    const phiStart = 0;
    const phiLength = Math.PI * 2;
    const thetaStart = 0;
    const thetaLength = Math.PI / 2; // Meia esfera
    
    const geometry = new THREE.SphereGeometry(
      radius,
      widthSegments,
      heightSegments,
      phiStart,
      phiLength,
      thetaStart,
      thetaLength
    );
    
    // Ajustar altura baseada na espessura
    geometry.scale(1, thickness / 10, 1);
    
    return geometry;
  }
  
  /**
   * Cria geometria para cunhas (medial, lateral, salto)
   */
  private static createWedgeGeometry(thickness: number, scale: number, type: string): THREE.BufferGeometry {
    const shape = new THREE.Shape();
    
    // Base retangular com inclinação
    const width = 25 * scale;
    const length = 40 * scale;
    
    shape.moveTo(-width/2, -length/2);
    shape.lineTo(width/2, -length/2);
    shape.lineTo(width/2, length/2);
    shape.lineTo(-width/2, length/2);
    shape.closePath();
    
    // Criar geometria com inclinação
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: thickness,
      bevelEnabled: false,
      steps: 2
    });
    
    // Aplicar inclinação baseada no tipo
    const angle = type.includes('medial') ? -0.1 : 0.1;
    const matrix = new THREE.Matrix4().makeRotationZ(angle);
    geometry.applyMatrix4(matrix);
    
    return geometry;
  }
  
  /**
   * Cria geometria para elementos de recorte/alívio
   */
  private static createCutOutGeometry(scale: number): THREE.BufferGeometry {
    // Criar anel para indicar área de recorte
    const innerRadius = 8 * scale;
    const outerRadius = 12 * scale;
    const thetaSegments = 16;
    
    return new THREE.RingGeometry(innerRadius, outerRadius, thetaSegments);
  }
  
  /**
   * Cria geometria para barra retrocapital
   */
  private static createRetrocapitalBarGeometry(thickness: number, scale: number): THREE.BufferGeometry {
    const shape = new THREE.Shape();
    
    // Barra transversal anatômica
    const width = 50 * scale;
    const height = 12 * scale;
    
    shape.moveTo(-width/2, -height/2);
    shape.bezierCurveTo(
      -width/2, 0,
      -width/3, height/2,
      0, height/2
    );
    shape.bezierCurveTo(
      width/3, height/2,
      width/2, 0,
      width/2, -height/2
    );
    shape.bezierCurveTo(
      width/3, -height/2,
      width/6, -height/3,
      0, -height/3
    );
    shape.bezierCurveTo(
      -width/6, -height/3,
      -width/3, -height/2,
      -width/2, -height/2
    );
    
    const extrudeSettings = {
      depth: Math.max(thickness, 3),
      bevelEnabled: true,
      bevelThickness: 0.5,
      bevelSize: 1,
      bevelSegments: 8
    };
    
    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }
  
  /**
   * Cria geometria para copo de calcâneo
   */
  private static createHeelCupGeometry(thickness: number, scale: number): THREE.BufferGeometry {
    const shape = new THREE.Shape();
    
    // Forma em U para envolver o calcâneo
    const radius = 20 * scale;
    const depth = 15 * scale;
    
    shape.moveTo(-radius, 0);
    shape.bezierCurveTo(
      -radius, depth,
      -radius/2, depth*1.2,
      0, depth*1.2
    );
    shape.bezierCurveTo(
      radius/2, depth*1.2,
      radius, depth,
      radius, 0
    );
    shape.lineTo(radius * 0.8, 0);
    shape.bezierCurveTo(
      radius * 0.8, depth * 0.8,
      radius/3, depth * 0.9,
      0, depth * 0.9
    );
    shape.bezierCurveTo(
      -radius/3, depth * 0.9,
      -radius * 0.8, depth * 0.8,
      -radius * 0.8, 0
    );
    shape.closePath();
    
    const extrudeSettings = {
      depth: Math.max(thickness, 5),
      bevelEnabled: true,
      bevelThickness: 1,
      bevelSize: 2,
      bevelSegments: 12
    };
    
    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }
  
  /**
   * Cria geometria para elevações (subprimeiro, subquinto)
   */
  private static createElevationGeometry(thickness: number, scale: number): THREE.BufferGeometry {
    // Criar forma oval para elevação localizada
    const shape = new THREE.Shape();
    
    const a = 12 * scale; // Semi-eixo maior
    const b = 8 * scale;  // Semi-eixo menor
    
    shape.moveTo(a, 0);
    for (let i = 0; i <= 32; i++) {
      const angle = (i / 32) * Math.PI * 2;
      const x = Math.cos(angle) * a;
      const y = Math.sin(angle) * b;
      if (i === 0) {
        shape.moveTo(x, y);
      } else {
        shape.lineTo(x, y);
      }
    }
    shape.closePath();
    
    const extrudeSettings = {
      depth: Math.max(thickness, 3),
      bevelEnabled: true,
      bevelThickness: 0.5,
      bevelSize: 1,
      bevelSegments: 8,
      curveSegments: 16
    };
    
    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }
  
  /**
   * Cria geometria para hálux valgo (joanete)
   */
  private static createHalluxValgusGeometry(thickness: number, scale: number): THREE.BufferGeometry {
    const shape = new THREE.Shape();
    
    // Formato anatômico para alivío do joanete - forma em L
    shape.moveTo(0, 0);
    shape.lineTo(20 * scale, 0);
    shape.bezierCurveTo(
      25 * scale, 0,
      25 * scale, 5 * scale,
      25 * scale, 10 * scale
    );
    shape.lineTo(25 * scale, 25 * scale);
    shape.bezierCurveTo(
      25 * scale, 30 * scale,
      20 * scale, 30 * scale,
      15 * scale, 30 * scale
    );
    shape.lineTo(5 * scale, 30 * scale);
    shape.bezierCurveTo(
      0, 30 * scale,
      0, 25 * scale,
      0, 20 * scale
    );
    shape.closePath();
    
    return new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(thickness, 3),
      bevelEnabled: true,
      bevelThickness: 1,
      bevelSize: 2,
      bevelSegments: 8
    });
  }
  
  /**
   * Cria geometria para dedos em garra/martelo
   */
  private static createClawToeGeometry(thickness: number, scale: number): THREE.BufferGeometry {
    const shape = new THREE.Shape();
    
    // Formato retangular alongado com bordas arredondadas
    const width = 8 * scale;
    const length = 35 * scale;
    const radius = 3 * scale;
    
    shape.moveTo(radius, 0);
    shape.lineTo(length - radius, 0);
    shape.bezierCurveTo(length, 0, length, radius, length, radius);
    shape.lineTo(length, width - radius);
    shape.bezierCurveTo(length, width, length - radius, width, length - radius, width);
    shape.lineTo(radius, width);
    shape.bezierCurveTo(0, width, 0, width - radius, 0, width - radius);
    shape.lineTo(0, radius);
    shape.bezierCurveTo(0, 0, radius, 0, radius, 0);
    
    return new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(thickness, 2),
      bevelEnabled: true,
      bevelThickness: 0.5,
      bevelSize: 1,
      bevelSegments: 6
    });
  }
  
  /**
   * Cria geometria para alivío de esporão de calcâneo
   */
  private static createHeelSpurGeometry(thickness: number, scale: number): THREE.BufferGeometry {
    const outerRadius = 18 * scale;
    const innerRadius = 8 * scale;
    
    // Criar anel com cavidade central para alívio
    return new THREE.RingGeometry(innerRadius, outerRadius, 16);
  }
  
  /**
   * Cria geometria para correção de calcâneo varo/valgo
   */
  private static createHeelWedgeGeometry(thickness: number, scale: number, isVarus: boolean): THREE.BufferGeometry {
    const shape = new THREE.Shape();
    
    // Formato de cunha anatômica para o calcâneo
    const width = 30 * scale;
    const length = 25 * scale;
    
    shape.moveTo(-width/2, -length/2);
    shape.lineTo(width/2, -length/2);
    shape.lineTo(width/2, length/2);
    shape.lineTo(-width/2, length/2);
    shape.closePath();
    
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: thickness,
      bevelEnabled: true,
      bevelThickness: 1,
      bevelSize: 2,
      bevelSegments: 8
    });
    
    // Aplicar inclinação lateral para varo/valgo
    const angle = isVarus ? -0.15 : 0.15;
    const matrix = new THREE.Matrix4().makeRotationX(angle);
    geometry.applyMatrix4(matrix);
    
    return geometry;
  }
  
  /**
   * Cria geometria para gota metatarsal (drop metatarsal)
   */
  private static createMetatarsalDropGeometry(thickness: number, scale: number): THREE.BufferGeometry {
    const shape = new THREE.Shape();
    
    // Formato de gota invertida
    shape.moveTo(0, -15 * scale);
    shape.bezierCurveTo(
      -10 * scale, -10 * scale,
      -12 * scale, 0,
      -8 * scale, 10 * scale
    );
    shape.bezierCurveTo(
      -4 * scale, 15 * scale,
      4 * scale, 15 * scale,
      8 * scale, 10 * scale
    );
    shape.bezierCurveTo(
      12 * scale, 0,
      10 * scale, -10 * scale,
      0, -15 * scale
    );
    
    return new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(thickness, 3),
      bevelEnabled: true,
      bevelThickness: 1,
      bevelSize: 1.5,
      bevelSegments: 8,
      curveSegments: 20
    });
  }
  
  /**
   * Métodos auxiliares para geometrias específicas
   */
  private static createMetatarsalBarGeometry(thickness: number, scale: number): THREE.BufferGeometry {
    return this.createRetrocapitalBarGeometry(thickness, scale);
  }
  
  private static createHeelLiftGeometry(thickness: number, scale: number): THREE.BufferGeometry {
    const shape = new THREE.Shape();
    const width = 30 * scale;
    const length = 25 * scale;
    
    shape.moveTo(-width/2, -length/2);
    shape.lineTo(width/2, -length/2);
    shape.lineTo(width/2, length/2);
    shape.lineTo(-width/2, length/2);
    shape.closePath();
    
    return new THREE.ExtrudeGeometry(shape, {
      depth: thickness,
      bevelEnabled: true,
      bevelThickness: 1,
      bevelSize: 2,
      bevelSegments: 8
    });
  }
  
  private static createHeelRingGeometry(thickness: number, scale: number): THREE.BufferGeometry {
    return new THREE.RingGeometry(8 * scale, 15 * scale, 16);
  }
  
  private static createDancerPadGeometry(thickness: number, scale: number): THREE.BufferGeometry {
    const shape = new THREE.Shape();
    const radius = 12 * scale;
    shape.absarc(0, 0, radius, 0, Math.PI * 2, false);
    
    return new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(thickness, 2),
      bevelEnabled: true,
      bevelThickness: 0.5,
      bevelSize: 1,
      bevelSegments: 8
    });
  }
  
  private static createTotalContactGeometry(thickness: number, scale: number): THREE.BufferGeometry {
    const shape = new THREE.Shape();
    const radiusX = 40 * scale;
    const radiusY = 20 * scale;
    
    for (let i = 0; i <= 32; i++) {
      const angle = (i / 32) * Math.PI * 2;
      const x = Math.cos(angle) * radiusX;
      const y = Math.sin(angle) * radiusY;
      if (i === 0) {
        shape.moveTo(x, y);
      } else {
        shape.lineTo(x, y);
      }
    }
    shape.closePath();
    
    return new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(thickness, 1),
      bevelEnabled: true,
      bevelThickness: 0.5,
      bevelSize: 1,
      bevelSegments: 8
    });
  }
  
  private static createToeSeparatorGeometry(thickness: number, scale: number): THREE.BufferGeometry {
    return new THREE.CylinderGeometry(2 * scale, 2 * scale, thickness, 8);
  }
  
  private static createAchillesReliefGeometry(thickness: number, scale: number): THREE.BufferGeometry {
    return new THREE.RingGeometry(6 * scale, 10 * scale, 16);
  }
  
  private static createProtectiveDomeGeometry(thickness: number, scale: number): THREE.BufferGeometry {
    return new THREE.SphereGeometry(8 * scale, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  }
  
  private static createLateralFillingGeometry(thickness: number, scale: number): THREE.BufferGeometry {
    const shape = new THREE.Shape();
    const width = 15 * scale;
    const length = 30 * scale;
    
    shape.moveTo(0, 0);
    shape.lineTo(width, 0);
    shape.lineTo(width, length);
    shape.lineTo(0, length);
    shape.closePath();
    
    return new THREE.ExtrudeGeometry(shape, {
      depth: thickness,
      bevelEnabled: true,
      bevelThickness: 1,
      bevelSize: 1,
      bevelSegments: 4
    });
  }
  
  private static createForefootRockerGeometry(thickness: number, scale: number): THREE.BufferGeometry {
    return new THREE.CylinderGeometry(20 * scale, 20 * scale, thickness, 16, 1, false, 0, Math.PI);
  }
  
  private static createAnkleSupportGeometry(thickness: number, scale: number): THREE.BufferGeometry {
    const shape = new THREE.Shape();
    const radius = 15 * scale;
    
    shape.moveTo(0, 0);
    shape.lineTo(radius, 0);
    shape.arc(0, 0, radius, 0, Math.PI, false);
    shape.closePath();
    
    return new THREE.ExtrudeGeometry(shape, {
      depth: thickness,
      bevelEnabled: true,
      bevelThickness: 1,
      bevelSize: 1,
      bevelSegments: 6
    });
  }
  
  private static createStabilizerGeometry(thickness: number, scale: number): THREE.BufferGeometry {
    const shape = new THREE.Shape();
    const width = 25 * scale;
    const length = 15 * scale;
    
    shape.moveTo(-width/2, -length/2);
    shape.lineTo(width/2, -length/2);
    shape.lineTo(width/2, length/2);
    shape.lineTo(-width/2, length/2);
    shape.closePath();
    
    return new THREE.ExtrudeGeometry(shape, {
      depth: thickness,
      bevelEnabled: true,
      bevelThickness: 1,
      bevelSize: 1,
      bevelSegments: 6
    });
  }

  /**
   * Cria geometria anatômica genérica para elementos não especificados
   */
  private static createGenericOrthopedicPadGeometry(thickness: number, scale: number, elementType: string): THREE.BufferGeometry {
    const shape = new THREE.Shape();
    
    // Formato oval anatômico genérico baseado no tipo
    const isLongitudinal = elementType.includes('longitudinal') || elementType.includes('arco');
    const isTransversal = elementType.includes('transversal') || elementType.includes('barra');
    
    let radiusX = 15 * scale;
    let radiusY = 10 * scale;
    
    // Ajustar proporções baseado no tipo sugerido
    if (isLongitudinal) {
      radiusX = 25 * scale;
      radiusY = 8 * scale;
    } else if (isTransversal) {
      radiusX = 8 * scale;
      radiusY = 20 * scale;
    }
    
    // Criar forma oval suave
    const segments = 32;
    for (let i = 0; i <= segments; i++) {
      const angle = (i / segments) * Math.PI * 2;
      const x = Math.cos(angle) * radiusX;
      const y = Math.sin(angle) * radiusY;
      
      if (i === 0) {
        shape.moveTo(x, y);
      } else {
        shape.lineTo(x, y);
      }
    }
    shape.closePath();
    
    const extrudeSettings = {
      depth: Math.max(thickness, 2),
      bevelEnabled: true,
      bevelThickness: 1,
      bevelSize: 1.5,
      bevelSegments: 8,
      curveSegments: 16
    };
    
    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }
  
  /**
   * Cria material específico para o tipo de elemento
   */
  static createMaterial(elementType: string, shoreValue?: number): THREE.MeshPhysicalMaterial {
    // Cores baseadas no tipo de elemento e dureza Shore
    let color = '#4CAF50'; // Verde padrão
    
    // Definir cor baseada no valor Shore
    if (shoreValue !== undefined) {
      if (shoreValue < 25) color = '#4CAF50';      // Verde - muito macio
      else if (shoreValue < 35) color = '#8BC34A';  // Verde claro - macio
      else if (shoreValue < 45) color = '#FFC107';  // Amarelo - médio
      else if (shoreValue < 55) color = '#FF9800';  // Laranja - rígido
      else color = '#F44336';                        // Vermelho - muito rígido
    } else {
      // Cores específicas por tipo de elemento
      const type = elementType.toLowerCase().replace(/-/g, '_');
      
      switch (type) {
        case 'fasceite_plantar':
        case 'fascite_plantar':
        case 'suporte_arco_medial':
          color = '#2196F3'; // Azul
          break;
        case 'metatarsalgia':
        case 'almofada_metatarsal':
          color = '#4CAF50'; // Verde
          break;
        case 'neuroma_morton':
          color = '#9C27B0'; // Roxo
          break;
        case 'pe_plano':
          color = '#00BCD4'; // Ciano
          break;
        case 'pe_cavo':
          color = '#FF5722'; // Laranja escuro
          break;
        case 'cunha_medial':
        case 'cunha_lateral':
          color = '#795548'; // Marrom
          break;
        case 'cut_out':
        case 'orificio':
          color = '#F44336'; // Vermelho (área de alerta)
          break;
        case 'halux_valgus':
        case 'joanete':
          color = '#FF9800'; // Laranja
          break;
        case 'dedos_garra':
        case 'dedos_martelo':
          color = '#E91E63'; // Rosa
          break;
        case 'esporao_calcaneo':
        case 'fascite_esporao':
          color = '#607D8B'; // Azul acinzentado
          break;
        case 'calcaneo_varo':
        case 'calcaneo_valgo':
          color = '#8BC34A'; // Verde claro
          break;
        case 'drop_metatarsal':
        case 'gota_metatarsal':
          color = '#00E676'; // Verde vibrante
          break;
      }
    }
    
    return new THREE.MeshPhysicalMaterial({
      color: color,
      roughness: 0.6,
      metalness: 0.1,
      clearcoat: 0.3,
      clearcoatRoughness: 0.4,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide
    });
  }
}