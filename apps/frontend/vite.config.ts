import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  define: {
    global: 'globalThis',
  },
  server: {
    host: '0.0.0.0',
    port: parseInt(process.env.PORT || '3030'),
    strictPort: true,
    allowedHosts: [
      'localhost',
      '127.0.0.1',
      'https://7ab9-2804-1b3-3080-51cb-655a-e174-bf4c-6cdf.ngrok-free.app',
      '.ngrok-free.app',
      '.ngrok.io',
      'all'
    ],
    hmr: {
      host: 'localhost',
      port: parseInt(process.env.HMR_PORT || '24678')
    }
  },
  preview: {
    host: '0.0.0.0',
    port: parseInt(process.env.PORT || '3030'),
    strictPort: true
  }
})