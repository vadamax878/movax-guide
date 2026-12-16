import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { join, extname } from 'node:path';

const PORT = 3001;
const ROOT = join(process.cwd(), 'dist');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.webp': 'image/webp',
  '.map': 'application/json; charset=utf-8',
};

function serveFile(res, filePath, status = 200) {
  const ext = extname(filePath).toLowerCase();
  const type = MIME[ext] || 'application/octet-stream';
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-cache' });
  createReadStream(filePath).pipe(res);
}

const server = createServer((req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host}`);
  let filePath = join(ROOT, url.pathname.replace(/^\//, '') || 'index.html');

  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403); res.end('Forbidden'); return;
  }

  import('node:fs').then(({ stat }) => {
    stat(filePath, (err, stats) => {
      if (err || !stats.isFile()) {
        serveFile(res, join(ROOT, 'index.html'), 200);
        return;
      }
      serveFile(res, filePath);
    });
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`SPA server listening on http://0.0.0.0:${PORT}`);
});
