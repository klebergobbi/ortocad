import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { Patient } from './patient.entity';
import { User } from './user.entity';
import { ProductionOrder } from './production-order.entity';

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

@Entity('designs')
export class Design {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'enum',
    enum: DesignType,
  })
  type: DesignType;

  @Column()
  name: string;

  @Column({ default: 1 })
  version: number;

  @Column({
    type: 'enum',
    enum: DesignStatus,
    default: DesignStatus.DRAFT,
  })
  status: DesignStatus;

  @Column('jsonb', { nullable: true })
  parameters: Record<string, any>;

  @Column('jsonb', { nullable: true })
  modifications: any[];

  @Column('jsonb')
  productionSettings: {
    method: ProductionMethod;
    material: string;
    machineId: string;
    estimatedTime: number;
    cost: number;
  };

  @Column({ nullable: true })
  model3DPath: string;

  @ManyToOne(() => Patient, (patient) => patient.designs)
  @JoinColumn({ name: 'patientId' })
  patient: Patient;

  @Column()
  patientId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'createdBy' })
  creator: User;

  @Column()
  createdBy: string;

  @OneToMany(() => ProductionOrder, (order) => order.design)
  productionOrders: ProductionOrder[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}