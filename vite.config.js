import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',   // expõe para fora da máquina
    port: 5173,        // porta padrão do Vite
    allowedHosts: [/\.pinggy\.link$/]
    cors: true,         // libera CORS
    origin: '*'         // desativa checagem rígida de origem
  }
})
