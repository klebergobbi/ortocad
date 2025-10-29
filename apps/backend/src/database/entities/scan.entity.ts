import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Patient } from './patient.entity';
import { User } from './user.entity';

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

@Entity('scans')
export class Scan {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'enum',
    enum: ScanType,
  })
  type: ScanType;

  @Column()
  name: string;

  @Column({
    type: 'enum',
    enum: ScanStatus,
    default: ScanStatus.PROCESSING,
  })
  status: ScanStatus;

  @Column()
  filePath: string;

  @Column('jsonb', { nullable: true })
  metadata: {
    originalFilename: string;
    fileSize: number;
    format: string;
    scannerModel: string;
    resolution: number;
    pointCount?: number;
    measurements?: Record<string, number>;
    annotations?: string[];
  };

  @Column('jsonb', { nullable: true })
  processingResult: {
    cleanedMesh?: string;
    landmarks?: Record<string, [number, number, number]>;
    measurements?: Record<string, number>;
    qualityScore?: number;
    errors?: string[];
  };

  @ManyToOne(() => Patient, (patient) => patient.scans)
  @JoinColumn({ name: 'patientId' })
  patient: Patient;

  @Column()
  patientId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'createdBy' })
  creator: User;

  @Column()
  createdBy: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}