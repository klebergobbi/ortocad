@echo off
echo =========================================
echo    OrtoCAD - Iniciando Desenvolvimento
echo =========================================
echo.

echo [1/3] Verificando Docker Desktop...
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker Desktop nao esta rodando!
    echo 🚀 Por favor, inicie o Docker Desktop e tente novamente.
    echo.
    echo Aguardando Docker Desktop iniciar...
    timeout /t 10 /nobreak >nul
    
    docker info >nul 2>&1
    if %errorlevel% neq 0 (
        echo ❌ Docker ainda nao esta disponivel.
        echo 📖 Abra o Docker Desktop manualmente e execute este script novamente.
        pause
        exit /b 1
    )
)
echo ✅ Docker Desktop esta rodando

echo.
echo [2/3] Limpando containers antigos (se existirem)...
docker-compose down >nul 2>&1
echo ✅ Containers limpos

echo.
echo [3/3] Iniciando servicos...
echo 🚀 Iniciando banco de dados e servicos...
docker-compose up -d postgres mongodb redis minio

echo ⏳ Aguardando servicos ficarem prontos...
timeout /t 20 /nobreak >nul

echo 🚀 Iniciando aplicacao...
docker-compose up -d backend frontend

echo.
echo 🎉 Aplicacao iniciada com sucesso!
echo.
echo 🌐 URLs de acesso:
echo    Frontend:     http://localhost:3000
echo    Backend API:  http://localhost:3001/api/v1
echo    API Docs:     http://localhost:3001/api/docs
echo    MinIO:        http://localhost:9001 (admin/admin)
echo.
echo 📊 Para monitorar os logs:
echo    docker-compose logs -f
echo.
echo 🛑 Para parar a aplicacao:
echo    docker-compose down
echo.

echo Aguardando servicos estarem completamente prontos...
timeout /t 30 /nobreak >nul

echo 🌍 Abrindo aplicacao no navegador...
start http://localhost:3000

echo.
echo ✅ Desenvolvimento pronto! Pressione qualquer tecla para continuar...
pause >nul