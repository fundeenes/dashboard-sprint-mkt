import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        // Puerto fijo para desarrollo local, independiente de la variable PORT
        // (que en producción usan Netlify/Dockploy para el propio servidor Express).
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
})
