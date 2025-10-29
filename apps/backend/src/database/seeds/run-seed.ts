import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';

import { AppModule } from '../../app.module';
import { User, UserRole } from '../entities/user.entity';
import { Patient } from '../entities/patient.entity';
import { Machine, MachineType, MachineStatus } from '../entities/machine.entity';

async function runSeed() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);
  const configService = app.get(ConfigService);

  try {
    console.log('🌱 Starting database seeding...');

    // Create admin user
    const userRepository = dataSource.getRepository(User);
    const existingAdmin = await userRepository.findOne({ where: { email: 'admin@ortocad.com' } });
    
    if (!existingAdmin) {
      const adminUser = userRepository.create({
        email: 'admin@ortocad.com',
        name: 'Administrador',
        password: 'admin123',
        role: UserRole.ADMIN,
        permissions: ['*'],
      });
      await userRepository.save(adminUser);
      console.log('✅ Admin user created');
    }

    // Create demo professional user
    const demoUser = await userRepository.findOne({ where: { email: 'demo@ortocad.com' } });
    if (!demoUser) {
      const professionalUser = userRepository.create({
        email: 'demo@ortocad.com',
        name: 'Dr. João Silva',
        password: 'demo123',
        role: UserRole.PROFESSIONAL,
        permissions: ['patients:read', 'patients:write', 'designs:read', 'designs:write'],
      });
      await userRepository.save(professionalUser);
      console.log('✅ Demo professional user created');
    }

    // Create demo patients
    const patientRepository = dataSource.getRepository(Patient);
    const existingPatients = await patientRepository.count();
    
    if (existingPatients === 0) {
      const demoPatients = [
        {
          name: 'Maria Santos',
          email: 'maria.santos@email.com',
          phone: '(11) 99999-1111',
          birthDate: new Date('1985-03-15'),
          address: {
            street: 'Rua das Flores, 123',
            city: 'São Paulo',
            state: 'SP',
            zipCode: '01234-567',
            country: 'Brasil',
          },
          medicalInfo: {
            conditions: ['Pé plano', 'Fascite plantar'],
            medications: ['Anti-inflamatório'],
            allergies: [],
            notes: 'Paciente com dor crônica no calcanhar direito.',
          },
          measurements: {
            shoeSize: 37,
            footLength: 24.5,
            footWidth: 9.2,
            archHeight: 2.1,
            customMeasurements: {},
          },
        },
        {
          name: 'Pedro Oliveira',
          email: 'pedro.oliveira@email.com',
          phone: '(11) 99999-2222',
          birthDate: new Date('1978-11-22'),
          address: {
            street: 'Av. Paulista, 456',
            city: 'São Paulo',
            state: 'SP',
            zipCode: '01311-000',
            country: 'Brasil',
          },
          medicalInfo: {
            conditions: ['Diabetes', 'Neuropatia periférica'],
            medications: ['Metformina', 'Insulina'],
            allergies: ['Látex'],
            notes: 'Paciente diabético com perda de sensibilidade nos pés.',
          },
          measurements: {
            shoeSize: 42,
            footLength: 27.8,
            footWidth: 10.5,
            archHeight: 2.8,
            customMeasurements: {},
          },
        },
      ];

      for (const patientData of demoPatients) {
        const patient = patientRepository.create(patientData);
        await patientRepository.save(patient);
      }
      console.log('✅ Demo patients created');
    }

    // Create demo machines
    const machineRepository = dataSource.getRepository(Machine);
    const existingMachines = await machineRepository.count();
    
    if (existingMachines === 0) {
      const demoMachines = [
        {
          name: 'Impressora 3D - Formlabs Form 3',
          type: MachineType.PRINTER_3D,
          status: MachineStatus.IDLE,
          specifications: {
            buildVolume: { x: 145, y: 145, z: 185 },
            materials: ['Resina flexível', 'Resina rígida', 'Resina biomédica'],
            precision: 0.025,
            heatedBed: false,
            enclosure: true,
          },
          ipAddress: '192.168.1.100',
          serialNumber: 'FL3-001',
          maintenanceSchedule: new Date('2024-03-01'),
          lastMaintenance: new Date('2024-01-15'),
          notes: 'Impressora principal para palmilhas.',
        },
        {
          name: 'Fresadora CNC - Roland MDX-540',
          type: MachineType.CNC_MILL,
          status: MachineStatus.IDLE,
          specifications: {
            buildVolume: { x: 508, y: 406, z: 155 },
            materials: ['EVA', 'Espuma PU', 'Nylon'],
            precision: 0.1,
          },
          ipAddress: '192.168.1.101',
          serialNumber: 'MDX-001',
          maintenanceSchedule: new Date('2024-02-28'),
          lastMaintenance: new Date('2024-01-10'),
          notes: 'Fresadora para fôrmas de sapato.',
        },
      ];

      for (const machineData of demoMachines) {
        const machine = machineRepository.create(machineData);
        await machineRepository.save(machine);
      }
      console.log('✅ Demo machines created');
    }

    console.log('🎉 Database seeding completed successfully!');
    console.log('');
    console.log('📧 Login credentials:');
    console.log('   Admin: admin@ortocad.com / admin123');
    console.log('   Demo:  demo@ortocad.com / demo123');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
  } finally {
    await app.close();
  }
}

runSeed();