@echo off
echo =========================================
echo        OrtoCAD - Executando Testes
echo =========================================
echo.

echo [1/4] Testando Frontend...
cd apps\frontend
call npm run lint
if %errorlevel% neq 0 (
    echo ❌ Erro no lint do frontend
    cd ..\..
    pause
    exit /b 1
)

call npm run type-check
if %errorlevel% neq 0 (
    echo ❌ Erro na verificacao de tipos do frontend
    cd ..\..
    pause
    exit /b 1
)

call npm test -- --run --passWithNoTests
if %errorlevel% neq 0 (
    echo ❌ Erro nos testes do frontend
    cd ..\..
    pause
    exit /b 1
)
echo ✅ Frontend OK

echo.
echo [2/4] Testando Backend...
cd ..\backend
call npm run lint
if %errorlevel% neq 0 (
    echo ❌ Erro no lint do backend
    cd ..\..
    pause
    exit /b 1
)

call npm test -- --passWithNoTests
if %errorlevel% neq 0 (
    echo ❌ Erro nos testes do backend
    cd ..\..
    pause
    exit /b 1
)
echo ✅ Backend OK

echo.
echo [3/4] Testando Build Frontend...
call npm run build
if %errorlevel% neq 0 (
    echo ❌ Erro no build do frontend
    cd ..\..
    pause
    exit /b 1
)
echo ✅ Build Frontend OK

echo.
echo [4/4] Testando Build Backend...
cd ..\backend
call npm run build
if %errorlevel% neq 0 (
    echo ❌ Erro no build do backend
    cd ..\..
    pause
    exit /b 1
)
echo ✅ Build Backend OK

cd ..\..

echo.
echo 🎉 Todos os testes passaram com sucesso!
echo ✅ Frontend: Lint, Types, Tests, Build
echo ✅ Backend: Lint, Tests, Build
echo.
pause