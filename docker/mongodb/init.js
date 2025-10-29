// Initialize OrtoCAD MongoDB Database

// Switch to ortocad database
db = db.getSiblingDB('ortocad');

// Create collections with schema validation
db.createCollection('scans', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['patientId', 'type', 'filePath'],
      properties: {
        patientId: {
          bsonType: 'string',
          description: 'Patient ID is required'
        },
        type: {
          bsonType: 'string',
          enum: ['foot3d', 'pressureMap', 'gaitAnalysis'],
          description: 'Scan type must be one of the allowed values'
        },
        filePath: {
          bsonType: 'string',
          description: 'File path is required'
        },
        metadata: {
          bsonType: 'object'
        },
        processingResult: {
          bsonType: 'object'
        }
      }
    }
  }
});

db.createCollection('models3d', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['designId', 'type', 'data'],
      properties: {
        designId: {
          bsonType: 'string',
          description: 'Design ID is required'
        },
        type: {
          bsonType: 'string',
          enum: ['insole', 'shoeLast', 'midsole'],
          description: 'Model type must be one of the allowed values'
        },
        data: {
          bsonType: 'object',
          description: '3D model data is required'
        }
      }
    }
  }
});

// Create indexes for better performance
db.scans.createIndex({ patientId: 1, type: 1 });
db.scans.createIndex({ createdAt: -1 });
db.models3d.createIndex({ designId: 1 });
db.models3d.createIndex({ type: 1 });

print('OrtoCAD MongoDB initialized successfully');