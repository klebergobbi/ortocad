@echo off
echo ========================================
echo  Executando OrtoCAD SEM Docker
echo ========================================
echo.
echo IMPORTANTE: Certifique-se de ter Node.js 18+ instalado!
echo.

cd /d C:\projetos\orto1-clean

echo [1/4] Parando Docker Compose (se estiver rodando)...
docker-compose down 2>nul

echo.
echo [2/4] Instalando dependencias do Frontend...
cd apps\frontend
call npm install

echo.
echo [3/4] Iniciando Frontend...
echo.
echo ========================================
echo  Frontend vai iniciar em http://localhost:5173
echo ========================================
echo.
echo Aguarde a mensagem "VITE v5.x.x ready"
echo Para parar: Pressione Ctrl+C
echo.

npm run dev