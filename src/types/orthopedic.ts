// Core types for the orthopedic system
import { Vector3, Euler, BufferGeometry } from 'three';

// Base interfaces for 3D models and foot analysis
export interface FootModel3D {
  id: string;
  vertices: Float32Array;
  faces: Uint32Array;
  normals: Float32Array;
  boundingBox: BoundingBox;
  landmarks: FootLandmarks;
  metadata: ModelMetadata;
}

export interface BoundingBox {
  min: Vector3;
  max: Vector3;
  center: Vector3;
  dimensions: Vector3;
}

export interface FootLandmarks {
  heelPoint: Vector3;
  toePoint: Vector3;
  archPeak: Vector3;
  metatarsalHeads: Vector3[];
  medialLongitudinalArch: Vector3[];
  lateralLongitudinalArch: Vector3[];
}

export interface ModelMetadata {
  fileName: string;
  fileSize: number;
  importDate: Date;
  scanDevice?: string;
  patientId?: string;
  footSide: 'left' | 'right';
  quality: 'low' | 'medium' | 'high';
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

export interface ValidationError {
  code: string;
  message: string;
  severity: 'low' | 'medium' | 'high';
  location?: Vector3;
}

export interface ValidationWarning {
  code: string;
  message: string;
  suggestion?: string;
}

// Shoe template system
export enum ShoeType {
  SNEAKER = 'sneaker',
  DRESS_SHOE = 'dress_shoe',
  SANDAL = 'sandal',
  SOCCER_CLEAT = 'soccer_cleat',
  BALLET_FLAT = 'ballet_flat',
  THERAPEUTIC_SLIPPER = 'therapeutic_slipper',
  CUSTOM = 'custom'
}

export interface ShoeTemplate {
  id: string;
  type: ShoeType;
  gender: 'male' | 'female' | 'child' | 'unisex';
  sizes: SizeRange;
  geometry: InsoleGeometry;
  characteristics: ShoeCharacteristics;
  thumbnail?: string;
  description?: string;
}

export interface SizeRange {
  min: number;
  max: number;
  system: 'BR' | 'US' | 'EU' | 'UK';
  available: number[];
}

export interface InsoleGeometry {
  baseShape: BufferGeometry;
  thicknessMap: Float32Array;
  flexibilityZones: FlexZone[];
  materialProperties: MaterialProps;
}

export interface FlexZone {
  id: string;
  area: Vector3[];
  flexibility: number; // 0-1 scale
  purpose: 'arch_support' | 'heel_cushion' | 'toe_spring' | 'metatarsal_pad';
}

export interface MaterialProps {
  density: number;
  hardness: number;
  elasticity: number;
  durability: number;
  breathability: number;
  antibacterial: boolean;
}

export interface ShoeCharacteristics {
  baseThickness: number;
  archSupport: 'none' | 'low' | 'medium' | 'high' | 'maximum';
  heelCup: 'shallow' | 'medium' | 'deep' | 'extra_deep';
  toeBox: 'pointed' | 'rounded' | 'square' | 'wide';
  materials: MaterialType[];
  customizable: boolean;
  therapeutic: boolean;
  diabeticFriendly: boolean;
}

export enum MaterialType {
  EVA = 'EVA',
  TPU = 'TPU',
  CORK = 'Cork',
  LATEX = 'Latex',
  MEMORY_FOAM = 'Memory_Foam',
  CARBON_FIBER = 'Carbon_Fiber',
  SILICONE = 'Silicone',
  POLYURETHANE = 'Polyurethane'
}

// Correction system
export interface CorrectionTemplate {
  id: string;
  name: string;
  description: string;
  category: CorrectionCategory;
  geometry: BufferGeometry;
  defaultParameters: CorrectionParameters;
  constraints: GeometryConstraints;
  clinicalIndications: string[];
  thumbnail?: string;
  instructions?: string;
}

export enum CorrectionCategory {
  ARCH_SUPPORT = 'arch_support',
  HEEL_CORRECTION = 'heel_correction',
  FOREFOOT_CORRECTION = 'forefoot_correction',
  PROPRIOCEPTIVE = 'proprioceptive',
  PRESSURE_RELIEF = 'pressure_relief',
  ALIGNMENT = 'alignment'
}

export interface CorrectionParameters {
  position: Vector3;
  rotation: Euler;
  scale: Vector3;
  thickness: number;
  stiffness: number; // 0-1 scale
  density: number; // 0-1 scale
  blendRadius: number;
  material: MaterialType;
}

export interface GeometryConstraints {
  minThickness: number;
  maxThickness: number;
  maxHeight: number;
  allowedPositions: 'heel' | 'arch' | 'forefoot' | 'anywhere'[];
  requiredClearance: number;
}

// Analysis and measurements
export interface GeometryAnalysis {
  volume: number;
  surfaceArea: number;
  archIndex: number;
  pressureDistribution: PressureMap;
  symmetryScore: number;
  qualityScore: number;
  recommendations: AnalysisRecommendation[];
}

export interface PressureMap {
  resolution: { width: number; height: number };
  data: Float32Array; // Pressure values normalized 0-1
  maxPressure: number;
  averagePressure: number;
  hotspots: PressureHotspot[];
}

export interface PressureHotspot {
  position: Vector3;
  intensity: number;
  area: number;
  risk: 'low' | 'medium' | 'high';
}

export interface AnalysisRecommendation {
  type: 'correction' | 'material' | 'sizing' | 'design';
  priority: 'low' | 'medium' | 'high';
  description: string;
  correctionId?: string;
  parameters?: Partial<CorrectionParameters>;
}

// Patient and clinical data
export interface PatientData {
  id: string;
  name: string;
  birthDate: Date;
  gender: 'male' | 'female';
  weight: number;
  height: number;
  activityLevel: 'sedentary' | 'moderate' | 'active' | 'very_active';
  medicalHistory: MedicalCondition[];
  footConditions: FootCondition[];
  allergies?: string[];
  notes?: string;
}

export interface MedicalCondition {
  condition: string;
  severity: 'mild' | 'moderate' | 'severe';
  dateOnset: Date;
  treatment?: string;
  affecting: 'left' | 'right' | 'both';
}

export interface FootCondition {
  condition: FootConditionType;
  severity: 'mild' | 'moderate' | 'severe';
  side: 'left' | 'right' | 'both';
  symptoms: string[];
  treatmentHistory?: string[];
}

export enum FootConditionType {
  FLAT_FEET = 'flat_feet',
  HIGH_ARCH = 'high_arch',
  PLANTAR_FASCIITIS = 'plantar_fasciitis',
  HEEL_SPUR = 'heel_spur',
  METATARSALGIA = 'metatarsalgia',
  MORTON_NEUROMA = 'morton_neuroma',
  HALLUX_VALGUS = 'hallux_valgus',
  HAMMER_TOE = 'hammer_toe',
  DIABETIC_FOOT = 'diabetic_foot',
  ARTHRITIS = 'arthritis'
}

// CAM and manufacturing
export interface MachiningStrategy {
  name: string;
  material: MaterialType;
  stepover: number; // mm
  stepdown: number; // mm
  feedRate: number; // mm/min
  spindleSpeed: number; // RPM
  toolDiameter: number; // mm
  direction: 'climb' | 'conventional';
  passes: number;
  roughingStrategy?: RoughingStrategy;
  finishingStrategy?: FinishingStrategy;
}

export interface RoughingStrategy {
  type: 'parallel' | 'contour' | 'spiral';
  stepover: number;
  stepdown: number;
  stock: number; // material left for finishing
}

export interface FinishingStrategy {
  type: 'parallel' | 'contour' | 'radial' | '3d_offset';
  stepover: number;
  stepdown: number;
  tolerance: number;
}

export interface Toolpath {
  id: string;
  type: 'rapid' | 'linear' | 'arc';
  points: Vector3[];
  feedRate: number;
  spindleSpeed: number;
  coolant: boolean;
}

export interface GCodeConfig {
  machineType: 'mill' | 'router' | 'laser';
  workArea: { x: number; y: number; z: number };
  units: 'mm' | 'inch';
  safeHeight: number;
  homePosition: Vector3;
  postProcessor: string;
}

// Project and workflow
export interface Project {
  id: string;
  name: string;
  patient: PatientData;
  createdDate: Date;
  lastModified: Date;
  status: ProjectStatus;
  leftFoot?: FootProject;
  rightFoot?: FootProject;
  notes?: string;
  version: string;
}

export interface FootProject {
  originalScan: FootModel3D;
  currentDesign: InsoleDesign;
  corrections: AppliedCorrection[];
  analysis: GeometryAnalysis;
  manufacturingData?: ManufacturingData;
  history: DesignHistory[];
}

export interface InsoleDesign {
  id: string;
  name: string;
  geometry: BufferGeometry;
  layers: InsoleLayer[];
  template: ShoeTemplate;
  material: MaterialType;
  thickness: number;
  volume: number;
  weight: number;
}

export interface InsoleLayer {
  id: string;
  name: string;
  geometry: BufferGeometry;
  material: MaterialProps;
  visible: boolean;
  locked: boolean;
  opacity: number;
  blendMode: BlendMode;
}

export enum BlendMode {
  ADD = 'add',
  SUBTRACT = 'subtract',
  INTERSECT = 'intersect',
  REPLACE = 'replace',
  MULTIPLY = 'multiply'
}

export interface AppliedCorrection {
  id: string;
  template: CorrectionTemplate;
  parameters: CorrectionParameters;
  appliedDate: Date;
  effectiveness?: number; // 0-1 scale, from patient feedback
}

export interface ManufacturingData {
  gCode: string;
  toolpaths: Toolpath[];
  strategy: MachiningStrategy;
  estimatedTime: number; // minutes
  estimatedCost: number;
  materialUsage: number; // cm³
}

export interface DesignHistory {
  id: string;
  timestamp: Date;
  action: string;
  description: string;
  snapshot?: string; // Base64 encoded geometry or preview image
}

export enum ProjectStatus {
  DRAFT = 'draft',
  IN_DESIGN = 'in_design',
  REVIEW = 'review',
  APPROVED = 'approved',
  MANUFACTURING = 'manufacturing',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

// Quality control and validation
export interface QualityCheck {
  checkId: string;
  type: QualityCheckType;
  status: 'pass' | 'fail' | 'warning';
  message: string;
  value?: number;
  threshold?: number;
  recommendation?: string;
}

export enum QualityCheckType {
  THICKNESS_VALIDATION = 'thickness_validation',
  GEOMETRY_MANIFOLD = 'geometry_manifold',
  SURFACE_QUALITY = 'surface_quality',
  BIOMECHANICAL_VALIDATION = 'biomechanical_validation',
  MANUFACTURING_FEASIBILITY = 'manufacturing_feasibility',
  MATERIAL_COMPATIBILITY = 'material_compatibility',
  SIZE_VALIDATION = 'size_validation'
}

// AI and advanced features
export interface AIAnalysis {
  patternRecognition: PatternAnalysis;
  correctionSuggestions: CorrectionSuggestion[];
  outcomePredicton: OutcomePrediction;
  riskAssessment: RiskAssessment;
}

export interface PatternAnalysis {
  footType: 'normal' | 'flat' | 'high_arch' | 'complex';
  confidence: number;
  similarCases: string[]; // Patient IDs with similar patterns
  commonCorrections: string[]; // Correction IDs often used for this pattern
}

export interface CorrectionSuggestion {
  correctionId: string;
  confidence: number;
  reasoning: string;
  expectedBenefit: string;
  suggestedParameters: Partial<CorrectionParameters>;
}

export interface OutcomePrediction {
  successProbability: number;
  comfortScore: number;
  durabilityMonths: number;
  riskFactors: string[];
  recommendations: string[];
}

export interface RiskAssessment {
  overallRisk: 'low' | 'medium' | 'high';
  riskFactors: RiskFactor[];
  mitigationStrategies: string[];
}

export interface RiskFactor {
  factor: string;
  impact: 'low' | 'medium' | 'high';
  likelihood: number; // 0-1
  description: string;
}