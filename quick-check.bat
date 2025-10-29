@echo off
echo ========================================
echo  VERIFICACAO RAPIDA DO SISTEMA
echo ========================================
echo.

echo [1] Containers rodando agora:
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"

echo.
echo [2] Logs do Frontend (ultimas 30 linhas):
docker-compose logs --tail=30 frontend

echo.
echo [3] Logs do Backend (ultimas 30 linhas):
docker-compose logs --tail=30 backend

echo.
echo [4] Testando conectividade:
curl -s http://localhost:3000 || echo "Frontend nao responde na porta 3000"
curl -s http://localhost:3001/api/health || echo "Backend nao responde na porta 3001"
curl -s http://localhost:5173 || echo "Vite nao responde na porta 5173"

echo.
pause