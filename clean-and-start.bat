@echo off
echo ========================================
echo  Limpando e Iniciando OrtoCAD
echo ========================================
echo.

cd /d C:\projetos\orto1-clean

echo [1/4] Parando todos os containers...
docker-compose down

echo.
echo [2/4] Removendo containers antigos...
docker rm -f ortocad-mongodb ortocad-postgres ortocad-redis ortocad-minio ortocad-backend ortocad-frontend 2>nul

echo.
echo [3/4] Iniciando todos os servicos...
docker-compose up -d

echo.
echo [4/4] Aguardando servicos iniciarem...
timeout /t 15 /nobreak > nul

echo.
echo ========================================
echo  Verificando status dos containers...
echo ========================================
docker-compose ps

echo.
echo ========================================
echo  OrtoCAD esta rodando!
echo ========================================
echo.
echo Frontend: http://localhost:3000
echo API Docs: http://localhost:3001/api/docs
echo MinIO:    http://localhost:9001
echo.
echo Credenciais:
echo - Admin: admin@ortocad.com / admin123
echo - Demo:  demo@ortocad.com / demo123
echo.
echo Para ver os logs: docker-compose logs -f
echo Para parar: docker-compose down
echo.
pause