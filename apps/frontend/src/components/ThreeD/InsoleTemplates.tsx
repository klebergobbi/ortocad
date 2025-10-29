export interface InsoleTemplate {
  id: string;
  name: string;
  description: string;
  indication: string[];
  elements: {
    type: string;
    position: { x: number; y: number };
    thickness: number;
    shoreValue: number;
    rotation: number;
    scale: number;
  }[];
}

export const insoleTemplates: InsoleTemplate[] = [
  // TEMPLATE 1: FASCEÍTE PLANTAR
  {
    id: 'fascite-plantar',
    name: 'Fasceíte Plantar',
    description: 'Palmilha para tratamento de fasceíte plantar com suporte de arco e descarga calcânea',
    indication: ['Fasceíte Plantar', 'Esporão Calcâneo', 'Dor no Arco'],
    elements: [
      {
        type: 'heel-cup',
        position: { x: 0, y: -15 },
        thickness: 4,
        shoreValue: 35,
        rotation: 0,
        scale: 1.2
      },
      {
        type: 'arch-support',
        position: { x: -8, y: 20 },
        thickness: 6,
        shoreValue: 40,
        rotation: 0,
        scale: 1.0
      },
      {
        type: 'heel-lift',
        position: { x: 0, y: -20 },
        thickness: 3,
        shoreValue: 50,
        rotation: 0,
        scale: 0.8
      }
    ]
  },

  // TEMPLATE 2: PÉ PLANO
  {
    id: 'pe-plano',
    name: 'Pé Plano',
    description: 'Correção para pé plano com suporte de arco longitudinal e cunha medial',
    indication: ['Pé Plano', 'Sobrepronação', 'Valgismo'],
    elements: [
      {
        type: 'arch-support',
        position: { x: -12, y: 25 },
        thickness: 8,
        shoreValue: 45,
        rotation: 0,
        scale: 1.3
      },
      {
        type: 'medial-wedge',
        position: { x: -8, y: 0 },
        thickness: 4,
        shoreValue: 50,
        rotation: 0,
        scale: 1.1
      },
      {
        type: 'heel-cup',
        position: { x: 0, y: -15 },
        thickness: 3,
        shoreValue: 40,
        rotation: 0,
        scale: 1.0
      }
    ]
  },

  // TEMPLATE 3: PÉ CAVO
  {
    id: 'pe-cavo',
    name: 'Pé Cavo',
    description: 'Correção para pé cavo com redistribuição de carga metatarsal',
    indication: ['Pé Cavo', 'Metatarsalgia', 'Sobrecarga Anterior'],
    elements: [
      {
        type: 'metatarsal-pad',
        position: { x: 0, y: 35 },
        thickness: 4,
        shoreValue: 25,
        rotation: 0,
        scale: 1.2
      },
      {
        type: 'heel-cup',
        position: { x: 0, y: -15 },
        thickness: 5,
        shoreValue: 40,
        rotation: 0,
        scale: 1.0
      },
      {
        type: 'lateral-filling',
        position: { x: 12, y: 20 },
        thickness: 2,
        shoreValue: 30,
        rotation: 0,
        scale: 0.8
      }
    ]
  },

  // TEMPLATE 4: METATARSALGIA
  {
    id: 'metatarsalgia',
    name: 'Metatarsalgia',
    description: 'Descarga metatarsal para alívio da dor anterior do pé',
    indication: ['Metatarsalgia', 'Neuroma de Morton', 'Calosidades'],
    elements: [
      {
        type: 'metatarsal-pad',
        position: { x: -2, y: 32 },
        thickness: 3,
        shoreValue: 20,
        rotation: 0,
        scale: 1.0
      },
      {
        type: 'metatarsal-pad',
        position: { x: 5, y: 30 },
        thickness: 2,
        shoreValue: 20,
        rotation: 0,
        scale: 0.8
      },
      {
        type: 'dancer-pad',
        position: { x: -3, y: 42 },
        thickness: 1,
        shoreValue: 15,
        rotation: 0,
        scale: 0.9
      }
    ]
  },

  // TEMPLATE 5: HÁLUX VALGO
  {
    id: 'halux-valgo',
    name: 'Hálux Valgo',
    description: 'Correção e proteção para hálux valgo com redistribuição de carga',
    indication: ['Hálux Valgo', 'Joanete', 'Desvio do Hálux'],
    elements: [
      {
        type: 'dancer-pad',
        position: { x: -3, y: 45 },
        thickness: 2,
        shoreValue: 15,
        rotation: 0,
        scale: 1.0
      },
      {
        type: 'medial-arch-support',
        position: { x: -10, y: 25 },
        thickness: 3,
        shoreValue: 35,
        rotation: 0,
        scale: 0.8
      },
      {
        type: 'toe-separator',
        position: { x: 2, y: 48 },
        thickness: 1,
        shoreValue: 10,
        rotation: 0,
        scale: 0.6
      }
    ]
  },

  // TEMPLATE 6: PÉ DIABÉTICO
  {
    id: 'diabetes',
    name: 'Pé Diabético',
    description: 'Palmilha de descarga total para prevenção de úlceras diabéticas',
    indication: ['Diabetes', 'Neuropatia', 'Prevenção de Úlceras'],
    elements: [
      {
        type: 'heel-cup',
        position: { x: 0, y: -15 },
        thickness: 6,
        shoreValue: 20,
        rotation: 0,
        scale: 1.1
      },
      {
        type: 'arch-support',
        position: { x: -8, y: 20 },
        thickness: 5,
        shoreValue: 25,
        rotation: 0,
        scale: 1.0
      },
      {
        type: 'metatarsal-pad',
        position: { x: 0, y: 35 },
        thickness: 4,
        shoreValue: 15,
        rotation: 0,
        scale: 1.3
      },
      {
        type: 'total-contact',
        position: { x: 0, y: 0 },
        thickness: 2,
        shoreValue: 12,
        rotation: 0,
        scale: 1.5
      }
    ]
  },

  // TEMPLATE 7: NEUROMA DE MORTON
  {
    id: 'neuroma-morton',
    name: 'Neuroma de Morton',
    description: 'Descarga específica para neuroma entre 3º e 4º metatarsos',
    indication: ['Neuroma de Morton', 'Dor Interdigital', 'Queimação Anterior'],
    elements: [
      {
        type: 'morton-pad',
        position: { x: 3, y: 35 },
        thickness: 3,
        shoreValue: 20,
        rotation: 0,
        scale: 0.8
      },
      {
        type: 'metatarsal-bar',
        position: { x: 0, y: 30 },
        thickness: 2,
        shoreValue: 25,
        rotation: 0,
        scale: 1.1
      },
      {
        type: 'arch-support',
        position: { x: -8, y: 20 },
        thickness: 4,
        shoreValue: 35,
        rotation: 0,
        scale: 0.9
      }
    ]
  },

  // TEMPLATE 8: ESPORÃO CALCÂNEO
  {
    id: 'esporao-calcaneo',
    name: 'Esporão Calcâneo',
    description: 'Descarga calcânea específica para esporão com anel de descarga',
    indication: ['Esporão Calcâneo', 'Dor Calcânea', 'Inflamação Plantar'],
    elements: [
      {
        type: 'heel-ring',
        position: { x: 0, y: -18 },
        thickness: 5,
        shoreValue: 30,
        rotation: 0,
        scale: 1.0
      },
      {
        type: 'heel-cup',
        position: { x: 0, y: -15 },
        thickness: 3,
        shoreValue: 40,
        rotation: 0,
        scale: 1.1
      },
      {
        type: 'arch-support',
        position: { x: -8, y: 20 },
        thickness: 5,
        shoreValue: 45,
        rotation: 0,
        scale: 1.0
      }
    ]
  },

  // TEMPLATE 9: PÉ REUMATÓIDE
  {
    id: 'pe-reumatoide',
    name: 'Artrite Reumatóide',
    description: 'Palmilha para artrite reumatóide com descarga total e amortecimento',
    indication: ['Artrite Reumatóide', 'Deformidades', 'Dor Articular'],
    elements: [
      {
        type: 'total-contact',
        position: { x: 0, y: 0 },
        thickness: 4,
        shoreValue: 15,
        rotation: 0,
        scale: 1.4
      },
      {
        type: 'metatarsal-pad',
        position: { x: 0, y: 35 },
        thickness: 5,
        shoreValue: 12,
        rotation: 0,
        scale: 1.3
      },
      {
        type: 'heel-cup',
        position: { x: 0, y: -15 },
        thickness: 6,
        shoreValue: 18,
        rotation: 0,
        scale: 1.2
      }
    ]
  },

  // TEMPLATE 10: SESAMOIDITE
  {
    id: 'sesamoidite',
    name: 'Sesamoidite',
    description: 'Descarga específica dos ossos sesamóides do hálux',
    indication: ['Sesamoidite', 'Dor Sesamóide', 'Inflamação Hálux'],
    elements: [
      {
        type: 'dancer-pad',
        position: { x: -4, y: 45 },
        thickness: 3,
        shoreValue: 18,
        rotation: 0,
        scale: 1.1
      },
      {
        type: 'sesamoid-relief',
        position: { x: -2, y: 47 },
        thickness: 0,
        shoreValue: 0,
        rotation: 0,
        scale: 0.5
      },
      {
        type: 'arch-support',
        position: { x: -8, y: 20 },
        thickness: 3,
        shoreValue: 35,
        rotation: 0,
        scale: 0.8
      }
    ]
  },

  // TEMPLATE 11: TENDINITE AQUILES
  {
    id: 'tendinite-aquiles',
    name: 'Tendinite do Aquiles',
    description: 'Elevação calcânea para redução da tensão do tendão de Aquiles',
    indication: ['Tendinite Aquiles', 'Encurtamento', 'Dor Posterior'],
    elements: [
      {
        type: 'heel-lift',
        position: { x: 0, y: -20 },
        thickness: 6,
        shoreValue: 50,
        rotation: 0,
        scale: 1.0
      },
      {
        type: 'heel-cup',
        position: { x: 0, y: -15 },
        thickness: 3,
        shoreValue: 35,
        rotation: 0,
        scale: 1.1
      },
      {
        type: 'achilles-relief',
        position: { x: 0, y: -25 },
        thickness: 2,
        shoreValue: 25,
        rotation: 0,
        scale: 0.7
      }
    ]
  },

  // TEMPLATE 12: GOTA
  {
    id: 'gota',
    name: 'Gota Úrica',
    description: 'Descarga e proteção para crises de gota, especialmente no hálux',
    indication: ['Gota', 'Crise Úrica', 'Artropatia'],
    elements: [
      {
        type: 'dancer-pad',
        position: { x: -3, y: 45 },
        thickness: 4,
        shoreValue: 12,
        rotation: 0,
        scale: 1.2
      },
      {
        type: 'total-contact',
        position: { x: 0, y: 0 },
        thickness: 3,
        shoreValue: 15,
        rotation: 0,
        scale: 1.3
      },
      {
        type: 'protective-dome',
        position: { x: -2, y: 48 },
        thickness: 2,
        shoreValue: 8,
        rotation: 0,
        scale: 0.8
      }
    ]
  },

  // TEMPLATE 13: PÉ EQUINO
  {
    id: 'pe-equino',
    name: 'Pé Equino',
    description: 'Compensação para limitação da dorsiflexão com elevação calcânea',
    indication: ['Pé Equino', 'Limitação Dorsiflexão', 'Contratura'],
    elements: [
      {
        type: 'heel-lift',
        position: { x: 0, y: -20 },
        thickness: 8,
        shoreValue: 55,
        rotation: 0,
        scale: 1.1
      },
      {
        type: 'forefoot-rocker',
        position: { x: 0, y: 35 },
        thickness: 3,
        shoreValue: 40,
        rotation: 0,
        scale: 1.2
      },
      {
        type: 'ankle-support',
        position: { x: 0, y: -10 },
        thickness: 4,
        shoreValue: 45,
        rotation: 0,
        scale: 1.0
      }
    ]
  },

  // TEMPLATE 14: ESPORTIVO CORRIDA
  {
    id: 'esportivo-corrida',
    name: 'Esportivo - Corrida',
    description: 'Palmilha esportiva para corredores com amortecimento e estabilidade',
    indication: ['Corrida', 'Running', 'Impacto', 'Performance'],
    elements: [
      {
        type: 'heel-cup',
        position: { x: 0, y: -15 },
        thickness: 4,
        shoreValue: 35,
        rotation: 0,
        scale: 1.1
      },
      {
        type: 'arch-support',
        position: { x: -8, y: 20 },
        thickness: 5,
        shoreValue: 40,
        rotation: 0,
        scale: 1.0
      },
      {
        type: 'metatarsal-pad',
        position: { x: 0, y: 35 },
        thickness: 2,
        shoreValue: 30,
        rotation: 0,
        scale: 1.0
      },
      {
        type: 'shock-absorber',
        position: { x: 0, y: -18 },
        thickness: 3,
        shoreValue: 25,
        rotation: 0,
        scale: 1.2
      }
    ]
  },

  // TEMPLATE 15: IDADE AVANÇADA
  {
    id: 'geriatrico',
    name: 'Geriátrico',
    description: 'Palmilha para idosos com descarga total e estabilidade aumentada',
    indication: ['Idade Avançada', 'Instabilidade', 'Atrofia Plantar'],
    elements: [
      {
        type: 'total-contact',
        position: { x: 0, y: 0 },
        thickness: 5,
        shoreValue: 18,
        rotation: 0,
        scale: 1.4
      },
      {
        type: 'heel-cup',
        position: { x: 0, y: -15 },
        thickness: 6,
        shoreValue: 25,
        rotation: 0,
        scale: 1.2
      },
      {
        type: 'arch-support',
        position: { x: -8, y: 20 },
        thickness: 4,
        shoreValue: 30,
        rotation: 0,
        scale: 1.1
      },
      {
        type: 'stabilizer',
        position: { x: 0, y: 0 },
        thickness: 2,
        shoreValue: 40,
        rotation: 0,
        scale: 1.3
      }
    ]
  }
];

export function getTemplateByPathology(pathology: string): InsoleTemplate | undefined {
  return insoleTemplates.find(template => 
    template.indication.some(indication => 
      indication.toLowerCase().includes(pathology.toLowerCase())
    )
  );
}

export function applyTemplate(template: InsoleTemplate): any[] {
  return template.elements.map((element, index) => ({
    id: `template_${template.id}_${index}`,
    elementId: element.type,
    name: getElementName(element.type),
    thickness: element.thickness,
    shoreValue: element.shoreValue,
    position: element.position,
    rotation: element.rotation,
    scale: element.scale,
  }));
}

function getElementName(type: string): string {
  const names: Record<string, string> = {
    // Elementos básicos
    'heel-cup': 'Concha Calcânea',
    'arch-support': 'Suporte de Arco Longitudinal',
    'metatarsal-pad': 'Almofada Metatarsal',
    'lateral-wedge': 'Cunha Lateral',
    'medial-wedge': 'Cunha Medial',
    'dancer-pad': 'Almofada Sesamoide',
    'heel-lift': 'Elevação Calcânea',
    
    // Elementos específicos por patologia
    'morton-pad': 'Almofada para Morton',
    'metatarsal-bar': 'Barra Metatarsal',
    'heel-ring': 'Anel Calcâneo',
    'total-contact': 'Contato Total',
    'medial-arch-support': 'Suporte Arco Medial',
    'toe-separator': 'Separador de Dedos',
    'sesamoid-relief': 'Alívio Sesamóide',
    'achilles-relief': 'Alívio Aquiles',
    'protective-dome': 'Domo Protetor',
    'lateral-filling': 'Preenchimento Lateral',
    'forefoot-rocker': 'Balancim Anterior',
    'ankle-support': 'Suporte de Tornozelo',
    'shock-absorber': 'Absorvedor de Impacto',
    'stabilizer': 'Estabilizador',
  };
  return names[type] || type;
}