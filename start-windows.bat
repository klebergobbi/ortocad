@echo off
echo =================================
echo    OrtoCAD - Inicializacao Windows
echo =================================
echo.
echo [1/3] Instalando dependencias...
call npm install --legacy-peer-deps
if errorlevel 1 (
    echo ERRO: Falha na instalacao das dependencias
    pause
    exit /b 1
)
echo.
echo [2/3] Verificando dependencias do workspace...
call npm install @types/lodash --save-dev --legacy-peer-deps
echo.
echo [3/3] Iniciando aplicacao...
echo.
echo Frontend: http://localhost:3000
echo Backend:  http://localhost:3001
echo.
echo Pressione Ctrl+C para parar os servicos
echo.
timeout /t 3 /nobreak >nul
start "" "http://localhost:3000"
call npm run dev