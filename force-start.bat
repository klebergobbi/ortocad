@echo off
echo ========================================
echo  FORCANDO INICIO DO ORTOCAD
echo ========================================
echo.

cd /d C:\projetos\orto1-clean

echo [1/3] Limpando tudo...
docker-compose down -v
docker system prune -f

echo.
echo [2/3] Iniciando com logs visiveis...
echo.
echo IMPORTANTE: Aguarde as mensagens de sucesso!
echo - Databases: "ready to accept connections"
echo - Frontend: "VITE ready"
echo - Backend: "Nest application started"
echo.
echo Isso pode levar 5-10 minutos na primeira vez!
echo.

docker-compose up