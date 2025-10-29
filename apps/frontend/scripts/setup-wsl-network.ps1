# WSL-Windows Network Bridge Setup Script
# Execute como Administrador no PowerShell do Windows
# ./scripts/setup-wsl-network.ps1

param(
    [int]$Port = 5173,
    [string]$WSLDistro = "Ubuntu",
    [switch]$Reset,
    [switch]$Verbose
)

# Configurações
$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"

# Cores para output
function Write-ColorOutput($ForegroundColor) {
    $fc = $host.UI.RawUI.ForegroundColor
    $host.UI.RawUI.ForegroundColor = $ForegroundColor
    if ($args) {
        Write-Output $args
    } else {
        $input | Write-Output
    }
    $host.UI.RawUI.ForegroundColor = $fc
}

function Write-Success { Write-ColorOutput Green @args }
function Write-Error { Write-ColorOutput Red @args }
function Write-Warning { Write-ColorOutput Yellow @args }
function Write-Info { Write-ColorOutput Cyan @args }

# Verificar se está rodando como administrador
function Test-Admin {
    $currentUser = [Security.Principal.WindowsIdentity]::GetCurrent()
    $principal = New-Object Security.Principal.WindowsPrincipal($currentUser)
    return $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
}

# Obter IP do WSL
function Get-WSLIPAddress {
    param([string]$Distro)
    
    try {
        $wslIP = wsl -d $Distro -- ip route show default | ForEach-Object { ($_ -split '\s+')[2] }
        if (-not $wslIP) {
            $wslIP = wsl -d $Distro -- hostname -I | ForEach-Object { ($_ -split '\s+')[0] }
        }
        if (-not $wslIP) {
            $wslIP = wsl -d $Distro -- cat /etc/resolv.conf | Select-String nameserver | ForEach-Object { ($_ -split '\s+')[1] }
        }
        return $wslIP.Trim()
    }
    catch {
        Write-Warning "Não foi possível detectar IP do WSL automaticamente"
        return "172.20.10.2"  # Fallback comum
    }
}

# Verificar se porta está em uso
function Test-PortInUse {
    param([int]$Port)
    
    try {
        $connection = Test-NetConnection -ComputerName localhost -Port $Port -InformationLevel Quiet -WarningAction SilentlyContinue
        return $connection
    }
    catch {
        return $false
    }
}

# Encontrar porta disponível
function Find-AvailablePort {
    param([int]$StartPort = 3000)
    
    $port = $StartPort
    while (Test-PortInUse -Port $port) {
        $port++
        if ($port -gt 65535) {
            throw "Nenhuma porta disponível encontrada"
        }
    }
    return $port
}

# Configurar redirecionamento de porta
function Set-PortForwarding {
    param(
        [string]$WSLAddress,
        [int]$Port
    )
    
    try {
        # Remove redirecionamentos existentes
        $existing = netsh interface portproxy show v4tov4 | Select-String "0.0.0.0\s+$Port"
        if ($existing) {
            Write-Info "Removendo redirecionamento existente para porta $Port..."
            netsh interface portproxy delete v4tov4 listenport=$Port listenaddress=0.0.0.0 | Out-Null
        }
        
        # Adiciona novo redirecionamento
        Write-Info "Configurando redirecionamento: Windows:$Port -> WSL:$WSLAddress:$Port"
        netsh interface portproxy add v4tov4 listenport=$Port listenaddress=0.0.0.0 connectport=$Port connectaddress=$WSLAddress | Out-Null
        
        return $true
    }
    catch {
        Write-Error "Erro ao configurar redirecionamento de porta: $($_.Exception.Message)"
        return $false
    }
}

# Configurar Windows Firewall
function Set-FirewallRule {
    param([int]$Port)
    
    try {
        $ruleName = "WSL-Bridge-Port-$Port"
        
        # Remove regra existente
        $existingRule = Get-NetFirewallRule -DisplayName $ruleName -ErrorAction SilentlyContinue
        if ($existingRule) {
            Write-Info "Removendo regra de firewall existente..."
            Remove-NetFirewallRule -DisplayName $ruleName
        }
        
        # Adiciona nova regra
        Write-Info "Criando regra de firewall para porta $Port..."
        New-NetFirewallRule -DisplayName $ruleName -Direction Inbound -LocalPort $Port -Protocol TCP -Action Allow -Profile Any | Out-Null
        
        return $true
    }
    catch {
        Write-Error "Erro ao configurar firewall: $($_.Exception.Message)"
        return $false
    }
}

# Reset completo
function Reset-WSLNetwork {
    Write-Info "🔄 Executando reset completo da configuração WSL-Windows..."
    
    # Remove todos os redirecionamentos
    Write-Info "Removendo redirecionamentos de porta..."
    $proxies = netsh interface portproxy show v4tov4 | Select-String "0.0.0.0"
    foreach ($proxy in $proxies) {
        $port = ($proxy -split '\s+')[3]
        if ($port -match '^\d+$') {
            netsh interface portproxy delete v4tov4 listenport=$port listenaddress=0.0.0.0 | Out-Null
        }
    }
    
    # Remove regras de firewall WSL
    Write-Info "Removendo regras de firewall WSL..."
    Get-NetFirewallRule -DisplayName "WSL-Bridge-*" -ErrorAction SilentlyContinue | Remove-NetFirewallRule
    
    Write-Success "✅ Reset completo executado"
}

# Testar conectividade
function Test-Connectivity {
    param(
        [int]$Port,
        [string]$WSLAddress
    )
    
    Write-Info "🔍 Testando conectividade..."
    
    # Teste 1: Redirecionamento de porta
    $portForward = netsh interface portproxy show v4tov4 | Select-String "0.0.0.0\s+$Port"
    if ($portForward) {
        Write-Success "✅ Redirecionamento de porta configurado"
    } else {
        Write-Error "❌ Redirecionamento de porta não encontrado"
    }
    
    # Teste 2: Regra de firewall
    $firewallRule = Get-NetFirewallRule -DisplayName "WSL-Bridge-Port-$Port" -ErrorAction SilentlyContinue
    if ($firewallRule) {
        Write-Success "✅ Regra de firewall configurada"
    } else {
        Write-Error "❌ Regra de firewall não encontrada"
    }
    
    # Teste 3: Conectividade TCP
    try {
        $connection = Test-NetConnection -ComputerName localhost -Port $Port -InformationLevel Quiet -WarningAction SilentlyContinue
        if ($connection) {
            Write-Success "✅ Porta $Port acessível"
        } else {
            Write-Warning "⚠️  Porta $Port não está respondendo (servidor pode estar offline)"
        }
    }
    catch {
        Write-Warning "⚠️  Não foi possível testar conectividade TCP"
    }
}

# Função principal
function Main {
    Write-Info "🚀 WSL-Windows Network Bridge Setup"
    Write-Info "=================================="
    
    # Verificar privilégios de administrador
    if (-not (Test-Admin)) {
        Write-Error "❌ Este script deve ser executado como Administrador"
        Write-Info "Execute: 'PowerShell -Command `"Start-Process PowerShell -Verb RunAs`""
        exit 1
    }
    
    # Reset se solicitado
    if ($Reset) {
        Reset-WSLNetwork
        return
    }
    
    # Verificar se WSL está disponível
    try {
        $wslVersion = wsl --version 2>$null
        if (-not $wslVersion) {
            throw "WSL não encontrado"
        }
        Write-Success "✅ WSL detectado"
    }
    catch {
        Write-Error "❌ WSL não está instalado ou não está disponível"
        exit 1
    }
    
    # Obter IP do WSL
    $wslIP = Get-WSLIPAddress -Distro $WSLDistro
    if (-not $wslIP -or $wslIP -eq "") {
        Write-Error "❌ Não foi possível obter IP do WSL"
        exit 1
    }
    Write-Success "✅ WSL IP detectado: $wslIP"
    
    # Encontrar porta disponível se necessário
    if (Test-PortInUse -Port $Port) {
        $originalPort = $Port
        $Port = Find-AvailablePort -StartPort $Port
        Write-Warning "⚠️  Porta $originalPort em uso, usando porta $Port"
    }
    
    # Configurar redirecionamento de porta
    if (Set-PortForwarding -WSLAddress $wslIP -Port $Port) {
        Write-Success "✅ Redirecionamento de porta configurado"
    } else {
        Write-Error "❌ Falha ao configurar redirecionamento de porta"
        exit 1
    }
    
    # Configurar firewall
    if (Set-FirewallRule -Port $Port) {
        Write-Success "✅ Regra de firewall configurada"
    } else {
        Write-Error "❌ Falha ao configurar firewall"
        exit 1
    }
    
    # Testar conectividade
    Test-Connectivity -Port $Port -WSLAddress $wslIP
    
    # Informações finais
    Write-Info ""
    Write-Success "🎉 Configuração concluída com sucesso!"
    Write-Info "=================================="
    Write-Info "📋 Informações de Acesso:"
    Write-Info "   Porta Windows: $Port"
    Write-Info "   WSL IP: $wslIP"
    Write-Info "   URL: http://localhost:$Port"
    Write-Info ""
    Write-Info "🔧 Comandos úteis:"
    Write-Info "   Reset: .\scripts\setup-wsl-network.ps1 -Reset"
    Write-Info "   Verbose: .\scripts\setup-wsl-network.ps1 -Verbose"
    Write-Info "   Porta específica: .\scripts\setup-wsl-network.ps1 -Port 8080"
    Write-Info ""
    Write-Warning "⚡ Agora inicie o servidor no WSL usando: ./scripts/start-server.sh"
}

# Executar função principal
try {
    Main
}
catch {
    Write-Error "❌ Erro fatal: $($_.Exception.Message)"
    if ($Verbose) {
        Write-Error $_.Exception.StackTrace
    }
    exit 1
}