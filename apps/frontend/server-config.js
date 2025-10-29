/**
 * WSL-Windows Network Bridge Configuration
 * Configuração para tornar o servidor acessível do Windows host
 */

import { defineConfig } from 'vite';

// Função para detectar porta disponível
async function findAvailablePort(startPort = 3000) {
  const net = await import('net');
  
  return new Promise((resolve) => {
    const server = net.createServer();
    server.listen(startPort, '0.0.0.0', () => {
      const port = server.address().port;
      server.close(() => resolve(port));
    });
    server.on('error', () => {
      resolve(findAvailablePort(startPort + 1));
    });
  });
}

// Configuração do servidor para WSL-Windows bridge
export const serverConfig = {
  host: '0.0.0.0', // Permite conexões externas
  port: process.env.PORT || 5173,
  strictPort: false, // Permite usar porta alternativa se ocupada
  
  // Configurações específicas para WSL
  hmr: {
    host: '0.0.0.0',
    port: process.env.HMR_PORT || 24678
  },
  
  // Headers CORS para desenvolvimento
  cors: {
    origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true
  },
  
  // Configuração de proxy se necessário
  proxy: {
    '/api': {
      target: process.env.BACKEND_URL || 'http://localhost:3001',
      changeOrigin: true,
      secure: false
    }
  }
};

// Função para obter IP do WSL
export async function getWSLIP() {
  const { exec } = await import('child_process');
  const { promisify } = await import('util');
  const execAsync = promisify(exec);
  
  try {
    // Tenta múltiplos métodos para obter o IP
    const methods = [
      "ip route show | grep -i default | awk '{ print $3}'",
      "cat /etc/resolv.conf | grep nameserver | awk '{print $2}'",
      "hostname -I | awk '{print $1}'"
    ];
    
    for (const method of methods) {
      try {
        const { stdout } = await execAsync(method);
        const ip = stdout.trim();
        if (ip && ip.match(/^\d+\.\d+\.\d+\.\d+$/)) {
          return ip;
        }
      } catch (error) {
        continue;
      }
    }
    
    return '172.20.10.2'; // Fallback comum do WSL
  } catch (error) {
    console.warn('Não foi possível detectar IP do WSL:', error.message);
    return '172.20.10.2';
  }
}

// Função para inicializar servidor com configuração WSL
export async function initializeWSLServer() {
  const port = await findAvailablePort(serverConfig.port);
  const wslIP = await getWSLIP();
  
  console.log('🚀 Configuração WSL-Windows Bridge:');
  console.log(`   WSL IP: ${wslIP}`);
  console.log(`   Porta: ${port}`);
  console.log(`   Host: ${serverConfig.host}`);
  console.log('');
  console.log('📋 URLs de Acesso:');
  console.log(`   Windows: http://localhost:${port}`);
  console.log(`   WSL:     http://${wslIP}:${port}`);
  console.log(`   Rede:    http://0.0.0.0:${port}`);
  console.log('');
  
  return { port, wslIP, config: { ...serverConfig, port } };
}

export default serverConfig;