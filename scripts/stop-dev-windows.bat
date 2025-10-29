@echo off
echo =========================================
echo      OrtoCAD - Parando Desenvolvimento
echo =========================================
echo.

echo 🛑 Parando todos os servicos...
docker-compose down

echo.
echo 🧹 Limpando recursos (opcional)...
set /p cleanup="Deseja limpar volumes e imagens? (s/N): "
if /i "%cleanup%"=="s" (
    echo 🗑️ Removendo volumes...
    docker-compose down -v
    
    echo 🗑️ Limpando imagens nao utilizadas...
    docker image prune -f
    
    echo ✅ Limpeza concluida
) else (
    echo ✅ Volumes preservados
)

echo.
echo 🎉 Todos os servicos foram parados!
echo.
echo 💡 Para reiniciar, execute: scripts\start-dev-windows.bat
echo.
pause