import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    outDir: 'dist-saas',
    rollupOptions: {
      input: path.resolve(__dirname, 'index-saas.html')
    }
  },
  server: {
    port: 3030,
    host: true
  }
})