#!/bin/bash

# WSL-Windows Connection Test Script
# Script para testar conectividade completa WSL-Windows bridge
# ./scripts/test-connection.sh

set -e

# Configurações padrão
DEFAULT_PORT=5173
DEFAULT_HOST="localhost"
DEFAULT_TIMEOUT=10

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
PURPLE='\033[0;35m'
NC='\033[0m' # No Color

# Funções de output colorido
log_info() { echo -e "${CYAN}ℹ️  $1${NC}"; }
log_success() { echo -e "${GREEN}✅ $1${NC}"; }
log_warning() { echo -e "${YELLOW}⚠️  $1${NC}"; }
log_error() { echo -e "${RED}❌ $1${NC}"; }
log_test() { echo -e "${PURPLE}🧪 $1${NC}"; }

# Contadores de teste
TESTS_TOTAL=0
TESTS_PASSED=0
TESTS_FAILED=0

# Função para incrementar testes
test_start() {
    ((TESTS_TOTAL++))
    log_test "$1"
}

test_pass() {
    ((TESTS_PASSED++))
    log_success "$1"
}

test_fail() {
    ((TESTS_FAILED++))
    log_error "$1"
}

# Função de ajuda
show_help() {
    echo "WSL-Windows Connection Test"
    echo "=========================="
    echo ""
    echo "Uso: $0 [opções]"
    echo ""
    echo "Opções:"
    echo "  -p, --port PORT       Porta para testar (padrão: $DEFAULT_PORT)"
    echo "  -h, --host HOST       Host para testar (padrão: $DEFAULT_HOST)"
    echo "  -t, --timeout SEC     Timeout em segundos (padrão: $DEFAULT_TIMEOUT)"
    echo "  -v, --verbose         Output verboso"
    echo "  -q, --quiet           Output mínimo"
    echo "  --full               Teste completo (todas as verificações)"
    echo "  --network            Apenas testes de rede"
    echo "  --server             Apenas testes de servidor"
    echo "  --help               Mostrar esta ajuda"
    echo ""
    echo "Exemplos:"
    echo "  $0                   # Teste básico porta 3000"
    echo "  $0 -p 8080           # Testar porta 8080"
    echo "  $0 --full            # Teste completo"
    echo "  $0 --network         # Apenas rede"
}

# Parsing de argumentos
PORT=$DEFAULT_PORT
HOST=$DEFAULT_HOST
TIMEOUT=$DEFAULT_TIMEOUT
VERBOSE=false
QUIET=false
TEST_MODE="basic"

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
        -t|--timeout)
            TIMEOUT="$2"
            shift 2
            ;;
        -v|--verbose)
            VERBOSE=true
            shift
            ;;
        -q|--quiet)
            QUIET=true
            shift
            ;;
        --full)
            TEST_MODE="full"
            shift
            ;;
        --network)
            TEST_MODE="network"
            shift
            ;;
        --server)
            TEST_MODE="server"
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

# Função para obter IP do WSL
get_wsl_ip() {
    local wsl_ip=""
    
    # Método 1: Route padrão
    wsl_ip=$(ip route show default 2>/dev/null | awk '{print $3}' | head -1 2>/dev/null || true)
    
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

# Função para testar conectividade TCP
test_tcp_connection() {
    local host=$1
    local port=$2
    local timeout=${3:-$TIMEOUT}
    
    if command -v nc >/dev/null 2>&1; then
        timeout $timeout nc -z $host $port >/dev/null 2>&1
    elif command -v telnet >/dev/null 2>&1; then
        echo "quit" | timeout $timeout telnet $host $port >/dev/null 2>&1
    else
        # Fallback usando bash
        timeout $timeout bash -c "</dev/tcp/$host/$port" >/dev/null 2>&1
    fi
}

# Função para testar HTTP
test_http_connection() {
    local url=$1
    local timeout=${2:-$TIMEOUT}
    
    if command -v curl >/dev/null 2>&1; then
        curl -s --connect-timeout $timeout --max-time $timeout "$url" >/dev/null 2>&1
    elif command -v wget >/dev/null 2>&1; then
        wget -q --timeout=$timeout --tries=1 "$url" -O /dev/null >/dev/null 2>&1
    else
        return 1
    fi
}

# Função para obter informações de porta
get_port_info() {
    local port=$1
    
    if command -v lsof >/dev/null 2>&1; then
        lsof -i :$port 2>/dev/null || true
    elif command -v netstat >/dev/null 2>&1; then
        netstat -tlnp 2>/dev/null | grep ":$port " || true
    elif command -v ss >/dev/null 2>&1; then
        ss -tlnp 2>/dev/null | grep ":$port " || true
    fi
}

# Testes básicos de sistema
test_system_info() {
    if [[ "$TEST_MODE" == "network" ]]; then
        return 0
    fi
    
    test_start "Verificando informações do sistema"
    
    # WSL Detection
    if [[ -f /proc/version ]] && (grep -q Microsoft /proc/version 2>/dev/null || grep -q microsoft /proc/version 2>/dev/null); then
        test_pass "Sistema WSL detectado"
    else
        test_warning "Sistema pode não ser WSL"
    fi
    
    # Ferramentas de rede
    local net_tools=0
    if command -v nc >/dev/null 2>&1; then ((net_tools++)); fi
    if command -v curl >/dev/null 2>&1; then ((net_tools++)); fi
    if command -v wget >/dev/null 2>&1; then ((net_tools++)); fi
    if command -v lsof >/dev/null 2>&1; then ((net_tools++)); fi
    
    if [[ $net_tools -ge 2 ]]; then
        test_pass "Ferramentas de rede disponíveis ($net_tools/4)"
    else
        test_warning "Poucas ferramentas de rede disponíveis ($net_tools/4)"
    fi
}

# Testes de configuração de rede
test_network_config() {
    if [[ "$TEST_MODE" == "server" ]]; then
        return 0
    fi
    
    test_start "Testando configuração de rede"
    
    # IP do WSL
    local wsl_ip=$(get_wsl_ip)
    if [[ -n "$wsl_ip" && "$wsl_ip" =~ ^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
        test_pass "WSL IP: $wsl_ip"
    else
        test_fail "Não foi possível obter IP do WSL válido"
    fi
    
    # Conectividade local
    test_start "Testando conectividade local"
    if ping -c 1 -W 2 127.0.0.1 >/dev/null 2>&1; then
        test_pass "Localhost (127.0.0.1) acessível"
    else
        test_fail "Localhost não acessível"
    fi
    
    # Conectividade com WSL IP
    if [[ -n "$wsl_ip" ]]; then
        test_start "Testando conectividade WSL IP"
        if ping -c 1 -W 2 $wsl_ip >/dev/null 2>&1; then
            test_pass "WSL IP ($wsl_ip) acessível"
        else
            test_warning "WSL IP ($wsl_ip) não responsivo"
        fi
    fi
}

# Testes de porta
test_port_connectivity() {
    test_start "Testando conectividade da porta $PORT"
    
    # Informações da porta
    local port_info=$(get_port_info $PORT)
    if [[ -n "$port_info" ]]; then
        test_pass "Processo encontrado na porta $PORT"
        if [[ "$VERBOSE" == true ]]; then
            echo "$port_info"
        fi
    else
        test_fail "Nenhum processo na porta $PORT"
        return 1
    fi
    
    # Teste TCP localhost
    test_start "Testando TCP localhost:$PORT"
    if test_tcp_connection localhost $PORT; then
        test_pass "TCP localhost:$PORT OK"
    else
        test_fail "TCP localhost:$PORT falhou"
    fi
    
    # Teste TCP 127.0.0.1
    test_start "Testando TCP 127.0.0.1:$PORT"
    if test_tcp_connection 127.0.0.1 $PORT; then
        test_pass "TCP 127.0.0.1:$PORT OK"
    else
        test_fail "TCP 127.0.0.1:$PORT falhou"
    fi
    
    # Teste TCP 0.0.0.0 (se possível)
    test_start "Testando TCP 0.0.0.0:$PORT"
    if test_tcp_connection 0.0.0.0 $PORT; then
        test_pass "TCP 0.0.0.0:$PORT OK"
    else
        test_warning "TCP 0.0.0.0:$PORT não acessível (pode ser normal)"
    fi
    
    # Teste WSL IP
    local wsl_ip=$(get_wsl_ip)
    if [[ -n "$wsl_ip" ]]; then
        test_start "Testando TCP $wsl_ip:$PORT"
        if test_tcp_connection $wsl_ip $PORT; then
            test_pass "TCP $wsl_ip:$PORT OK"
        else
            test_warning "TCP $wsl_ip:$PORT falhou"
        fi
    fi
}

# Testes HTTP/HTTPS
test_http_connectivity() {
    if [[ "$TEST_MODE" == "network" ]]; then
        return 0
    fi
    
    # URLs para testar
    local urls=(
        "http://localhost:$PORT"
        "http://127.0.0.1:$PORT"
    )
    
    local wsl_ip=$(get_wsl_ip)
    if [[ -n "$wsl_ip" ]]; then
        urls+=("http://$wsl_ip:$PORT")
    fi
    
    for url in "${urls[@]}"; do
        test_start "Testando HTTP: $url"
        if test_http_connection "$url"; then
            test_pass "HTTP $url OK"
        else
            test_fail "HTTP $url falhou"
        fi
    done
}

# Testes avançados
test_advanced_checks() {
    if [[ "$TEST_MODE" != "full" ]]; then
        return 0
    fi
    
    test_start "Verificações avançadas"
    
    # Verificar se servidor está respondendo corretamente
    local response_code=""
    if command -v curl >/dev/null 2>&1; then
        response_code=$(curl -s -o /dev/null -w "%{http_code}" --connect-timeout $TIMEOUT "http://localhost:$PORT" 2>/dev/null || true)
        if [[ "$response_code" =~ ^[2-3][0-9][0-9]$ ]]; then
            test_pass "Servidor respondendo com código $response_code"
        elif [[ -n "$response_code" ]]; then
            test_warning "Servidor respondendo com código $response_code"
        else
            test_fail "Servidor não está respondendo"
        fi
    fi
    
    # Verificar latência
    if command -v curl >/dev/null 2>&1; then
        local response_time=$(curl -s -o /dev/null -w "%{time_total}" --connect-timeout $TIMEOUT "http://localhost:$PORT" 2>/dev/null || echo "999")
        if [[ $(echo "$response_time < 1.0" | bc -l 2>/dev/null || echo 0) -eq 1 ]]; then
            test_pass "Latência OK (${response_time}s)"
        elif [[ $(echo "$response_time < 5.0" | bc -l 2>/dev/null || echo 0) -eq 1 ]]; then
            test_warning "Latência alta (${response_time}s)"
        else
            test_fail "Latência muito alta ou timeout (${response_time}s)"
        fi
    fi
}

# Função para mostrar resumo
show_summary() {
    echo ""
    echo "📊 Resumo dos Testes"
    echo "==================="
    echo "  Total:    $TESTS_TOTAL"
    echo "  Passou:   $TESTS_PASSED"
    echo "  Falhou:   $TESTS_FAILED"
    echo ""
    
    local success_rate=0
    if [[ $TESTS_TOTAL -gt 0 ]]; then
        success_rate=$((TESTS_PASSED * 100 / TESTS_TOTAL))
    fi
    
    if [[ $TESTS_FAILED -eq 0 ]]; then
        log_success "Todos os testes passaram! ✨"
        echo ""
        log_info "🎉 Servidor acessível em:"
        echo "   http://localhost:$PORT"
        local wsl_ip=$(get_wsl_ip)
        if [[ -n "$wsl_ip" ]]; then
            echo "   http://$wsl_ip:$PORT"
        fi
    elif [[ $success_rate -ge 80 ]]; then
        log_warning "Testes majoritariamente bem-sucedidos ($success_rate%)"
        echo ""
        log_info "💡 Servidor provavelmente acessível, mas verifique os avisos"
    else
        log_error "Muitos testes falharam ($success_rate% sucesso)"
        echo ""
        log_error "🔧 Soluções sugeridas:"
        echo "   1. Verifique se o servidor está rodando: ./scripts/start-server.sh -c"
        echo "   2. Configure o Windows: ./scripts/setup-wsl-network.ps1 (PowerShell Admin)"
        echo "   3. Teste conectividade: ./scripts/test-connection.sh --network"
    fi
}

# Função principal
main() {
    if [[ "$QUIET" != true ]]; then
        echo ""
        echo "🧪 WSL-Windows Connection Test"
        echo "=============================="
        echo ""
        log_info "Configuração:"
        echo "  🔌 Porta: $PORT"
        echo "  🖥️  Host: $HOST"
        echo "  ⏱️  Timeout: ${TIMEOUT}s"
        echo "  🧪 Modo: $TEST_MODE"
        echo ""
    fi
    
    # Executar testes baseado no modo
    test_system_info
    test_network_config
    test_port_connectivity
    test_http_connectivity
    test_advanced_checks
    
    # Mostrar resumo
    if [[ "$QUIET" != true ]]; then
        show_summary
    fi
    
    # Exit code baseado nos resultados
    if [[ $TESTS_FAILED -eq 0 ]]; then
        exit 0
    elif [[ $TESTS_PASSED -gt $TESTS_FAILED ]]; then
        exit 1
    else
        exit 2
    fi
}

# Executar função principal
main "$@"