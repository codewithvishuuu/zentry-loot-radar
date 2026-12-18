import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { createIgdbHandler } from './api/igdb.js'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const igdbHandler = createIgdbHandler({
    clientId: env.IGDB_CLIENT_ID,
    clientSecret: env.IGDB_CLIENT_SECRET,
  })

  return {
    plugins: [
      react(),
      {
        name: 'igdb-dev-api',
        configureServer(server) {
          server.middlewares.use('/api/igdb', (req, res) => {
            Promise.resolve(igdbHandler(req, res)).catch(() => {
              if (!res.headersSent) {
                res.statusCode = 500
                res.setHeader('Content-Type', 'application/json; charset=utf-8')
              }
              if (!res.writableEnded) {
                res.end(JSON.stringify({ error: 'IGDB proxy request failed.' }))
              }
            })
          })
        },
      },
    ],
  }
})
