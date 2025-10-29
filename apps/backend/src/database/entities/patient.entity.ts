import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Design } from './design.entity';
import { Scan } from './scan.entity';

@Entity('patients')
export class Patient {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column()
  phone: string;

  @Column({ type: 'date' })
  birthDate: Date;

  @Column('jsonb')
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };

  @Column('jsonb')
  medicalInfo: {
    conditions: string[];
    medications: string[];
    allergies: string[];
    notes: string;
  };

  @Column('jsonb')
  measurements: {
    shoeSize: number;
    footLength: number;
    footWidth: number;
    archHeight: number;
    customMeasurements: Record<string, number>;
  };

  @OneToMany(() => Design, (design) => design.patient)
  designs: Design[];

  @OneToMany(() => Scan, (scan) => scan.patient)
  scans: Scan[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}