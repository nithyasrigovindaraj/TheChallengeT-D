import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createUnifiedApiMiddleware } from './src/services/unifiedServerApi.mjs';

// Load local .env automatically if present (cloud hosts inject env vars directly)
function loadLocalEnv() {
  const envPath = path.resolve(process.cwd(), '.env');
  const loaded = {};
  if (!fs.existsSync(envPath)) return loaded;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq > 0) {
      const key = trimmed.slice(0, eq).trim();
      const val = trimmed.slice(eq + 1).trim();
      loaded[key] = val;
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  }
  return loaded;
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2'
};

const env = loadLocalEnv();
const apiHandler = createUnifiedApiMiddleware(env);
const distDir = path.resolve(process.cwd(), 'dist');
const port = Number(process.env.PORT) || 3000;

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  // 1. Handle unified backend API routes (/api/*)
  if (urlPath.startsWith('/api/')) {
    await apiHandler(req, res);
    return;
  }

  // 2. Serve compiled React SPA from dist/
  if (!fs.existsSync(distDir)) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'text/plain');
    res.end('dist/ not found. Run "npm run build" first.');
    return;
  }

  const safeRel = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, '');
  let filePath = path.join(distDir, safeRel === '/' || safeRel === '\\' ? 'index.html' : safeRel);

  // SPA fallback for client routes
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(distDir, 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  res.statusCode = 200;
  res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
  fs.createReadStream(filePath).pipe(res);
});

server.listen(port, '0.0.0.0', () => {
  console.log(`Socrates Craft unified app (Frontend + API) listening on http://0.0.0.0:${port}`);
});

