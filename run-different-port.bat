@echo off
echo ========================================
echo  Iniciando OrtoCAD em porta diferente
echo ========================================
echo.

cd /d C:\projetos\orto1-clean\apps\frontend

echo Iniciando na porta 8080...
set VITE_PORT=8080
npx vite --port 8080 --host