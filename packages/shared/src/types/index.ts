// Common types used across frontend and backend

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
  timestamp?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiError {
  message: string;
  statusCode: number;
  error?: string;
  details?: any;
  timestamp?: string;
}

// User types
export enum UserRole {
  ADMIN = 'admin',
  PROFESSIONAL = 'professional',
  TECHNICIAN = 'technician',
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  permissions: string[];
  isActive: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Design types
export enum DesignType {
  INSOLE = 'insole',
  SHOE_LAST = 'shoeLast',
  MIDSOLE = 'midsole',
}

export enum DesignStatus {
  DRAFT = 'draft',
  APPROVED = 'approved',
  IN_PRODUCTION = 'inProduction',
  COMPLETED = 'completed',
}

export enum ProductionMethod {
  MILLING = 'milling',
  PRINTING_3D = '3dPrint',
}

// 3D Model types
export interface Model3D {
  vertices: Float32Array;
  faces: Uint32Array;
  normals: Float32Array;
  materials: Material3D[];
}

export interface Material3D {
  name: string;
  color: string;
  density?: number;
  hardness?: number;
  properties?: Record<string, any>;
}

// Measurement types
export interface Measurements {
  shoeSize: number;
  footLength: number;
  footWidth: number;
  archHeight: number;
  customMeasurements: Record<string, number>;
}

// Scan types
export enum ScanType {
  FOOT_3D = 'foot3d',
  PRESSURE_MAP = 'pressureMap',
  GAIT_ANALYSIS = 'gaitAnalysis',
}

export enum ScanStatus {
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

// Production types
export enum OrderStatus {
  QUEUED = 'queued',
  PREPARING = 'preparing',
  PRINTING = 'printing',
  MILLING = 'milling',
  FINISHING = 'finishing',
  QUALITY_CHECK = 'quality_check',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

export enum OrderPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

export enum MachineType {
  PRINTER_3D = 'printer3d',
  CNC_MILL = 'cnc_mill',
  LASER_CUTTER = 'laser_cutter',
}

export enum MachineStatus {
  IDLE = 'idle',
  BUSY = 'busy',
  MAINTENANCE = 'maintenance',
  OFFLINE = 'offline',
}