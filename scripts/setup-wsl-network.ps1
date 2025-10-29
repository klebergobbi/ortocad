# setup-wsl-network.ps1
# Script para configurar rede WSL -> Windows
# Execute como Administrador

param(
    [int]$Port = 5173,
    [switch]$Reset,
    [switch]$Help
)

if ($Help) {
    Write-Host @"
USO: .\setup-wsl-network.ps1 [-Port 5173] [-Reset] [-Help]

PARAMETROS:
  -Port     Porta a ser redirecionada (padrao: 5173)
  -Reset    Remove todas as configuracoes
  -Help     Mostra esta ajuda

EXEMPLOS:
  .\setup-wsl-network.ps1                # Configura porta 5173
  .\setup-wsl-network.ps1 -Port 8080     # Configura porta 8080
  .\setup-wsl-network.ps1 -Reset         # Remove configuracoes
"@
    exit 0
}

# Verificar privilegios de administrador
if (-NOT ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole] "Administrator")) {
    Write-Host "Este script precisa ser executado como Administrador!" -ForegroundColor Red
    Write-Host "Clique com botao direito no PowerShell e selecione 'Executar como administrador'" -ForegroundColor Yellow
    Read-Host "Pressione Enter para sair"
    exit 1
}

Write-Host "Configurando rede WSL -> Windows..." -ForegroundColor Cyan
Write-Host "   Porta: $Port" -ForegroundColor Gray

# Reset se solicitado
if ($Reset) {
    Write-Host "Removendo configuracoes existentes..." -ForegroundColor Yellow
    
    # Remove port proxy
    $proxies = netsh interface portproxy show all
    if ($proxies -match "listenport") {
        netsh interface portproxy reset | Out-Null
        Write-Host "Port proxy limpo" -ForegroundColor Green
    }
    
    # Remove firewall rules
    try {
        Remove-NetFirewallRule -DisplayName "WSL Port $Port" -ErrorAction SilentlyContinue
        Remove-NetFirewallRule -DisplayName "Claude Code WSL" -ErrorAction SilentlyContinue
        Write-Host "Regras de firewall removidas" -ForegroundColor Green
    } catch {
        Write-Host "Algumas regras de firewall nao puderam ser removidas" -ForegroundColor Yellow
    }
    
    Write-Host "Reset concluido!" -ForegroundColor Green
    Read-Host "Pressione Enter para sair"
    exit 0
}

# Obter IP do WSL
Write-Host "Detectando IP do WSL..." -ForegroundColor Gray

try {
    $wslOutput = wsl hostname -I 2>$null
    if ($LASTEXITCODE -ne 0) {
        throw "WSL nao esta rodando"
    }
    
    $wslIp = $wslOutput.Trim()
    if ([string]::IsNullOrEmpty($wslIp)) {
        throw "IP do WSL nao encontrado"
    }
    
    Write-Host "IP do WSL detectado: $wslIp" -ForegroundColor Green
} catch {
    Write-Host "Erro ao obter IP do WSL: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Certifique-se de que o WSL esta rodando:" -ForegroundColor Yellow
    Write-Host "wsl --list --running" -ForegroundColor Gray
    Read-Host "Pressione Enter para sair"
    exit 1
}

# Verificar se a porta esta em uso no WSL
Write-Host "Verificando porta $Port no WSL..." -ForegroundColor Gray

$portCheck = wsl netstat -tlnp 2>$null | Select-String ":$Port "
if (-not $portCheck) {
    Write-Host "Porta $Port nao esta sendo usada no WSL" -ForegroundColor Yellow
    Write-Host "Certifique-se de que o servidor esta rodando na porta $Port" -ForegroundColor Yellow
}

# Remover configuracoes antigas para esta porta
Write-Host "Limpando configuracoes antigas..." -ForegroundColor Gray

try {
    netsh interface portproxy delete v4tov4 listenport=$Port listenaddress=0.0.0.0 2>$null | Out-Null
    Remove-NetFirewallRule -DisplayName "WSL Port $Port" -ErrorAction SilentlyContinue 2>$null
} catch {
    # Ignorar erros de limpeza
}

# Configurar port proxy
Write-Host "Configurando redirecionamento de porta..." -ForegroundColor Gray

try {
    $result = netsh interface portproxy add v4tov4 listenport=$Port listenaddress=0.0.0.0 connectport=$Port connectaddress=$wslIp
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "Redirecionamento configurado: localhost:$Port -> $wslIp`:$Port" -ForegroundColor Green
    } else {
        throw "Falha ao configurar port proxy: $result"
    }
} catch {
    Write-Host "Erro ao configurar redirecionamento: $($_.Exception.Message)" -ForegroundColor Red
    Read-Host "Pressione Enter para sair"
    exit 1
}

# Configurar firewall
Write-Host "Configurando Windows Firewall..." -ForegroundColor Gray

try {
    $null = New-NetFirewallRule -DisplayName "WSL Port $Port" -Direction Inbound -LocalPort $Port -Protocol TCP -Action Allow -ErrorAction Stop
    Write-Host "Regra de firewall criada para porta $Port" -ForegroundColor Green
} catch {
    Write-Host "Aviso: Nao foi possivel criar regra de firewall automaticamente" -ForegroundColor Yellow
    Write-Host "Libere manualmente a porta $Port no Windows Firewall" -ForegroundColor Yellow
}

# Verificar configuracao
Write-Host "Verificando configuracao..." -ForegroundColor Gray

$proxyCheck = netsh interface portproxy show all | Select-String $Port
if ($proxyCheck) {
    Write-Host "Port proxy ativo:" -ForegroundColor Green
    Write-Host "$proxyCheck" -ForegroundColor Gray
} else {
    Write-Host "Port proxy nao encontrado" -ForegroundColor Red
}

# Teste de conectividade
Write-Host "Testando conectividade..." -ForegroundColor Gray

try {
    $testResult = Test-NetConnection -ComputerName "localhost" -Port $Port -WarningAction SilentlyContinue
    
    if ($testResult.TcpTestSucceeded) {
        Write-Host "Teste de conectividade: SUCESSO" -ForegroundColor Green
        Write-Host "Acesse: http://localhost:$Port" -ForegroundColor Cyan
    } else {
        Write-Host "Teste de conectividade: FALHOU" -ForegroundColor Red
        Write-Host "Certifique-se de que o servidor esta rodando no WSL" -ForegroundColor Yellow
    }
} catch {
    Write-Host "Nao foi possivel testar conectividade automaticamente" -ForegroundColor Yellow
}

# Resumo final
Write-Host ""
Write-Host "RESUMO DA CONFIGURACAO:" -ForegroundColor Cyan
Write-Host "WSL IP: $wslIp" -ForegroundColor Gray
Write-Host "Porta: $Port" -ForegroundColor Gray
Write-Host "URL: http://localhost:$Port" -ForegroundColor Gray

Write-Host ""
Write-Host "PROXIMOS PASSOS:" -ForegroundColor Cyan
Write-Host "1. Certifique-se de que o servidor esta rodando no WSL" -ForegroundColor Gray
Write-Host "2. Acesse http://localhost:$Port no navegador" -ForegroundColor Gray
Write-Host "3. Se nao funcionar, execute: .\setup-wsl-network.ps1 -Reset" -ForegroundColor Gray

Write-Host ""
Write-Host "Configuracao concluida!" -ForegroundColor Green
Read-Host "Pressione Enter para sair"