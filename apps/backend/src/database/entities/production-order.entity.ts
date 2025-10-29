import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Design } from './design.entity';
import { Patient } from './patient.entity';
import { Machine } from './machine.entity';
import { User } from './user.entity';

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

@Entity('production_orders')
export class ProductionOrder {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'enum',
    enum: OrderStatus,
    default: OrderStatus.QUEUED,
  })
  status: OrderStatus;

  @Column({
    type: 'enum',
    enum: OrderPriority,
    default: OrderPriority.MEDIUM,
  })
  priority: OrderPriority;

  @Column()
  method: string;

  @Column()
  material: string;

  @Column()
  estimatedTime: number;

  @Column({ nullable: true })
  actualTime: number;

  @Column({ type: 'timestamp', nullable: true })
  startTime: Date;

  @Column({ type: 'timestamp', nullable: true })
  endTime: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  cost: number;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column('jsonb')
  qualityCheck: {
    passed: boolean;
    notes: string;
    photos: string[];
  };

  @Column({ nullable: true })
  gcodePath: string;

  @ManyToOne(() => Design, (design) => design.productionOrders)
  @JoinColumn({ name: 'designId' })
  design: Design;

  @Column()
  designId: string;

  @ManyToOne(() => Patient)
  @JoinColumn({ name: 'patientId' })
  patient: Patient;

  @Column()
  patientId: string;

  @ManyToOne(() => Machine)
  @JoinColumn({ name: 'machineId' })
  machine: Machine;

  @Column({ nullable: true })
  machineId: string;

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