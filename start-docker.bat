@echo off
echo ========================================
echo  Iniciando OrtoCAD com Docker
echo ========================================
echo.

cd /d C:\projetos\orto1-clean

echo [1/3] Parando containers anteriores...
docker-compose down

echo.
echo [2/3] Iniciando todos os servicos...
docker-compose up -d

echo.
echo [3/3] Aguardando servicos iniciarem...
timeout /t 10 /nobreak > nul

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