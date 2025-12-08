import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from "path"

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  // Adicione estas configurações:
  base: '/',
  server: {
    port: 5173,
    host: true,
    // Esta configuração é CRÍTICA para SPA com React Router
    fs: {
      strict: false,
    },
    // Headers para prevenir cache em desenvolvimento
    headers: {
      'Cache-Control': 'no-store',
    },
  },
  preview: {
    port: 5173,
  },
  build: {
    // Configuração de build para SPA
    rollupOptions: {
      input: {
        main: './index.html',
      },
    },
    outDir: 'dist',
    // Gera assets com nomes estáticos
    assetsDir: 'assets',
    // Não divide chunks para facilitar o deploy
    chunkSizeWarningLimit: 1600,
  },
  // Otimizações para SPA
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom'],
    exclude: [],
  },
})