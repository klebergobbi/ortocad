# Script PowerShell para configurar port forwarding WSL2
$wslIp = "172.24.181.59"
$port = 5173

# Remove regra existente se houver
netsh interface portproxy delete v4tov4 listenport=$port listenaddress=0.0.0.0

# Adiciona nova regra de port forwarding
netsh interface portproxy add v4tov4 listenport=$port listenaddress=0.0.0.0 connectport=$port connectaddress=$wslIp

# Mostra regras configuradas
Write-Host "Port forwarding configurado:"
netsh interface portproxy show all

# Adiciona regra no firewall se necessário
New-NetFirewallRule -DisplayName "WSL2 OrtoCAD Port $port" -Direction Inbound -LocalPort $port -Protocol TCP -Action Allow -ErrorAction SilentlyContinue

Write-Host "`nAcesse a aplicação em: http://localhost:$port"