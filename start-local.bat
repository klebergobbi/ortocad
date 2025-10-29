@echo off
echo ========================================
echo  Iniciando OrtoCAD localmente (sem Docker)
echo ========================================
echo.

cd /d C:\projetos\orto1-clean

echo [1/3] Instalando dependencias do frontend...
cd apps\frontend
call npm install

echo.
echo [2/3] Iniciando frontend...
start cmd /k "npm run dev"

echo.
echo [3/3] Frontend iniciando...
timeout /t 5 /nobreak > nul

echo.
echo ========================================
echo  OrtoCAD Frontend rodando!
echo ========================================
echo.
echo Acesse: http://localhost:5173
echo.
echo Para parar: Feche a janela do comando
echo.
pause