// Common types for the frontend application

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
}

// Re-export types from store
export type { User } from '../store/authSlice';
export type { Patient } from '../store/patientsSlice';
export type { Design } from '../store/designSlice';
export type { ProductionOrder, Machine } from '../store/productionSlice';