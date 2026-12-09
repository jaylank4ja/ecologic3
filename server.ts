import express from 'express';
import path from 'path';
import fs from 'fs';
import { apiRouter } from './src/server-app';

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;
  const isCompiledBundle = typeof __filename !== 'undefined' && __filename.endsWith('.cjs');
  const isProduction = process.env.NODE_ENV === 'production' || isCompiledBundle;

  app.use(express.json());

  // Lightweight health check endpoint for container startup probes
  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  // Logging middleware
  app.use((req, _res, next) => {
    if (!isProduction) {
      try {
        const logMsg = `[${new Date().toISOString()}] ${req.method} ${req.url}\n`;
        fs.appendFileSync(path.join(process.cwd(), 'server.log'), logMsg, 'utf8');
      } catch {
        // ignore log errors
      }
    }
    if (req.url.startsWith('/api')) {
      console.log(`[API REQUEST] ${req.method} ${req.url}`);
    }
    next();
  });

  // Mount the shared API router
  app.use('/api', apiRouter);

  // Vite middleware for development; static SPA assets in production
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const resolvedDir = typeof __dirname !== 'undefined' ? __dirname : process.cwd();
    const distPath = path.basename(resolvedDir) === 'dist'
      ? resolvedDir
      : path.join(process.cwd(), 'dist');

    console.log(`[PRODUCTION] Serving static assets from distPath: ${distPath}`);
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
