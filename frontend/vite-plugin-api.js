// runs the functions in api/ during `npm run dev`, the same way Vercel runs them when deployed:
// /api/stats -> api/stats.js, /api/admin/login -> api/admin/login.js
// (replaces the old local-only vite-plugin-admin.js)

import fs from 'node:fs'
import path from 'node:path'

export default function apiPlugin() {
  return {
    name: 'alterknitive-api',
    apply: 'serve',

    configureServer(server) {
      server.middlewares.use('/api', async (req, res, next) => {
        const { pathname } = new URL(req.url, 'http://localhost')
        const parts = pathname.split('/').filter(Boolean)
        // no "..", and nothing from the private _lib folder
        if (parts.some((p) => p === '..' || p.startsWith('_') || p.startsWith('.'))) {
          res.statusCode = 404
          return res.end()
        }

        const file = path.join(server.config.root, 'api', ...parts) + '.js'
        if (!fs.existsSync(file)) return next()

        try {
          const mod = await server.ssrLoadModule(file)
          await mod.default(req, res)
        } catch (err) {
          server.config.logger.error(err.stack || String(err))
          res.statusCode = 500
          res.end(JSON.stringify({ error: err.message }))
        }
      })
    },
  }
}