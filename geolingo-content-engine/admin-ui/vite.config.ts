import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Built files go into the Python package so FastAPI serves them at /admin/
export default defineConfig({
  plugins: [react()],
  base: '/admin/',
  build: { outDir: '../geolingo/admin_static', emptyOutDir: true },
  server: {
    proxy: { '/admin/v1': 'http://localhost:8000', '/v1': 'http://localhost:8000', '/media': 'http://localhost:8000' },
  },
})
