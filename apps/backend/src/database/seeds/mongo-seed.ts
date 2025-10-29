import { NestFactory } from '@nestjs/core';
import { getConnectionToken } from '@nestjs/mongoose';
import { Connection } from 'mongoose';

import { AppModule } from '../../app.module';

async function runMongoSeed() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const connection: Connection = app.get(getConnectionToken());

  try {
    console.log('🌱 Starting MongoDB seeding...');

    // Create sample 3D model data
    const models3dCollection = connection.collection('models3d');
    const existingModels = await models3dCollection.countDocuments();

    if (existingModels === 0) {
      const sampleModels = [
        {
          designId: 'sample-insole-1',
          type: 'insole',
          data: {
            vertices: new Float32Array([
              // Sample vertices for a basic insole shape
              -12, 0, -3, 12, 0, -3, 12, 0, 25, -12, 0, 25,
              -12, 2, -3, 12, 2, -3, 12, 2, 25, -12, 2, 25,
            ]),
            faces: new Uint32Array([
              // Bottom face
              0, 1, 2, 0, 2, 3,
              // Top face
              4, 6, 5, 4, 7, 6,
              // Front face
              0, 4, 5, 0, 5, 1,
              // Back face
              2, 6, 7, 2, 7, 3,
              // Left face
              0, 3, 7, 0, 7, 4,
              // Right face
              1, 5, 6, 1, 6, 2,
            ]),
            normals: new Float32Array([
              0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0,
              0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0,
            ]),
            materials: [{
              name: 'EVA_Flexível',
              color: '#4CAF50',
              density: 0.12,
              hardness: 35,
            }],
          },
          metadata: {
            version: 1,
            created: new Date(),
            software: 'OrtoCAD',
            units: 'mm',
          },
        },
        {
          designId: 'sample-shoelast-1',
          type: 'shoeLast',
          data: {
            vertices: new Float32Array([
              // Sample vertices for a basic shoe last shape
              -6, 0, -2, 6, 0, -2, 8, 0, 20, -8, 0, 20,
              -6, 8, -2, 6, 8, -2, 8, 8, 20, -8, 8, 20,
            ]),
            faces: new Uint32Array([
              0, 1, 2, 0, 2, 3,
              4, 6, 5, 4, 7, 6,
              0, 4, 5, 0, 5, 1,
              2, 6, 7, 2, 7, 3,
              0, 3, 7, 0, 7, 4,
              1, 5, 6, 1, 6, 2,
            ]),
            normals: new Float32Array([
              0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0,
              0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0,
            ]),
            materials: [{
              name: 'Madeira_Compensada',
              color: '#8D6E63',
              density: 0.6,
            }],
          },
          metadata: {
            version: 1,
            created: new Date(),
            software: 'OrtoCAD',
            units: 'mm',
          },
        },
      ];

      await models3dCollection.insertMany(sampleModels);
      console.log('✅ Sample 3D models created in MongoDB');
    }

    // Create sample scan data
    const scansCollection = connection.collection('scans');
    const existingScans = await scansCollection.countDocuments();

    if (existingScans === 0) {
      const sampleScans = [
        {
          patientId: 'patient-1',
          type: 'foot3d',
          status: 'completed',
          filePath: '/uploads/scans/sample-foot-scan-1.stl',
          metadata: {
            originalFilename: 'maria_santos_foot_scan.stl',
            fileSize: 2456789,
            format: 'STL',
            scannerModel: 'Artec Eva',
            resolution: 0.5,
            pointCount: 125000,
            measurements: {
              length: 245,
              width: 92,
              height: 65,
            },
            annotations: ['Pé direito', 'Posição neutra'],
          },
          processingResult: {
            cleanedMesh: '/uploads/processed/maria_santos_cleaned.stl',
            landmarks: {
              heel: [-2.1, 0, -85.2],
              arch: [0, 15.5, -42.1],
              toe: [0, 8.2, 95.8],
            },
            measurements: {
              archHeight: 21.5,
              heelWidth: 65.2,
              foreFootWidth: 89.1,
            },
            qualityScore: 0.94,
            errors: [],
          },
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      await scansCollection.insertMany(sampleScans);
      console.log('✅ Sample scan data created in MongoDB');
    }

    console.log('🎉 MongoDB seeding completed successfully!');

  } catch (error) {
    console.error('❌ Error seeding MongoDB:', error);
  } finally {
    await app.close();
  }
}

runMongoSeed();