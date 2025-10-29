@echo off
echo ========================================
echo  VALIDACAO COMPLETA DO SISTEMA ORTOCAD
echo ========================================
echo.

cd /d C:\projetos\orto1-clean

echo [1/7] Verificando Docker...
docker version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker nao esta instalado ou nao esta rodando
) else (
    echo ✅ Docker esta funcionando
)

echo.
echo [2/7] Status dos Containers...
echo ----------------------------------------
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"

echo.
echo [3/7] Testando Banco PostgreSQL...
docker exec ortocad-postgres pg_isready -U ortocad -d ortocad >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ PostgreSQL nao esta acessivel
) else (
    echo ✅ PostgreSQL esta funcionando
    docker exec ortocad-postgres psql -U ortocad -d ortocad -c "SELECT version();" 2>nul | findstr /i "postgresql"
)

echo.
echo [4/7] Testando MongoDB...
docker exec ortocad-mongodb mongosh --eval "db.adminCommand('ping')" >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ MongoDB nao esta acessivel
) else (
    echo ✅ MongoDB esta funcionando
    docker exec ortocad-mongodb mongosh --eval "db.version()" --quiet 2>nul
)

echo.
echo [5/7] Testando Redis...
docker exec ortocad-redis redis-cli ping >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Redis nao esta acessivel
) else (
    echo ✅ Redis esta funcionando
)

echo.
echo [6/7] Verificando Frontend...
echo ----------------------------------------
echo Logs do Frontend (ultimas 20 linhas):
docker-compose logs --tail=20 frontend 2>nul
echo.
curl -s -o nul -w "Status HTTP Frontend (porta 3000): %%{http_code}\n" http://localhost:3000 2>nul

echo.
echo [7/7] Verificando Backend...
echo ----------------------------------------
echo Logs do Backend (ultimas 20 linhas):
docker-compose logs --tail=20 backend 2>nul
echo.
curl -s -o nul -w "Status HTTP Backend (porta 3001): %%{http_code}\n" http://localhost:3001/api/health 2>nul

echo.
echo ========================================
echo  VERIFICACAO DE PORTAS
echo ========================================
netstat -an | findstr ":3000 :3001 :5173 :5432 :27017 :6379" | findstr LISTENING

echo.
echo ========================================
echo  RECOMENDACOES
echo ========================================
echo.
echo Se Frontend/Backend nao estao funcionando:
echo 1. docker-compose down
echo 2. docker-compose up -d
echo 3. Aguarde 3-5 minutos para npm install
echo 4. docker-compose logs -f frontend
echo.
echo Para rodar localmente (sem Docker):
echo - Frontend: cd apps\frontend && npm run dev
echo - Backend: cd apps\backend && npm run start:dev
echo.
pause