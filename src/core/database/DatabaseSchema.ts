export interface DatabaseSchema {
  patients: PatientRecord;
  projects: ProjectRecord;
  designs: DesignRecord;
  manufacturing_orders: ManufacturingOrderRecord;
  quality_reports: QualityReportRecord;
  templates: TemplateRecord;
  corrections: CorrectionRecord;
  materials: MaterialRecord;
  users: UserRecord;
  settings: SettingsRecord;
}

export interface BaseRecord {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  version: number;
}

export interface PatientRecord extends BaseRecord {
  personalInfo: {
    name: string;
    dateOfBirth: Date;
    gender: 'male' | 'female' | 'other';
    contactInfo: {
      email?: string;
      phone?: string;
      address?: string;
    };
  };
  medicalInfo: {
    height: number;
    weight: number;
    footSize: {
      left: number;
      right: number;
      unit: 'EU' | 'US' | 'UK' | 'CM';
    };
    conditions: string[];
    allergies: string[];
    medications: string[];
    notes?: string;
  };
  scanData: {
    leftFoot?: {
      fileUrl: string;
      scanDate: Date;
      scanner: string;
      quality: number;
    };
    rightFoot?: {
      fileUrl: string;
      scanDate: Date;
      scanner: string;
      quality: number;
    };
    gaitAnalysis?: {
      fileUrl: string;
      analysisDate: Date;
      parameters: Record<string, number>;
    };
  };
  preferences: {
    language: string;
    units: 'metric' | 'imperial';
    notifications: boolean;
  };
  gdprConsent: {
    dataProcessing: boolean;
    marketing: boolean;
    consentDate: Date;
  };
}

export interface ProjectRecord extends BaseRecord {
  patientId: string;
  name: string;
  description?: string;
  type: 'insole' | 'shoe_last' | 'midsole';
  status: 'draft' | 'in_progress' | 'review' | 'approved' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  dueDate?: Date;
  assignedTo?: string;
  designs: string[]; // Design IDs
  manufacturingOrders: string[]; // Manufacturing Order IDs
  qualityReports: string[]; // Quality Report IDs
  timeline: {
    event: string;
    date: Date;
    user: string;
    notes?: string;
  }[];
  budget: {
    estimated: number;
    actual?: number;
    currency: string;
  };
  tags: string[];
  attachments: {
    name: string;
    fileUrl: string;
    uploadDate: Date;
    type: string;
  }[];
}

export interface DesignRecord extends BaseRecord {
  projectId: string;
  patientId: string;
  name: string;
  version: string;
  status: 'draft' | 'pending_review' | 'approved' | 'rejected';
  type: 'insole' | 'shoe_last' | 'midsole';
  specifications: {
    dimensions: {
      length: number;
      width: number;
      height: number;
      thickness?: number;
    };
    materials: {
      primary: string;
      secondary?: string;
      density: number;
      hardness: number;
    };
    features: string[];
    corrections: {
      id: string;
      parameters: Record<string, number>;
      position: { x: number; y: number; z: number };
    }[];
  };
  geometry: {
    originalScan: string; // File URL
    processedModel: string; // File URL
    finalDesign: string; // File URL
    analysisData: Record<string, any>;
  };
  manufacturing: {
    toolpaths?: string; // File URL
    gCode?: string; // File URL
    estimatedTime: number;
    materialUsage: number;
  };
  validation: {
    biomechanicalAnalysis: Record<string, number>;
    pressureDistribution: number[];
    stabilityIndex: number;
    comfortScore: number;
    qualityChecks: {
      check: string;
      passed: boolean;
      notes?: string;
    }[];
  };
  reviewHistory: {
    reviewer: string;
    date: Date;
    status: string;
    comments: string;
    changes: string[];
  }[];
}

export interface ManufacturingOrderRecord extends BaseRecord {
  designId: string;
  projectId: string;
  patientId: string;
  orderNumber: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'queued' | 'in_progress' | 'completed' | 'failed' | 'cancelled';
  machine: {
    id: string;
    name: string;
    type: 'cnc_mill' | 'cnc_router' | '3d_printer' | 'laser_cutter';
  };
  materials: {
    type: string;
    quantity: number;
    unit: string;
    batchNumber?: string;
    supplier?: string;
  }[];
  production: {
    scheduledStart?: Date;
    actualStart?: Date;
    scheduledEnd?: Date;
    actualEnd?: Date;
    estimatedDuration: number;
    actualDuration?: number;
    operator?: string;
  };
  tooling: {
    tools: {
      type: string;
      diameter: number;
      material: string;
      condition: string;
    }[];
    setup: {
      workholding: string;
      fixtures: string[];
      coordinates: Record<string, number>;
    };
  };
  programs: {
    roughing?: string; // File URL
    finishing?: string; // File URL
    validation?: string; // File URL
  };
  qualityControl: {
    inspections: {
      stage: string;
      inspector: string;
      date: Date;
      measurements: Record<string, number>;
      passed: boolean;
      notes?: string;
    }[];
    finalInspection?: {
      inspector: string;
      date: Date;
      overallGrade: string;
      defects: string[];
      approved: boolean;
    };
  };
  costs: {
    materials: number;
    labor: number;
    machineTime: number;
    overhead: number;
    total: number;
    currency: string;
  };
}

export interface QualityReportRecord extends BaseRecord {
  orderId: string;
  designId: string;
  projectId: string;
  patientId: string;
  reportNumber: string;
  inspector: string;
  inspectionDate: Date;
  type: 'incoming_material' | 'in_process' | 'final_inspection' | 'customer_feedback';
  standards: string[]; // ISO standards, medical device regulations
  measurements: {
    dimensional: {
      parameter: string;
      target: number;
      actual: number;
      tolerance: number;
      unit: string;
      passed: boolean;
    }[];
    surface: {
      roughness: number;
      finish: string;
      defects: string[];
    };
    material: {
      hardness: number;
      density: number;
      composition: Record<string, number>;
    };
    functional: {
      pressureDistribution: number[];
      comfortRating: number;
      durabilityScore: number;
      biomechanicalMetrics: Record<string, number>;
    };
  };
  defects: {
    type: string;
    severity: 'minor' | 'major' | 'critical';
    location: string;
    description: string;
    correctionRequired: boolean;
  }[];
  overallGrade: 'A' | 'B' | 'C' | 'D' | 'F';
  approved: boolean;
  certifications: {
    standard: string;
    certificateNumber: string;
    expiryDate?: Date;
  }[];
  recommendations: string[];
  attachments: {
    name: string;
    type: 'photo' | 'measurement_data' | 'test_report' | 'certificate';
    fileUrl: string;
  }[];
}

export interface TemplateRecord extends BaseRecord {
  name: string;
  category: 'shoe_last' | 'insole_base' | 'correction';
  subcategory?: string;
  description: string;
  version: string;
  author: string;
  isPublic: boolean;
  parameters: {
    name: string;
    type: 'number' | 'string' | 'boolean' | 'select';
    defaultValue: any;
    min?: number;
    max?: number;
    options?: string[];
    description: string;
  }[];
  geometry: {
    baseShape: string; // File URL
    controlPoints: { x: number; y: number; z: number }[];
    constraints: Record<string, any>;
  };
  materials: {
    recommended: string[];
    compatible: string[];
    notRecommended: string[];
  };
  applications: string[];
  clinicalEvidence?: {
    studies: string[];
    effectiveness: number;
    patientSatisfaction: number;
  };
  usage: {
    timesUsed: number;
    successRate: number;
    averageRating: number;
    lastUsed: Date;
  };
  tags: string[];
}

export interface CorrectionRecord extends BaseRecord {
  name: string;
  type: 'arch_support' | 'heel_correction' | 'forefoot_correction' | 'lateral_support' | 'motion_control';
  severity: 'mild' | 'moderate' | 'severe';
  description: string;
  indications: string[];
  contraindications: string[];
  geometry: {
    baseShape: string; // File URL
    parameters: Record<string, number>;
    placement: {
      anatomicalLocation: string;
      coordinates: { x: number; y: number; z: number };
      orientation: { x: number; y: number; z: number };
    };
  };
  biomechanics: {
    forceRedistribution: Record<string, number>;
    pressureReduction: number;
    motionControl: Record<string, number>;
    stabilityImprovement: number;
  };
  materials: {
    recommended: string[];
    hardness: number;
    density: number;
    elasticity: number;
  };
  clinicalData: {
    efficacy: number;
    patientComfort: number;
    durability: number;
    adaptationTime: number;
  };
  variations: {
    name: string;
    parameters: Record<string, number>;
    applications: string[];
  }[];
}

export interface MaterialRecord extends BaseRecord {
  name: string;
  manufacturer: string;
  type: 'foam' | 'plastic' | 'composite' | 'fabric' | 'metal' | 'ceramic';
  category: 'structural' | 'cushioning' | 'covering' | 'reinforcement';
  properties: {
    physical: {
      density: number;
      hardness: number;
      tensileStrength: number;
      compressiveStrength: number;
      flexuralStrength: number;
      elongationAtBreak: number;
    };
    thermal: {
      meltingPoint?: number;
      glassTransition?: number;
      thermalConductivity: number;
      thermalExpansion: number;
    };
    chemical: {
      composition: Record<string, number>;
      stability: string;
      biocompatibility: boolean;
      allergens: string[];
    };
    mechanical: {
      youngsModulus: number;
      poissonsRatio: number;
      fatigueLife: number;
      wearResistance: number;
    };
  };
  processing: {
    machining: {
      cuttingSpeed: number;
      feedRate: number;
      toolRecommendations: string[];
      coolantRequired: boolean;
    };
    molding?: {
      temperature: number;
      pressure: number;
      cycleTime: number;
    };
    printing?: {
      extrusionTemp: number;
      bedTemp: number;
      speed: number;
      layerHeight: number;
    };
  };
  applications: string[];
  certifications: {
    medical: string[];
    safety: string[];
    environmental: string[];
  };
  cost: {
    pricePerUnit: number;
    currency: string;
    minimumOrder: number;
    leadTime: number;
  };
  supplier: {
    name: string;
    contact: string;
    location: string;
    reliability: number;
  };
}

export interface UserRecord extends BaseRecord {
  username: string;
  email: string;
  passwordHash: string;
  profile: {
    firstName: string;
    lastName: string;
    title?: string;
    department?: string;
    phone?: string;
    avatar?: string;
  };
  role: 'admin' | 'designer' | 'technician' | 'quality_inspector' | 'viewer';
  permissions: {
    patients: ('read' | 'write' | 'delete')[];
    projects: ('read' | 'write' | 'delete')[];
    designs: ('read' | 'write' | 'delete' | 'approve')[];
    manufacturing: ('read' | 'write' | 'delete')[];
    quality: ('read' | 'write' | 'delete')[];
    administration: ('users' | 'settings' | 'backup')[];
  };
  preferences: {
    language: string;
    timezone: string;
    theme: 'light' | 'dark' | 'auto';
    notifications: {
      email: boolean;
      sms: boolean;
      inApp: boolean;
    };
    units: 'metric' | 'imperial';
    defaultView: string;
  };
  security: {
    lastLogin?: Date;
    failedAttempts: number;
    lockedUntil?: Date;
    passwordLastChanged: Date;
    twoFactorEnabled: boolean;
    apiTokens: {
      name: string;
      token: string;
      createdAt: Date;
      lastUsed?: Date;
      permissions: string[];
    }[];
  };
  activity: {
    projectsCreated: number;
    designsCompleted: number;
    lastActivity: Date;
    timeSpent: number;
  };
}

export interface SettingsRecord extends BaseRecord {
  category: 'system' | 'manufacturing' | 'quality' | 'user_interface' | 'integration';
  key: string;
  value: any;
  dataType: 'string' | 'number' | 'boolean' | 'object' | 'array';
  description: string;
  isPublic: boolean;
  validationRules?: {
    min?: number;
    max?: number;
    pattern?: string;
    options?: any[];
  };
  environment: 'development' | 'staging' | 'production' | 'all';
}