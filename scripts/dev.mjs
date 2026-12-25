import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn, spawnSync } from 'node:child_process';
import { renderDashboardHtml } from './lib/render.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');

const host = process.env.HOST || '127.0.0.1';
const rawPort = Number.parseInt(process.env.PORT || '8000', 10);
const port = Number.isInteger(rawPort) && rawPort > 0 && rawPort < 65536 ? rawPort : 8000;

const mimeTypes = {
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};

function hasPhp() {
  const result = spawnSync('php', ['-v'], { stdio: 'ignore' });
  return result.status === 0;
}

function startPhpServer() {
  console.log(`Starting PHP dev server at http://${host}:${port} ...`);
  const child = spawn('php', ['-S', `${host}:${port}`, '-t', 'public'], {
    cwd: rootDir,
    stdio: 'inherit',
  });

  const stop = () => {
    if (!child.killed) {
      child.kill('SIGTERM');
    }
  };
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);

  child.on('exit', (code) => {
    process.exit(code ?? 0);
  });
}

function startNodePreviewServer() {
  console.log(
    'PHP CLI not found in PATH; starting Node.js preview server for public/ views.',
  );

  const server = http.createServer((req, res) => {
    const requestUrl = new URL(req.url || '/', `http://${host}:${port}`);
    const pathname = decodeURIComponent(requestUrl.pathname);

    if (pathname === '/' || pathname === '/index.php' || pathname === '/index.html') {
      try {
        const html = renderDashboardHtml(rootDir, { bundled: false });
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(html);
      } catch (error) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end(`Failed to render dashboard: ${error.message}`);
      }
      return;
    }

    const safePath = path.normalize(pathname).replace(/^(\.\.(\/|\\|$))+/, '');
    const filePath = path.resolve(publicDir, `.${safePath}`);

    if (!filePath.startsWith(publicDir + path.sep)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }

    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, {
        'Content-Type': mimeTypes[ext] || 'application/octet-stream',
      });
      fs.createReadStream(filePath).pipe(res);
      return;
    }

    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
  });

  server.listen(port, host, () => {
    console.log(`Preview server running at http://${host}:${port}`);
    console.log('Press Ctrl+C to stop.');
  });

  const stop = () => {
    server.close(() => process.exit(0));
  };
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}

if (hasPhp()) {
  startPhpServer();
} else {
  startNodePreviewServer();
}
