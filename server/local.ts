import fs from 'node:fs';
import path from 'node:path';
import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';
import { app as apiApp } from './app.js';
import { getDb } from './db.js';

const rootApp = new Hono();
rootApp.route('/', apiApp);

const distDir = path.resolve(process.cwd(), 'dist');

if (fs.existsSync(distDir) && process.env.NODE_ENV === 'production') {
  rootApp.use('/*', serveStatic({ root: './dist' }));
  rootApp.get('*', async (c) => {
    const html = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
    return c.html(html);
  });
}

const port = Number(process.env.PORT || 8787);

getDb()
  .then((db) => {
    serve({ fetch: rootApp.fetch, port }, (info) => {
      console.log(
        `[Sound Master API] Listening on http://127.0.0.1:${info.port} (DB: ${db.engine})`
      );
    });
  })
  .catch((err) => {
    console.error('[Sound Master API] Fatal DB init error:', err);
    process.exit(1);
  });
