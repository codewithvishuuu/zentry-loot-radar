import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Dev-only proxies. Production builds call the same upstream APIs through the
// public CORS bridge in src/services/lootApi.js.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/gamerpower': {
        target: 'https://www.gamerpower.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/gamerpower/, ''),
      },
      '/api/freetogame': {
        target: 'https://www.freetogame.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/freetogame/, ''),
      },
    },
  },
})
