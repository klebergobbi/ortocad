@echo off
echo ========================================
echo  REINICIANDO ORTOCAD COMPLETAMENTE
echo ========================================
echo.

cd /d C:\projetos\orto1-clean

echo [1/5] Parando TODOS os containers...
docker-compose down -v
docker stop $(docker ps -aq) 2>nul
docker rm $(docker ps -aq) 2>nul

echo.
echo [2/5] Limpando sistema Docker...
docker system prune -f

echo.
echo [3/5] Removendo arquivo de versao obsoleta...
echo # Docker Compose file for OrtoCAD > docker-compose-new.yml
type docker-compose.yml | findstr /v "version:" >> docker-compose-new.yml
move /y docker-compose-new.yml docker-compose.yml >nul

echo.
echo [4/5] Iniciando todos os servicos...
docker-compose up -d

echo.
echo [5/5] Mostrando logs em tempo real...
echo.
echo ========================================
echo  AGUARDE AS MENSAGENS:
echo  - Frontend: "VITE v5.x.x ready"
echo  - Backend: "Nest application successfully started"
echo ========================================
echo.
echo Isso pode levar 3-5 minutos na primeira vez!
echo.
echo Apos ver essas mensagens, acesse:
echo - Frontend: http://localhost:3000
echo - Backend API: http://localhost:3001/api/docs
echo.
echo Pressione Ctrl+C para parar os logs (containers continuam rodando)
echo.
docker-compose logs -f