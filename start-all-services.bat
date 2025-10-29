@echo off
echo ========================================
echo  INICIANDO TODOS OS SERVICOS ORTOCAD
echo ========================================
echo.

cd /d C:\projetos\orto1-clean

echo [1/4] Verificando containers existentes...
docker ps -a

echo.
echo [2/4] Parando todos os servicos...
docker-compose down

echo.
echo [3/4] Iniciando TODOS os servicos definidos no docker-compose.yml...
docker-compose up -d postgres mongodb redis minio frontend backend

echo.
echo [4/4] Aguardando 30 segundos para inicializacao...
timeout /t 30 /nobreak > nul

echo.
echo ========================================
echo  VERIFICANDO STATUS FINAL
echo ========================================
docker-compose ps

echo.
echo ========================================
echo  MONITORANDO LOGS EM TEMPO REAL
echo ========================================
echo.
echo Aguarde as mensagens de sucesso:
echo - Frontend: "ready in"
echo - Backend: "Nest application successfully started"
echo.
echo Pressione Ctrl+C para parar os logs
echo.
docker-compose logs -f frontend backend