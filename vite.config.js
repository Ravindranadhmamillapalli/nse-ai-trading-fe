import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const backend = process.env.VITE_PROXY_TARGET || 'http://localhost:8080'

const proxy = {
  '/api': {
    target: backend,
    changeOrigin: true,
    timeout: 60000,
    proxyTimeout: 60000,
  },
}

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy,
  },
  preview: {
    port: 4173,
    proxy,
  },
})
