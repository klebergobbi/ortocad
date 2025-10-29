@echo off
echo =========================================
echo     OrtoCAD - Populando Banco de Dados
echo =========================================
echo.

echo [1/3] Verificando se os servicos estao rodando...
docker ps | findstr ortocad-postgres >nul
if %errorlevel% neq 0 (
    echo ❌ PostgreSQL nao esta rodando!
    echo 🚀 Execute primeiro: scripts\start-dev-windows.bat
    pause
    exit /b 1
)

docker ps | findstr ortocad-mongodb >nul
if %errorlevel% neq 0 (
    echo ❌ MongoDB nao esta rodando!
    echo 🚀 Execute primeiro: scripts\start-dev-windows.bat
    pause
    exit /b 1
)
echo ✅ Servicos estao rodando

echo.
echo [2/3] Aguardando banco estar pronto...
timeout /t 10 /nobreak >nul

echo.
echo [3/3] Populando bancos de dados...
echo 🌱 Criando dados iniciais no PostgreSQL...
cd apps\backend
call npm run db:seed
if %errorlevel% neq 0 (
    echo ❌ Erro ao popular PostgreSQL
    cd ..\..
    pause
    exit /b 1
)

echo.
echo 🌱 Criando dados iniciais no MongoDB...
call npm run mongo:seed
if %errorlevel% neq 0 (
    echo ❌ Erro ao popular MongoDB
    cd ..\..
    pause
    exit /b 1
)

cd ..\..

echo.
echo 🎉 Banco de dados populado com sucesso!
echo.
echo 👤 Usuarios criados:
echo    Admin: admin@ortocad.com / admin123
echo    Demo:  demo@ortocad.com / demo123
echo.
echo 👥 Dados de exemplo criados:
echo    ✅ 2 Pacientes de demonstracao
echo    ✅ 2 Maquinas configuradas
echo    ✅ Modelos 3D de exemplo
echo    ✅ Escaneamentos de exemplo
echo.
echo 🌍 Acesse: http://localhost:3000
echo.
pause