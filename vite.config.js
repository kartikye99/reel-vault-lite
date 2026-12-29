import path from 'path';
import { pathToFileURL } from 'url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Mounts the single Vercel Serverless router (api/index.js) directly inside Vite dev server
 * so local dev matches production routing 1:1 on a single port.
 */
function singleServerlessDevPlugin() {
  const entry = path.resolve(process.cwd(), 'api/index.js');
  return {
    name: 'vercel-single-api-dev',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith('/api/')) return next();
        try {
          const mod = await import(`${pathToFileURL(entry).href}?t=${Date.now()}`);
          await mod.default(req, res);
        } catch (err) {
          console.error('[api-dev]', err);
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: false, error: { message: err.message || 'Server error' } }));
          }
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), singleServerlessDevPlugin()],
  server: {
    port: 5174,
  },
});
