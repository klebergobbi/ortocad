// Application constants

// API Configuration
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    PROFILE: '/auth/profile',
    REFRESH: '/auth/refresh',
  },
  PATIENTS: {
    BASE: '/patients',
    BY_ID: (id: string) => `/patients/${id}`,
  },
  DESIGNS: {
    BASE: '/designs',
    BY_ID: (id: string) => `/designs/${id}`,
    BY_PATIENT: (patientId: string) => `/designs/patient/${patientId}`,
  },
  SCANS: {
    BASE: '/scans',
    BY_ID: (id: string) => `/scans/${id}`,
    BY_PATIENT: (patientId: string) => `/scans/patient/${patientId}`,
    UPLOAD: '/scans/upload',
  },
  PRODUCTION: {
    BASE: '/production',
    ORDERS: '/production/orders',
    MACHINES: '/production/machines',
    BY_ID: (id: string) => `/production/orders/${id}`,
  },
  UPLOADS: {
    BASE: '/uploads',
    MODELS: '/uploads/models',
    SCANS: '/uploads/scans',
    IMAGES: '/uploads/images',
  },
};

// File Configuration
export const FILE_LIMITS = {
  MAX_SIZE: 50 * 1024 * 1024, // 50MB
  ALLOWED_TYPES: {
    MODELS: ['stl', 'obj', 'ply', 'gltf', 'glb'],
    IMAGES: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
    DOCUMENTS: ['pdf', 'doc', 'docx'],
  },
};

// 3D Model Configuration
export const MODEL_LIMITS = {
  MAX_VERTICES: 1000000, // 1M vertices
  MAX_FACES: 2000000, // 2M faces
  MAX_FILE_SIZE: 100 * 1024 * 1024, // 100MB
};

// Measurement Units
export const UNITS = {
  LENGTH: 'mm',
  WEIGHT: 'g',
  DENSITY: 'g/cm³',
  ANGLE: 'degrees',
  TIME: 'minutes',
  CURRENCY: 'BRL',
};

// Default Values
export const DEFAULTS = {
  PATIENT: {
    COUNTRY: 'Brasil',
    SHOE_SIZE: 37,
  },
  DESIGN: {
    VERSION: 1,
    STATUS: 'draft',
  },
  PRODUCTION: {
    PRIORITY: 'medium',
    ESTIMATED_TIME: 60, // minutes
  },
  PAGINATION: {
    PAGE: 1,
    LIMIT: 20,
    MAX_LIMIT: 100,
  },
};

// Application Routes
export const ROUTES = {
  HOME: '/',
  DASHBOARD: '/dashboard',
  PATIENTS: '/patients',
  PATIENT_DETAIL: (id: string) => `/patients/${id}`,
  DESIGNS: {
    INSOLE: '/design/insole',
    SHOE_LAST: '/design/shoe-last',
    MIDSOLE: '/design/midsole',
    EDIT: (type: string, id: string) => `/design/${type}/${id}`,
  },
  PRODUCTION: '/production',
  SCANNING: '/scanning',
  SETTINGS: '/settings',
  LOGIN: '/login',
  REGISTER: '/register',
};

// Material Properties
export const MATERIALS = {
  EVA: {
    name: 'EVA',
    density: 0.12,
    hardness: { min: 20, max: 80 },
    colors: ['#FF9800', '#4CAF50', '#2196F3', '#9C27B0'],
  },
  POLYURETHANE: {
    name: 'Poliuretano',
    density: 0.6,
    hardness: { min: 40, max: 90 },
    colors: ['#607D8B', '#795548', '#FF5722'],
  },
  SILICONE: {
    name: 'Silicone',
    density: 1.2,
    hardness: { min: 10, max: 60 },
    colors: ['#E91E63', '#9C27B0', '#673AB7'],
  },
};

// Machine Specifications
export const MACHINE_SPECS = {
  PRINTER_3D: {
    MIN_LAYER_HEIGHT: 0.01,
    MAX_LAYER_HEIGHT: 0.3,
    TYPICAL_SPEED: 50, // mm/s
    SUPPORTS_REQUIRED: true,
  },
  CNC_MILL: {
    MIN_TOOL_SIZE: 0.5,
    MAX_TOOL_SIZE: 20,
    TYPICAL_SPEED: 1000, // mm/min
    SUPPORTS_REQUIRED: false,
  },
  LASER_CUTTER: {
    MIN_THICKNESS: 0.1,
    MAX_THICKNESS: 25,
    TYPICAL_SPEED: 500, // mm/min
    SUPPORTS_REQUIRED: false,
  },
};

// Validation Rules
export const VALIDATION = {
  PASSWORD: {
    MIN_LENGTH: 6,
    REQUIRE_UPPERCASE: true,
    REQUIRE_LOWERCASE: true,
    REQUIRE_NUMBERS: true,
    REQUIRE_SPECIAL: false,
  },
  PHONE: {
    PATTERN: /^\(\d{2}\)\s\d{4,5}-\d{4}$/,
    FORMAT: '(XX) XXXXX-XXXX',
  },
  EMAIL: {
    PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  },
};

// UI Configuration
export const UI = {
  SIDEBAR_WIDTH: 240,
  HEADER_HEIGHT: 64,
  DRAWER_WIDTH: 320,
  NOTIFICATION_DURATION: 5000,
  ANIMATION_DURATION: 300,
};

// 3D Viewport Configuration
export const VIEWPORT_3D = {
  CAMERA: {
    FOV: 60,
    NEAR: 0.1,
    FAR: 1000,
    POSITION: [5, 5, 5],
  },
  CONTROLS: {
    ENABLE_ZOOM: true,
    ENABLE_PAN: true,
    ENABLE_ROTATE: true,
    MIN_DISTANCE: 0.5,
    MAX_DISTANCE: 50,
  },
  LIGHTING: {
    AMBIENT_INTENSITY: 0.4,
    DIRECTIONAL_INTENSITY: 0.8,
  },
  GRID: {
    SIZE: 20,
    DIVISIONS: 20,
    COLOR: '#888888',
  },
};