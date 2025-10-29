@echo off
echo =========================================
echo        OrtoCAD - Setup para Windows
echo =========================================
echo.

echo [1/5] Verificando Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js nao encontrado! 
    echo 📥 Por favor, instale o Node.js 18+ de https://nodejs.org/
    pause
    exit /b 1
)
echo ✅ Node.js encontrado

echo.
echo [2/5] Verificando Docker...
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker nao encontrado!
    echo 📥 Por favor, instale o Docker Desktop de https://www.docker.com/products/docker-desktop/
    pause
    exit /b 1
)
echo ✅ Docker encontrado

echo.
echo [3/5] Verificando Git...
git --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Git nao encontrado!
    echo 📥 Por favor, instale o Git de https://git-scm.com/
    pause
    exit /b 1
)
echo ✅ Git encontrado

echo.
echo [4/5] Instalando dependencias...
echo ⬇️ Instalando dependencias do projeto principal...
call npm install
if %errorlevel% neq 0 (
    echo ❌ Erro ao instalar dependencias principais
    pause
    exit /b 1
)

echo ⬇️ Instalando dependencias do frontend...
cd apps\frontend
call npm install
if %errorlevel% neq 0 (
    echo ❌ Erro ao instalar dependencias do frontend
    pause
    exit /b 1
)

echo ⬇️ Instalando dependencias do backend...
cd ..\backend
call npm install
if %errorlevel% neq 0 (
    echo ❌ Erro ao instalar dependencias do backend
    pause
    exit /b 1
)

cd ..\..

echo.
echo [5/5] Configurando ambiente...
if not exist "apps\backend\.env" (
    echo 📝 Criando arquivo .env...
    copy "apps\backend\.env.example" "apps\backend\.env"
    echo ✅ Arquivo .env criado em apps\backend\.env
    echo ⚠️  IMPORTANTE: Configure suas variaveis de ambiente no arquivo .env
) else (
    echo ✅ Arquivo .env ja existe
)

echo.
echo 🎉 Setup concluido com sucesso!
echo.
echo 📖 Proximos passos:
echo    1. Configure o arquivo apps\backend\.env (se necessario)
echo    2. Execute: npm run docker:up
echo    3. Acesse: http://localhost:3000
echo.
echo 💡 Comandos uteis:
echo    npm run docker:up     - Iniciar todos os servicos
echo    npm run docker:down   - Parar todos os servicos
echo    npm run dev           - Desenvolver sem Docker
echo.
pause