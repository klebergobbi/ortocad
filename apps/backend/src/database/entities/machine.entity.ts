import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { ProductionOrder } from './production-order.entity';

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

@Entity('machines')
export class Machine {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({
    type: 'enum',
    enum: MachineType,
  })
  type: MachineType;

  @Column({
    type: 'enum',
    enum: MachineStatus,
    default: MachineStatus.IDLE,
  })
  status: MachineStatus;

  @Column({ nullable: true })
  currentOrderId: string;

  @Column('jsonb')
  specifications: {
    buildVolume: {
      x: number;
      y: number;
      z: number;
    };
    materials: string[];
    precision: number;
    maxSpeed?: number;
    heatedBed?: boolean;
    enclosure?: boolean;
  };

  @Column({ nullable: true })
  ipAddress: string;

  @Column({ nullable: true })
  serialNumber: string;

  @Column({ type: 'date', nullable: true })
  maintenanceSchedule: Date;

  @Column({ type: 'date', nullable: true })
  lastMaintenance: Date;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ default: true })
  isActive: boolean;

  @OneToMany(() => ProductionOrder, (order) => order.machine)
  orders: ProductionOrder[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}