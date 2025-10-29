@echo off
echo ========================================
echo  Reiniciando OrtoCAD completamente
echo ========================================
echo.

cd /d C:\projetos\orto1-clean

echo [1/3] Parando e removendo todos os containers...
docker stop ortocad-postgres ortocad-redis ortocad-mongodb ortocad-minio ortocad-frontend ortocad-backend 2>nul
docker rm -f ortocad-postgres ortocad-redis ortocad-mongodb ortocad-minio ortocad-frontend ortocad-backend 2>nul

echo.
echo [2/3] Iniciando todos os servicos...
docker-compose up -d

echo.
echo [3/3] Aguardando 30 segundos para inicializar...
timeout /t 30 /nobreak > nul

echo.
echo ========================================
echo  Status dos containers:
echo ========================================
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"

echo.
echo ========================================
echo  OrtoCAD iniciado!
echo ========================================
echo.
echo Acesse:
echo - Frontend: http://localhost:3000
echo - API Docs: http://localhost:3001/api/docs
echo - MinIO:    http://localhost:9001
echo.
pause