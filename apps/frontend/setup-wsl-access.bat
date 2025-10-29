@echo off
echo Configurando acesso WSL-Windows para porta 5173...
echo.

REM Verificar se está executando como administrador
net session >nul 2>&1
if %errorLevel% NEQ 0 (
    echo ERRO: Execute este arquivo como Administrador
    echo Clique com botao direito e "Executar como administrador"
    pause
    exit /b 1
)

echo ✅ Executando como Administrador
echo.

REM Obter IP do WSL
echo Detectando IP do WSL...
for /f "tokens=2 delims=:" %%i in ('wsl hostname -I') do set WSL_IP=%%i
set WSL_IP=%WSL_IP: =%

if "%WSL_IP%"=="" (
    echo ⚠️  Não foi possível detectar IP do WSL, usando padrão
    set WSL_IP=172.20.10.2
)

echo WSL IP detectado: %WSL_IP%
echo.

REM Remover redirecionamento existente
echo Removendo configuração anterior...
netsh interface portproxy delete v4tov4 listenport=5173 listenaddress=0.0.0.0 >nul 2>&1

REM Adicionar novo redirecionamento
echo Configurando redirecionamento de porta...
netsh interface portproxy add v4tov4 listenport=5173 listenaddress=0.0.0.0 connectport=5173 connectaddress=%WSL_IP%

if %errorLevel% EQU 0 (
    echo ✅ Redirecionamento configurado: Windows:5173 -^> WSL:%WSL_IP%:5173
) else (
    echo ❌ Erro ao configurar redirecionamento
    pause
    exit /b 1
)

REM Configurar firewall
echo Configurando Windows Firewall...
netsh advfirewall firewall delete rule name="WSL-Access-5173" >nul 2>&1
netsh advfirewall firewall add rule name="WSL-Access-5173" dir=in action=allow protocol=TCP localport=5173

if %errorLevel% EQU 0 (
    echo ✅ Firewall configurado
) else (
    echo ❌ Erro ao configurar firewall
)

echo.
echo 🎉 Configuração concluída!
echo.
echo Agora você pode acessar: http://localhost:5173
echo.
echo Para verificar configuração:
echo   netsh interface portproxy show v4tov4
echo.
echo Para remover configuração:
echo   netsh interface portproxy delete v4tov4 listenport=5173 listenaddress=0.0.0.0
echo.
pause