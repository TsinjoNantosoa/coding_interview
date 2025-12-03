import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        // Allow overriding backend URL via BACKEND_URL env var when starting Vite
        target: process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 5000}`,
        changeOrigin: true
      }
    }
  }
})
