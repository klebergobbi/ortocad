const http = require('http');
const fs = require('fs');
const path = require('path');

const server = http.createServer((req, res) => {
  console.log(`Request: ${req.method} ${req.url}`);
  
  if (req.url === '/' || req.url === '/index.html') {
    const indexPath = path.join(__dirname, 'apps/frontend/public/index.html');
    if (fs.existsSync(indexPath)) {
      const content = fs.readFileSync(indexPath, 'utf8');
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(content);
    } else {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(`
        <!DOCTYPE html>
        <html>
        <head><title>OrtoCAD Test</title></head>
        <body>
          <h1>🎉 OrtoCAD está funcionando!</h1>
          <p>Servidor de teste ativo na porta 3000</p>
          <p>Timestamp: ${new Date().toLocaleString()}</p>
        </body>
        </html>
      `);
    }
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
  }
});

server.listen(3000, '0.0.0.0', () => {
  console.log('🚀 Servidor de teste rodando na porta 3000');
  console.log('📍 Acesse: http://localhost:3000');
  console.log('🌐 IP WSL: http://172.24.181.59:3000');
});