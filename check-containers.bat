@echo off
echo ========================================
echo  VERIFICACAO DETALHADA DOS CONTAINERS
echo ========================================
echo.

cd /d C:\projetos\orto1-clean

echo [1] Containers em execucao:
docker ps
echo.

echo [2] Espaco em disco dos containers:
docker ps -s
echo.

echo [3] Verificando se os servicos estao saudaveis:
docker ps --filter "health=healthy"
echo.

echo [4] Logs recentes do Frontend:
echo ----------------------------------------
docker-compose logs --tail=50 frontend
echo.

echo [5] Logs recentes do Backend:
echo ----------------------------------------
docker-compose logs --tail=50 backend
echo.

echo [6] Entrando no container Frontend para verificar:
docker exec ortocad-frontend sh -c "cd /app/apps/frontend && pwd && ls -la && ps aux | grep node"
echo.

echo [7] Entrando no container Backend para verificar:
docker exec ortocad-backend sh -c "cd /app/apps/backend && pwd && ls -la && ps aux | grep node"
echo.

pause