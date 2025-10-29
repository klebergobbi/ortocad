# WSL-Windows Network Bridge

Solução completa para tornar aplicações web hospedadas no WSL acessíveis no navegador do Windows host.

## 🚀 Início Rápido

### Passo 1: Configurar Windows (Executar como Administrador)
```powershell
# No PowerShell do Windows (executar como Administrador)
cd C:\projetos\orto1-clean\apps\frontend
.\scripts\setup-wsl-network.ps1
```

### Passo 2: Iniciar Servidor (WSL)
```bash
# No WSL Ubuntu
cd /mnt/c/projetos/orto1-clean/apps/frontend
./scripts/start-server.sh
```

### Passo 3: Acessar Aplicação
Abra o navegador Windows e acesse: **http://localhost:3000**

## 📁 Estrutura do Projeto

```
projeto/
├── server-config.js              # Configuração do servidor para 0.0.0.0
├── scripts/
│   ├── setup-wsl-network.ps1     # Script PowerShell para Windows (Admin)
│   ├── start-server.sh           # Script bash para WSL
│   └── test-connection.sh        # Script de teste de conectividade
└── README-WSL-BRIDGE.md          # Este arquivo
```

## 🔧 Scripts Disponíveis

### Windows (PowerShell como Administrador)

#### setup-wsl-network.ps1
Configura o redirecionamento de porta e firewall do Windows.

```powershell
# Configuração básica (porta 3000)
.\scripts\setup-wsl-network.ps1

# Configuração com porta específica
.\scripts\setup-wsl-network.ps1 -Port 8080

# Reset completo da configuração
.\scripts\setup-wsl-network.ps1 -Reset

# Output verboso para debugging
.\scripts\setup-wsl-network.ps1 -Verbose
```

**Funcionalidades:**
- ✅ Detecta automaticamente o IP do WSL
- ✅ Configura redirecionamento de porta Windows → WSL
- ✅ Libera Windows Firewall para a porta
- ✅ Verifica se porta está em uso
- ✅ Testa conectividade completa
- ✅ Suporte a fallback para portas alternativas

### WSL (Bash)

#### start-server.sh
Inicia o servidor com configuração otimizada para WSL-Windows bridge.

```bash
# Iniciar servidor padrão (porta 3000)
./scripts/start-server.sh

# Iniciar com porta específica
./scripts/start-server.sh -p 8080

# Verificar configuração apenas (sem iniciar)
./scripts/start-server.sh -c

# Matar processo na porta e iniciar
./scripts/start-server.sh -k

# Build antes de iniciar
./scripts/start-server.sh -b

# Output verboso
./scripts/start-server.sh -v
```

**Funcionalidades:**
- ✅ Bind em 0.0.0.0 para aceitar conexões externas
- ✅ Detecta automaticamente o IP do WSL
- ✅ Verifica e mata processos em portas ocupadas
- ✅ Encontra portas alternativas se necessário
- ✅ Logs claros para debugging
- ✅ Suporte a modo desenvolvimento e produção

#### test-connection.sh
Testa a conectividade completa da configuração.

```bash
# Teste básico
./scripts/test-connection.sh

# Teste completo (todos os checks)
./scripts/test-connection.sh --full

# Teste apenas rede
./scripts/test-connection.sh --network

# Teste com porta específica
./scripts/test-connection.sh -p 8080

# Output mínimo
./scripts/test-connection.sh -q
```

**Verificações:**
- ✅ Sistema WSL detectado
- ✅ Ferramentas de rede disponíveis
- ✅ IP do WSL válido
- ✅ Conectividade TCP em múltiplos IPs
- ✅ Conectividade HTTP
- ✅ Latência e códigos de resposta

## 🛠️ Solução de Problemas

### Problema: ERR_CONNECTION_REFUSED

**Diagnóstico:**
```bash
# 1. Verificar se servidor está rodando
./scripts/start-server.sh -c

# 2. Testar conectividade
./scripts/test-connection.sh

# 3. Verificar configuração Windows
# No PowerShell Admin:
netsh interface portproxy show v4tov4
```

**Soluções:**
1. **Servidor não está rodando**: Execute `./scripts/start-server.sh`
2. **Configuração Windows não feita**: Execute `.\scripts\setup-wsl-network.ps1` como Admin
3. **Porta em uso**: Use `./scripts/start-server.sh -k` para matar processo

### Problema: ERR_CONNECTION_RESET

**Diagnóstico:**
```bash
# Verificar se servidor aceita conexões externas
./scripts/test-connection.sh --network
```

**Soluções:**
1. **Servidor não está em 0.0.0.0**: Reinicie com `./scripts/start-server.sh`
2. **Firewall bloqueando**: Execute `.\scripts\setup-wsl-network.ps1` como Admin
3. **IP do WSL mudou**: Re-execute configuração Windows

### Problema: Porta em Uso

**Soluções automáticas:**
```bash
# Matar processo e iniciar
./scripts/start-server.sh -k

# Usar porta alternativa automaticamente
./scripts/start-server.sh -p 3001
```

### Problema: IP do WSL Mudou

**Solução:**
```powershell
# Re-executar configuração Windows
.\scripts\setup-wsl-network.ps1
```

## 📊 Monitoramento

### Verificar Status dos Serviços

```bash
# Status completo
./scripts/test-connection.sh --full

# Apenas conectividade
./scripts/test-connection.sh --network

# Ver processos na porta
lsof -i :3000
```

### Logs e Debugging

```bash
# Servidor verboso
./scripts/start-server.sh -v

# Configuração Windows verbosa
.\scripts\setup-wsl-network.ps1 -Verbose

# Teste silencioso (exit codes)
./scripts/test-connection.sh -q
echo $?  # 0=sucesso, 1=avisos, 2=falhas
```

## 🔄 Comandos de Reset

### Reset Completo Windows
```powershell
# Remove todas as configurações WSL-Windows
.\scripts\setup-wsl-network.ps1 -Reset
```

### Reset Servidor WSL
```bash
# Matar todos os processos node/vite
pkill -f node
pkill -f vite

# Limpar cache npm
npm cache clean --force
```

## ⚙️ Configuração Avançada

### Personalizar Porta Padrão
Edite `server-config.js`:
```javascript
export const serverConfig = {
  port: process.env.PORT || 8080, // Alterar aqui
  // ...
};
```

### Configurar Proxy Backend
Edite `server-config.js`:
```javascript
proxy: {
  '/api': {
    target: 'http://localhost:3001', // Seu backend
    changeOrigin: true,
    secure: false
  }
}
```

### Executar Automaticamente na Inicialização

**Windows (Task Scheduler):**
1. Abrir Task Scheduler
2. Create Task → Trigger: At startup
3. Action: `PowerShell -File "C:\path\to\setup-wsl-network.ps1"`

**WSL (.bashrc):**
```bash
# Adicionar ao ~/.bashrc
alias start-app='cd /mnt/c/projetos/orto1-clean/apps/frontend && ./scripts/start-server.sh'
```

## 🧪 Testes Automatizados

### CI/CD Integration
```yaml
# .github/workflows/test-wsl.yml
name: Test WSL Bridge
on: [push, pull_request]
jobs:
  test:
    runs-on: windows-latest
    steps:
      - uses: actions/checkout@v3
      - name: Test WSL Bridge
        run: |
          wsl ./scripts/test-connection.sh --full
```

### Scripts de Teste
```bash
# Teste rápido
./scripts/test-connection.sh -q && echo "✅ OK" || echo "❌ FAIL"

# Teste com timeout personalizado
./scripts/test-connection.sh -t 30

# Teste apenas HTTP
./scripts/test-connection.sh --server
```

## 📚 Referências Técnicas

### Como Funciona
1. **WSL Server Bind**: Servidor liga em `0.0.0.0:3000` (todas as interfaces)
2. **Windows Port Forward**: `netsh` redireciona `localhost:3000` → `WSL_IP:3000`
3. **Windows Firewall**: Regra permite tráfego inbound na porta
4. **Browser Access**: Windows browser acessa `localhost:3000` → redirecionado para WSL

### Comandos Técnicos Úteis
```bash
# WSL: Ver IP atual
ip route show default | awk '{print $3}'

# WSL: Ver portas em uso
ss -tlnp

# Windows: Ver redirecionamentos
netsh interface portproxy show v4tov4

# Windows: Ver regras firewall
Get-NetFirewallRule -DisplayName "WSL-Bridge-*"
```

## 🆘 Suporte

### Logs de Debug
- **WSL**: `~/.npm/_logs/` (npm logs)
- **Windows**: Event Viewer → Windows Logs → System
- **Scripts**: Output verboso com `-v` ou `-Verbose`

### Informações para Suporte
```bash
# Sistema
./scripts/start-server.sh -c

# Rede
./scripts/test-connection.sh --full

# Windows (PowerShell Admin)
.\scripts\setup-wsl-network.ps1 -Verbose
```

---

## ✅ Checklist de Verificação

- [ ] WSL Ubuntu instalado e funcionando
- [ ] Node.js e npm instalados no WSL
- [ ] PowerShell executado como Administrador
- [ ] Firewall Windows configurado
- [ ] Servidor WSL rodando em 0.0.0.0
- [ ] Redirecionamento de porta Windows configurado
- [ ] Aplicação acessível em http://localhost:3000

**🎉 Resultado esperado**: Aplicação web hospedada no WSL acessível no navegador Windows sem erros de conexão.