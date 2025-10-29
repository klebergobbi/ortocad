import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../auth/entities/user.entity';
import { Patient } from '../../patients/entities/patient.entity';

@Entity('insole_designs')
export class InsoleDesign {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  name: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'decimal', precision: 5, scale: 2, name: 'toe_radius' })
  toeRadius: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, name: 'inside_width' })
  insideWidth: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, name: 'outside_width' })
  outsideWidth: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, name: 'instep_offset' })
  instepOffset: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, name: 'outstep_offset' })
  outstepOffset: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, name: 'heel_radius' })
  heelRadius: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, name: 'total_length' })
  totalLength: number;

  @Column({ type: 'decimal', precision: 5, scale: 2 })
  height: number;

  @Column({ type: 'boolean', name: 'adjustable_arch_support', default: false })
  adjustableArchSupport: boolean;

  @Column({ type: 'varchar', length: 50, default: 'draft' })
  status: string;

  @Column({ type: 'varchar', length: 255, nullable: true, name: 'model_file_path' })
  modelFilePath: string;

  @Column({ type: 'varchar', length: 255, nullable: true, name: 'preview_image_path' })
  previewImagePath: string;

  @Column({ type: 'jsonb', nullable: true, name: 'reference_points' })
  referencePoints: any;

  @Column({ type: 'jsonb', nullable: true, name: 'geometry_data' })
  geometryData: any;

  @Column({ name: 'created_by' })
  createdBy: string;

  @Column({ name: 'patient_id', nullable: true })
  patientId: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => User, { eager: true })
  @JoinColumn({ name: 'created_by' })
  creator: User;

  @ManyToOne(() => Patient, { eager: true })
  @JoinColumn({ name: 'patient_id' })
  patient: Patient;
}