import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Lightweight local Vercel Serverless emulator for `npm run dev`
 * Runs every /api/*.js handler inside the single Vite dev server (no second terminal needed!).
 */
function vercelApiDevPlugin() {
  const apiRoot = path.resolve(process.cwd(), 'api');

  function matchApiFile(pathname) {
    const clean = pathname.replace(/^\/api\/?/, '').replace(/\/+$/, '');
    const parts = clean ? clean.split('/') : [];

    // 1. Exact file match: /api/create-order -> api/create-order.js
    const exact = path.join(apiRoot, ...parts) + '.js';
    if (parts.length && fs.existsSync(exact)) return { file: exact, query: {} };

    // 2. Index match: /api/products -> api/products/index.js
    const idx = path.join(apiRoot, ...parts, 'index.js');
    if (fs.existsSync(idx)) return { file: idx, query: {} };

    // 3. Single dynamic segment match: /api/products/my-slug -> api/products/[slug].js
    if (parts.length >= 2) {
      const parent = path.join(apiRoot, ...parts.slice(0, -1));
      if (fs.existsSync(parent) && fs.statSync(parent).isDirectory()) {
        const dynamicEntry = fs.readdirSync(parent).find((f) => /^\[.+\]\.js$/.test(f));
        if (dynamicEntry) {
          const paramName = dynamicEntry.slice(1, -4);
          return {
            file: path.join(parent, dynamicEntry),
            query: { [paramName]: decodeURIComponent(parts[parts.length - 1]) },
          };
        }
      }
    }
    return null;
  }

  return {
    name: 'vercel-api-dev',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith('/api/')) return next();

        const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
        const match = matchApiFile(urlObj.pathname);
        if (!match) {
          res.statusCode = 404;
          res.setHeader('Content-Type', 'application/json');
          return res.end(JSON.stringify({ success: false, error: { message: 'API route not found' } }));
        }

        // Populate Vercel-compatible req.query & res.status().json()
        const query = { ...match.query };
        for (const [k, v] of urlObj.searchParams.entries()) query[k] = v;
        req.query = query;

        res.status = (code) => {
          res.statusCode = code;
          return res;
        };
        res.json = (data) => {
          if (!res.headersSent) res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(data));
          return res;
        };

        try {
          const mod = await import(`${pathToFileURL(match.file).href}?t=${fs.statSync(match.file).mtimeMs}`);
          const handler = mod.default;
          await handler(req, res);
        } catch (err) {
          console.error(`[api-dev] ${req.method} ${urlObj.pathname}:`, err);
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
  plugins: [react(), vercelApiDevPlugin()],
  server: {
    port: 5174,
  },
});
