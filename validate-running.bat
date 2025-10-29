@echo off
echo ========================================
echo  VALIDACAO COMPLETA DO SISTEMA
echo ========================================
echo.
echo Data/Hora: %date% %time%
echo.

cd /d C:\projetos\orto1-clean

echo [1] CONTAINERS DOCKER RODANDO:
echo ========================================
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
echo.

echo [2] TESTANDO BANCOS DE DADOS:
echo ========================================
echo PostgreSQL:
docker exec ortocad-postgres pg_isready -U ortocad 2>nul
if %errorlevel% equ 0 (echo ✅ PostgreSQL OK) else (echo ❌ PostgreSQL ERRO)

echo.
echo MongoDB:
docker exec ortocad-mongodb mongosh --eval "db.adminCommand('ping').ok" --quiet 2>nul
if %errorlevel% equ 0 (echo ✅ MongoDB OK) else (echo ❌ MongoDB ERRO)

echo.
echo Redis:
docker exec ortocad-redis redis-cli ping 2>nul
if %errorlevel% equ 0 (echo ✅ Redis OK) else (echo ❌ Redis ERRO)

echo.
echo [3] TESTANDO APLICACOES WEB:
echo ========================================
echo Frontend (porta 3000):
curl -s -o nul -w "HTTP Status: %%{http_code}\n" http://localhost:3000
if %errorlevel% equ 0 (echo ✅ Porta 3000 respondendo) else (echo ❌ Porta 3000 nao responde)

echo.
echo Backend API (porta 3001):
curl -s -o nul -w "HTTP Status: %%{http_code}\n" http://localhost:3001/api/health
if %errorlevel% equ 0 (echo ✅ Porta 3001 respondendo) else (echo ❌ Porta 3001 nao responde)

echo.
echo MinIO (porta 9001):
curl -s -o nul -w "HTTP Status: %%{http_code}\n" http://localhost:9001
if %errorlevel% equ 0 (echo ✅ Porta 9001 respondendo) else (echo ❌ Porta 9001 nao responde)

echo.
echo [4] PORTAS ABERTAS NO SISTEMA:
echo ========================================
netstat -an | findstr "LISTENING" | findstr ":3000 :3001 :5173 :5432 :27017 :6379 :9000 :9001"

echo.
echo [5] PROCESSOS NODE.JS RODANDO:
echo ========================================
tasklist | findstr node.exe

echo.
echo [6] USO DE RECURSOS DOS CONTAINERS:
echo ========================================
docker stats --no-stream

echo.
echo ========================================
echo  RESUMO
echo ========================================
echo.
echo Para ver logs detalhados execute:
echo - docker-compose logs frontend
echo - docker-compose logs backend
echo - docker logs ortocad-frontend
echo - docker logs ortocad-backend
echo.
pause