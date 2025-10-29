# OrtoCAD - Professional Orthotic Design System

Modern web application for design and manufacturing of custom orthopedic products (insoles, shoe lasts, and midsoles).

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

**Due to WSL I/O issues, restart WSL first:**
```bash
# From Windows Command Prompt/PowerShell
wsl --shutdown
wsl
```

**Then install dependencies:**
```bash
# Frontend
cd apps/frontend
npm install
npm run dev  # Starts on http://localhost:3000

# Backend (in another terminal)
cd apps/backend  
npm install
npm run start:dev  # Starts on http://localhost:3001
```

### Alternative: Use Docker
```bash
docker-compose up -d
```

## 📋 Project Structure

```
orto1-clean/
├── apps/
│   ├── frontend/          # React + TypeScript + Three.js
│   └── backend/           # NestJS API
├── packages/              # Shared libraries (future)
└── docker/               # Docker configuration (future)
```

## 🎯 Features Implemented

### ✅ Core Infrastructure
- **Frontend**: React 18 + TypeScript + Vite
- **UI Library**: Material-UI components
- **3D Engine**: Three.js with @react-three/fiber
- **Backend**: NestJS with Swagger API
- **Routing**: React Router for SPA navigation

### ✅ Main Modules
1. **Dashboard**: Central hub with module navigation
2. **Insole Designer**: 3D orthotic design interface
3. **Scanning Module**: Foot scanning simulation
4. **Health API**: Backend health monitoring

### 🔄 In Development
- Database integration (PostgreSQL + MongoDB)
- Authentication system (JWT)
- Real-time collaboration (WebSocket)
- 3D model processing
- Production workflows

## 🛠 Technology Stack

**Frontend:**
- React 18 + TypeScript
- Material-UI for components
- Three.js for 3D rendering
- React Router for navigation
- Vite for build tooling

**Backend:**
- NestJS framework
- Swagger for API documentation
- TypeScript throughout
- Health check endpoints

## 📖 Available Scripts

### Root Level
```bash
npm run dev           # Start both frontend and backend
npm run build         # Build all packages
npm run test          # Run all tests
npm run lint          # Lint all code
```

### Frontend (apps/frontend)
```bash
npm run dev           # Development server (port 3000)
npm run build         # Production build
npm run lint          # ESLint checking
npm run type-check    # TypeScript checking
```

### Backend (apps/backend)
```bash
npm run start:dev     # Development server (port 3001)
npm run start:debug   # Debug mode
npm run build         # Production build
npm run test          # Unit tests
```

## 🌐 API Endpoints

- **Health Check**: `GET /api/health`
- **API Documentation**: `http://localhost:3001/api/docs`
- **Main API**: `GET /api/`

## 🎨 UI Components

### Dashboard
- Module selection cards
- Navigation with Material-UI AppBar
- Responsive grid layout

### Insole Designer
- 3D viewport with Three.js
- Orbital controls for navigation
- Tool drawer for design options
- Basic 3D insole model

### Scanning Module
- Simulated scanning interface
- Progress indicators
- Control buttons for scan operations

## 🔧 Development Notes

### WSL Issues
If you encounter I/O errors:
1. Restart WSL: `wsl --shutdown` from Windows
2. Copy project to Linux filesystem: `cp -r /mnt/c/projetos/orto1-clean ~/`
3. Use Docker for isolated development

### Port Configuration
- Frontend: http://localhost:3000
- Backend: http://localhost:3001
- API Proxy: Frontend proxies `/api/*` to backend

## 📝 Next Steps

1. **Database Setup**: PostgreSQL + MongoDB integration
2. **Authentication**: JWT with refresh tokens
3. **3D Processing**: Advanced Three.js features
4. **Real-time**: WebSocket collaboration
5. **Production**: Docker deployment

## 🏗 Architecture

This is a monorepo with separate frontend and backend applications:

- **Modular design** for different orthotic workflows
- **3D-first approach** with Three.js integration
- **API-driven architecture** with NestJS
- **Modern tooling** with Vite and TypeScript
- **Professional UI** with Material-UI

## 🚦 Status

**Current Status**: ✅ Basic infrastructure complete
**Next Phase**: Database integration and advanced 3D features
**Goal**: Full orthotic design and manufacturing pipeline