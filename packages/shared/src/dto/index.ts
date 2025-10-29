// Data Transfer Objects with validation
import { IsEmail, IsNotEmpty, IsOptional, IsEnum, MinLength, IsBoolean, IsNumber, IsString, IsDateString, ValidateNested, IsArray } from 'class-validator';
import { Type } from 'class-transformer';
import { UserRole, DesignType, DesignStatus, ProductionMethod, ScanType, OrderStatus, OrderPriority, MachineType } from '../types';

// Auth DTOs
export class LoginDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsNotEmpty()
  @MinLength(6)
  password: string;
}

export class RegisterDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsNotEmpty()
  name: string;

  @IsNotEmpty()
  @MinLength(6)
  password: string;

  @IsEnum(UserRole)
  @IsOptional()
  role?: UserRole;

  @IsArray()
  @IsOptional()
  permissions?: string[];
}

// Address DTO
export class AddressDto {
  @IsString()
  @IsNotEmpty()
  street: string;

  @IsString()
  @IsNotEmpty()
  city: string;

  @IsString()
  @IsNotEmpty()
  state: string;

  @IsString()
  @IsNotEmpty()
  zipCode: string;

  @IsString()
  @IsNotEmpty()
  country: string;
}

// Medical Info DTO
export class MedicalInfoDto {
  @IsArray()
  @IsOptional()
  conditions?: string[];

  @IsArray()
  @IsOptional()
  medications?: string[];

  @IsArray()
  @IsOptional()
  allergies?: string[];

  @IsString()
  @IsOptional()
  notes?: string;
}

// Measurements DTO
export class MeasurementsDto {
  @IsNumber()
  shoeSize: number;

  @IsNumber()
  footLength: number;

  @IsNumber()
  footWidth: number;

  @IsNumber()
  archHeight: number;

  @IsOptional()
  customMeasurements?: Record<string, number>;
}

// Patient DTOs
export class CreatePatientDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  phone: string;

  @IsDateString()
  birthDate: string;

  @ValidateNested()
  @Type(() => AddressDto)
  address: AddressDto;

  @ValidateNested()
  @Type(() => MedicalInfoDto)
  @IsOptional()
  medicalInfo?: MedicalInfoDto;

  @ValidateNested()
  @Type(() => MeasurementsDto)
  @IsOptional()
  measurements?: MeasurementsDto;
}

export class UpdatePatientDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsDateString()
  @IsOptional()
  birthDate?: string;

  @ValidateNested()
  @Type(() => AddressDto)
  @IsOptional()
  address?: AddressDto;

  @ValidateNested()
  @Type(() => MedicalInfoDto)
  @IsOptional()
  medicalInfo?: MedicalInfoDto;

  @ValidateNested()
  @Type(() => MeasurementsDto)
  @IsOptional()
  measurements?: MeasurementsDto;
}

// Design DTOs
export class CreateDesignDto {
  @IsEnum(DesignType)
  type: DesignType;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  patientId: string;

  @IsOptional()
  parameters?: Record<string, any>;

  @IsOptional()
  productionSettings?: {
    method: ProductionMethod;
    material: string;
    machineId?: string;
    estimatedTime?: number;
    cost?: number;
  };
}

export class UpdateDesignDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsEnum(DesignStatus)
  @IsOptional()
  status?: DesignStatus;

  @IsOptional()
  parameters?: Record<string, any>;

  @IsOptional()
  modifications?: any[];

  @IsOptional()
  productionSettings?: {
    method: ProductionMethod;
    material: string;
    machineId?: string;
    estimatedTime?: number;
    cost?: number;
  };
}

// Scan DTOs
export class CreateScanDto {
  @IsEnum(ScanType)
  type: ScanType;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  patientId: string;

  @IsOptional()
  metadata?: Record<string, any>;
}

// Production DTOs
export class CreateProductionOrderDto {
  @IsString()
  @IsNotEmpty()
  designId: string;

  @IsString()
  @IsNotEmpty()
  patientId: string;

  @IsEnum(OrderPriority)
  @IsOptional()
  priority?: OrderPriority;

  @IsString()
  @IsNotEmpty()
  method: string;

  @IsString()
  @IsNotEmpty()
  material: string;

  @IsNumber()
  estimatedTime: number;

  @IsNumber()
  cost: number;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsString()
  @IsOptional()
  machineId?: string;
}

export class UpdateProductionOrderDto {
  @IsEnum(OrderStatus)
  @IsOptional()
  status?: OrderStatus;

  @IsEnum(OrderPriority)
  @IsOptional()
  priority?: OrderPriority;

  @IsNumber()
  @IsOptional()
  actualTime?: number;

  @IsOptional()
  qualityCheck?: {
    passed: boolean;
    notes: string;
    photos: string[];
  };

  @IsString()
  @IsOptional()
  notes?: string;

  @IsString()
  @IsOptional()
  machineId?: string;
}

// Machine DTOs
export class CreateMachineDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEnum(MachineType)
  type: MachineType;

  @IsOptional()
  specifications?: {
    buildVolume: { x: number; y: number; z: number };
    materials: string[];
    precision: number;
    maxSpeed?: number;
    heatedBed?: boolean;
    enclosure?: boolean;
  };

  @IsString()
  @IsOptional()
  ipAddress?: string;

  @IsString()
  @IsOptional()
  serialNumber?: string;

  @IsDateString()
  @IsOptional()
  maintenanceSchedule?: string;

  @IsString()
  @IsOptional()
  notes?: string;
}