# 🚀 Início Rápido - Windows

Este guia te ajudará a configurar e executar o OrtoCAD em uma estação Windows.

## ⚡ Configuração Automática (Recomendado)

### 1. Download e Configuração
```batch
# Clone o repositório (se ainda não fez)
git clone <url-do-repositorio>
cd orto1

# Execute o setup automático
npm run setup:win
```

### 2. Iniciar Aplicação
```batch
# Inicia todos os serviços automaticamente
npm run start:win
```

### 3. Popular Banco de Dados (Primeira vez)
```batch
# Aguarde a aplicação iniciar completamente, depois execute:
npm run seed:win
```

### 4. Acessar Aplicação
- **Frontend**: http://localhost:3000
- **API Docs**: http://localhost:3001/api/docs  
- **MinIO**: http://localhost:9001 (admin/admin)

### 5. Login
- **Admin**: admin@ortocad.com / admin123
- **Demo**: demo@ortocad.com / demo123

---

## 🛠️ Configuração Manual

### Pré-requisitos

1. **Node.js 18+**
   - Download: https://nodejs.org/
   - Verificar: `node --version`

2. **Docker Desktop**
   - Download: https://www.docker.com/products/docker-desktop/
   - Verificar: `docker --version`

3. **Git**
   - Download: https://git-scm.com/
   - Verificar: `git --version`

### Instalação Passo a Passo

```batch
# 1. Instalar dependências principais
npm install

# 2. Instalar dependências do frontend
cd apps\frontend
npm install

# 3. Instalar dependências do backend  
cd ..\backend
npm install
cd ..\..

# 4. Configurar ambiente
copy apps\backend\.env.example apps\backend\.env

# 5. Iniciar serviços
docker-compose up -d

# 6. Aguardar serviços estarem prontos (2-3 minutos)
# 7. Popular banco de dados
cd apps\backend
npm run db:seed
npm run mongo:seed
cd ..\..
```

---

## 🎮 Comandos Úteis

### Windows Scripts
```batch
npm run setup:win      # Configuração inicial completa
npm run start:win      # Iniciar desenvolvimento  
npm run stop:win       # Parar todos os serviços
npm run test:win       # Executar todos os testes
npm run seed:win       # Popular banco de dados
```

### Docker
```batch
docker-compose up -d           # Iniciar todos os serviços
docker-compose down            # Parar todos os serviços
docker-compose logs -f         # Ver logs em tempo real
docker-compose restart         # Reiniciar serviços
```

### Desenvolvimento
```batch
npm run dev                    # Desenvolvimento local (sem Docker)
npm run build                  # Build de produção
npm run test                   # Executar testes
npm run lint                   # Verificar código
```

---

## 🔧 Solução de Problemas

### Docker não inicia
```batch
# Verificar se Docker Desktop está rodando
docker info

# Se não estiver, abrir Docker Desktop manualmente
# Aguardar até aparecer "Docker Desktop is running"
```

### Porta ocupada
```batch
# Verificar quais processos estão usando as portas
netstat -an | findstr :3000
netstat -an | findstr :3001

# Parar processos ou alterar portas no docker-compose.yml
```

### Erro de permissão
```batch
# Executar PowerShell/CMD como Administrador
# Ou configurar WSL2 se estiver usando
```

### Limpeza completa
```batch
# Parar e remover tudo
docker-compose down -v
docker system prune -a

# Reinstalar dependências
rmdir /s node_modules
npm install
```

### Problemas com WSL2
```batch
# Atualizar WSL2
wsl --update

# Verificar distribuição
wsl --list --verbose

# Reiniciar Docker Desktop
```

---

## 📊 Monitoramento

### Ver Logs
```batch
# Todos os serviços
docker-compose logs -f

# Serviço específico
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Status dos Containers
```batch
# Ver containers rodando
docker ps

# Ver todos os containers
docker ps -a

# Ver uso de recursos
docker stats
```

---

## 🎯 Próximos Passos

1. **Explorar a Interface**
   - Dashboard com métricas
   - Gerenciamento de pacientes
   - Editor 3D de palmilhas
   - Sistema de produção

2. **Desenvolver**
   - Código frontend: `apps/frontend/src/`
   - Código backend: `apps/backend/src/`
   - Tipos compartilhados: `packages/shared/`

3. **Testar**
   - Executar testes: `npm run test:win`
   - Verificar tipos: `npm run type-check`
   - Lint: `npm run lint`

---

## 📞 Suporte

- **Logs de erro**: `docker-compose logs -f`
- **Documentação**: [README.md](README.md)
- **API Docs**: http://localhost:3001/api/docs

**Boa codificação! 🎉**