# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

OrtoCAD is a modern web application for design and manufacturing of custom orthopedic products (insoles, shoe lasts, and midsoles). It's a complete solution from 3D scanning to production, built with React 18, NestJS, and Three.js.

## Architecture

### Frontend (@orthoform-3d/frontend)
- **Framework**: React 18 with TypeScript and Vite
- **UI Library**: Material-UI (@mui/material)
- **3D Engine**: Three.js with @react-three/fiber and @react-three/drei
- **State Management**: Redux Toolkit with React Redux
- **Routing**: React Router DOM
- **Build Tool**: Vite

### Backend (@ortocad/backend)
- **Framework**: NestJS with TypeScript
- **Database**: PostgreSQL with TypeORM + MongoDB for 3D models
- **Storage**: MinIO for 3D model files
- **API**: RESTful with Swagger documentation
- **Authentication**: JWT + Passport
- **WebSocket**: Socket.io for real-time features
- **Validation**: class-validator and class-transformer

### Infrastructure
- **Containerization**: Docker + Docker Compose
- **Databases**: PostgreSQL 15, MongoDB 7, Redis 7
- **Cache**: Redis
- **Object Storage**: MinIO

## Development Commands

### Root Level Commands
```bash
# Start both frontend and backend concurrently
npm run dev

# Build all packages
npm run build

# Test all packages
npm run test

# Lint all code
npm run lint

# Type check all packages
npm run type-check
```

### Frontend Development (apps/frontend)
```bash
cd apps/frontend
npm run dev          # Start dev server on http://localhost:3000
npm run build        # Build for production with TypeScript check
npm run lint         # ESLint with TypeScript rules
npm run preview      # Preview production build
npm run type-check   # TypeScript checking only
```

### Backend Development (apps/backend)
```bash
cd apps/backend
npm run start:dev    # Start in watch mode on port 3001
npm run start:debug  # Start in debug mode
npm run build        # Build for production
npm run test         # Jest unit tests
npm run test:watch   # Jest in watch mode
npm run test:cov     # Test coverage report
npm run test:e2e     # End-to-end tests
npm run lint         # ESLint with auto-fix
npm run format       # Prettier formatting
npm run type-check   # TypeScript checking only
```

### Docker Commands
```bash
# Start all services (PostgreSQL, MongoDB, Redis, MinIO, Backend, Frontend)
docker-compose up -d

# Stop all services
docker-compose down

# View logs for all services
docker-compose logs -f

# View logs for specific service
docker-compose logs -f backend
docker-compose logs -f frontend

# Clean up volumes and containers
docker-compose down -v
```

### Windows Specific Commands
```batch
# Quick setup and start (Windows batch scripts)
npm run setup:win      # Complete setup
npm run start:win      # Start development
npm run stop:win       # Stop all services
npm run test:win       # Run tests
npm run seed:win       # Populate database
```

## Quick Start (Windows)

### Prerequisites
- Node.js 18+
- Docker Desktop running
- Git

### Fastest Method
```batch
# Clone and setup
cd C:\projetos\orto1-clean
npm run setup:win

# Start application
npm run start:win

# Access application at:
# Frontend: http://localhost:3000
# API Docs: http://localhost:3001/api/docs
# MinIO Console: http://localhost:9001

# Default login credentials:
# Admin: admin@ortocad.com / admin123
# Demo: demo@ortocad.com / demo123
```

## Project Structure

```
orto1/
├── apps/
│   ├── frontend/          # React frontend application
│   └── backend/           # NestJS backend application
├── packages/
│   ├── shared/            # Shared types and utilities
│   ├── 3d-processing/     # 3D model processing library
│   └── ui-components/     # Shared UI components
├── docker/
│   ├── postgres/          # PostgreSQL configuration
│   ├── mongodb/           # MongoDB configuration
│   └── redis/             # Redis configuration
└── docs/                  # Documentation
```

## Key Modules

1. **Manager Module**: Dashboard, client management, orders, reports
2. **Insole Design**: 3D editor for custom insoles/orthotics
3. **Shoe Last Design**: Parametric last creation from foot scans
4. **Midsole Design**: Quick midsole generation (<2 min workflow)
5. **Scanning Module**: Multi-device 3D scanning integration
6. **Production Module**: Manufacturing preparation and monitoring

## Development Guidelines

### 3D Processing
- Use Three.js for frontend 3D rendering
- Process heavy 3D operations on backend with Open3D/trimesh
- Store 3D models in MongoDB GridFS or S3
- Implement progressive loading for large models

### Real-time Features
- Use WebSocket for collaborative editing
- Implement operational transformation for concurrent edits
- Cache frequently accessed 3D data in Redis

### Performance Considerations
- Target 60 FPS for 3D viewport
- Implement model LOD (Level of Detail)
- Use Web Workers for intensive calculations
- Lazy load 3D models and textures

### Security
- HIPAA compliance for medical data
- Encrypt sensitive patient information
- Implement proper authentication/authorization
- Regular security audits

## Testing Strategy

- Unit tests for business logic
- Integration tests for API endpoints
- E2E tests for critical user workflows
- 3D rendering tests with headless browser
- Load testing for 3D model processing

## Deployment

- Development: Docker Compose
- Staging/Production: Kubernetes with Helm charts
- Auto-scaling based on CPU/memory usage
- Blue-green deployment strategy