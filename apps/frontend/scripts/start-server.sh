#!/bin/bash

# WSL Server Startup Script
# Script para inicializar servidor com configuração WSL-Windows bridge
# ./scripts/start-server.sh

set -e

# Configurações padrão
DEFAULT_PORT=5173
DEFAULT_HOST="0.0.0.0"
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Funções de output colorido
log_info() { echo -e "${CYAN}ℹ️  $1${NC}"; }
log_success() { echo -e "${GREEN}✅ $1${NC}"; }
log_warning() { echo -e "${YELLOW}⚠️  $1${NC}"; }
log_error() { echo -e "${RED}❌ $1${NC}"; }

# Função de ajuda
show_help() {
    echo "WSL-Windows Bridge Server Startup"
    echo "=================================="
    echo ""
    echo "Uso: $0 [opções]"
    echo ""
    echo "Opções:"
    echo "  -p, --port PORT     Porta do servidor (padrão: $DEFAULT_PORT)"
    echo "  -h, --host HOST     Host do servidor (padrão: $DEFAULT_HOST)"
    echo "  -d, --dev           Modo desenvolvimento (default)"
    echo "  -b, --build         Build para produção antes de iniciar"
    echo "  -c, --check         Apenas verificar configuração"
    echo "  -k, --kill          Matar processos na porta"
    echo "  -v, --verbose       Output verboso"
    echo "  --help              Mostrar esta ajuda"
    echo ""
    echo "Exemplos:"
    echo "  $0                  # Iniciar servidor padrão"
    echo "  $0 -p 8080          # Usar porta 8080"
    echo "  $0 -k -p 3000       # Matar processo na porta 3000 e iniciar"
    echo "  $0 -c               # Apenas verificar configuração"
}

# Parsing de argumentos
PORT=$DEFAULT_PORT
HOST=$DEFAULT_HOST
MODE="dev"
BUILD_FIRST=false
CHECK_ONLY=false
KILL_PROCESS=false
VERBOSE=false

while [[ $# -gt 0 ]]; do
    case $1 in
        -p|--port)
            PORT="$2"
            shift 2
            ;;
        -h|--host)
            HOST="$2"
            shift 2
            ;;
        -d|--dev)
            MODE="dev"
            shift
            ;;
        -b|--build)
            BUILD_FIRST=true
            shift
            ;;
        -c|--check)
            CHECK_ONLY=true
            shift
            ;;
        -k|--kill)
            KILL_PROCESS=true
            shift
            ;;
        -v|--verbose)
            VERBOSE=true
            shift
            ;;
        --help)
            show_help
            exit 0
            ;;
        *)
            log_error "Opção desconhecida: $1"
            show_help
            exit 1
            ;;
    esac
done

# Função para verificar se porta está em uso
check_port() {
    local port=$1
    if command -v lsof >/dev/null 2>&1; then
        lsof -i :$port >/dev/null 2>&1
    elif command -v netstat >/dev/null 2>&1; then
        netstat -ln | grep ":$port " >/dev/null 2>&1
    elif command -v ss >/dev/null 2>&1; then
        ss -ln | grep ":$port " >/dev/null 2>&1
    else
        # Fallback: tentar conectar
        timeout 1 bash -c "</dev/tcp/localhost/$port" >/dev/null 2>&1
    fi
}

# Função para matar processo na porta
kill_port_process() {
    local port=$1
    log_info "Procurando processos na porta $port..."
    
    if command -v lsof >/dev/null 2>&1; then
        local pids=$(lsof -ti :$port 2>/dev/null || true)
        if [[ -n "$pids" ]]; then
            log_warning "Matando processos: $pids"
            echo $pids | xargs kill -9 2>/dev/null || true
            sleep 2
        else
            log_info "Nenhum processo encontrado na porta $port"
        fi
    else
        log_warning "lsof não disponível, não é possível matar processos automaticamente"
    fi
}

# Função para encontrar porta disponível
find_available_port() {
    local start_port=$1
    local port=$start_port
    
    while check_port $port; do
        ((port++))
        if [[ $port -gt 65535 ]]; then
            log_error "Nenhuma porta disponível encontrada"
            exit 1
        fi
    done
    
    echo $port
}

# Função para obter IP do WSL
get_wsl_ip() {
    local wsl_ip=""
    
    # Método 1: Route padrão
    if [[ -z "$wsl_ip" ]]; then
        wsl_ip=$(ip route show default 2>/dev/null | awk '{print $3}' | head -1 2>/dev/null || true)
    fi
    
    # Método 2: resolv.conf
    if [[ -z "$wsl_ip" ]]; then
        wsl_ip=$(grep nameserver /etc/resolv.conf 2>/dev/null | awk '{print $2}' | head -1 2>/dev/null || true)
    fi
    
    # Método 3: hostname -I
    if [[ -z "$wsl_ip" ]]; then
        wsl_ip=$(hostname -I 2>/dev/null | awk '{print $1}' 2>/dev/null || true)
    fi
    
    # Fallback
    if [[ -z "$wsl_ip" ]]; then
        wsl_ip="172.20.10.2"
    fi
    
    echo $wsl_ip
}

# Função para verificar dependências
check_dependencies() {
    log_info "Verificando dependências..."
    
    # Verificar Node.js
    if ! command -v node >/dev/null 2>&1; then
        log_error "Node.js não encontrado"
        exit 1
    fi
    local node_version=$(node --version)
    log_success "Node.js: $node_version"
    
    # Verificar npm
    if ! command -v npm >/dev/null 2>&1; then
        log_error "npm não encontrado"
        exit 1
    fi
    local npm_version=$(npm --version)
    log_success "npm: v$npm_version"
    
    # Verificar package.json
    if [[ ! -f "$PROJECT_ROOT/package.json" ]]; then
        log_error "package.json não encontrado em $PROJECT_ROOT"
        exit 1
    fi
    log_success "package.json encontrado"
    
    # Verificar node_modules
    if [[ ! -d "$PROJECT_ROOT/node_modules" ]]; then
        log_warning "node_modules não encontrado, executando npm install..."
        cd "$PROJECT_ROOT"
        npm install
    fi
    log_success "Dependências verificadas"
}

# Função para exibir informações do sistema
show_system_info() {
    log_info "Informações do Sistema:"
    echo "  📁 Diretório: $PROJECT_ROOT"
    echo "  🖥️  Host: $HOST"
    echo "  🔌 Porta: $PORT"
    echo "  🌐 WSL IP: $(get_wsl_ip)"
    echo "  ⚙️  Modo: $MODE"
    
    if [[ "$VERBOSE" == true ]]; then
        echo ""
        log_info "Informações Detalhadas:"
        echo "  🐧 Distribuição: $(lsb_release -d 2>/dev/null | cut -f2 || uname -s)"
        echo "  🐚 Shell: $SHELL"
        echo "  📝 Node: $(node --version)"
        echo "  📦 npm: v$(npm --version)"
        echo "  🔧 Arquitetura: $(uname -m)"
    fi
}

# Função para verificar configuração de rede
check_network_config() {
    log_info "Verificando configuração de rede..."
    
    local wsl_ip=$(get_wsl_ip)
    log_success "WSL IP: $wsl_ip"
    
    # Verificar se pode fazer bind no host especificado
    if [[ "$HOST" != "0.0.0.0" && "$HOST" != "localhost" && "$HOST" != "127.0.0.1" ]]; then
        if ! ip addr show | grep -q "$HOST"; then
            log_warning "Host $HOST pode não estar disponível neste sistema"
        fi
    fi
    
    # Verificar conectividade externa (opcional)
    if command -v ping >/dev/null 2>&1; then
        if ping -c 1 -W 2 8.8.8.8 >/dev/null 2>&1; then
            log_success "Conectividade externa disponível"
        else
            log_warning "Conectividade externa limitada"
        fi
    fi
}

# Função para iniciar servidor
start_server() {
    log_info "Inicializando servidor..."
    
    cd "$PROJECT_ROOT"
    
    # Configurar variáveis de ambiente
    export HOST="$HOST"
    export PORT="$PORT"
    export NODE_ENV="${NODE_ENV:-development}"
    
    if [[ "$MODE" == "dev" ]]; then
        log_info "Iniciando servidor de desenvolvimento..."
        if [[ "$BUILD_FIRST" == true ]]; then
            log_info "Executando build primeiro..."
            npm run build
        fi
        
        # Tentar usar Vite com configuração personalizada
        if [[ -f "vite.config.js" || -f "vite.config.ts" ]]; then
            npm run dev -- --host "$HOST" --port "$PORT"
        else
            npm run dev
        fi
    else
        log_info "Iniciando servidor de produção..."
        if [[ "$BUILD_FIRST" == true ]]; then
            npm run build
        fi
        npm run preview -- --host "$HOST" --port "$PORT"
    fi
}

# Função principal
main() {
    echo ""
    echo "🚀 WSL-Windows Bridge Server"
    echo "============================="
    echo ""
    
    # Verificar se está rodando no WSL
    if [[ ! -f /proc/version ]] || ! grep -q Microsoft /proc/version 2>/dev/null; then
        if [[ ! -f /proc/version ]] || ! grep -q microsoft /proc/version 2>/dev/null; then
            log_warning "Este script foi projetado para WSL"
        fi
    fi
    
    # Matar processo se solicitado
    if [[ "$KILL_PROCESS" == true ]]; then
        kill_port_process $PORT
    fi
    
    # Verificar se porta está em uso
    if check_port $PORT; then
        if [[ "$KILL_PROCESS" != true ]]; then
            log_warning "Porta $PORT está em uso"
            local new_port=$(find_available_port $((PORT + 1)))
            log_info "Usando porta alternativa: $new_port"
            PORT=$new_port
        fi
    fi
    
    # Mostrar informações do sistema
    show_system_info
    echo ""
    
    # Verificações
    check_dependencies
    check_network_config
    
    # Se apenas verificação, sair aqui
    if [[ "$CHECK_ONLY" == true ]]; then
        log_success "Verificação completa - configuração OK!"
        echo ""
        log_info "Para iniciar o servidor execute: $0"
        exit 0
    fi
    
    echo ""
    log_info "📋 URLs de Acesso Configuradas:"
    echo "   🖥️  Windows: http://localhost:$PORT"
    echo "   🐧 WSL:     http://$(get_wsl_ip):$PORT"
    echo "   🌐 Rede:    http://$HOST:$PORT"
    echo ""
    
    log_warning "⚡ Certifique-se de que configurou o Windows usando:"
    log_warning "   PowerShell (Admin): .\\scripts\\setup-wsl-network.ps1"
    echo ""
    
    # Iniciar servidor
    start_server
}

# Trap para cleanup
cleanup() {
    log_info "Finalizando servidor..."
    exit 0
}

trap cleanup SIGINT SIGTERM

# Executar função principal
main "$@"