import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Lokalno, /api ide na produkcionu Netlify funkciju (prava baza).
    proxy: {
      '/api': { target: 'https://zapisnik.itliganis.rs', changeOrigin: true },
    },
  },
})
