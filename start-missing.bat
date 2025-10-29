@echo off
echo ========================================
echo  Iniciando servicos que faltam
echo ========================================
echo.

cd /d C:\projetos\orto1-clean

echo Verificando containers rodando...
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"

echo.
echo Iniciando Frontend e Backend...
docker-compose up -d frontend backend minio

echo.
echo Aguardando 20 segundos para inicializar...
timeout /t 20 /nobreak > nul

echo.
echo ========================================
echo  Status final dos containers:
echo ========================================
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"

echo.
echo ========================================
echo  OrtoCAD deve estar acessivel em:
echo ========================================
echo.
echo Frontend: http://localhost:3000
echo API Docs: http://localhost:3001/api/docs
echo MinIO:    http://localhost:9001
echo.
echo Se nao funcionar, execute:
echo   docker-compose logs frontend
echo   docker-compose logs backend
echo.
pause