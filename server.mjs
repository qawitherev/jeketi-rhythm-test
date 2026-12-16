#!/usr/bin/env node
// Zero-dependency local server for the reconstructed JEKETI RHYTHM build.
// It serves the app at /game, supports byte ranges for OGG playback, and
// provides the same-origin /api/time endpoint expected by clock.js.

import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.join(here, 'app');
const args = process.argv.slice(2);
const argValue = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const port = Number(argValue('--port', process.env.PORT || '4173'));
const host = argValue('--host', '127.0.0.1');
const quiet = args.includes('--quiet');
const verbose = args.includes('--verbose');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.ogg': 'audio/ogg',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.otf': 'font/otf',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

function log(...parts) {
  if (!quiet) console.log(...parts);
}

function sendJson(res, status, body) {
  const data = Buffer.from(JSON.stringify(body));
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': data.length,
    'Cache-Control': 'no-store',
  });
  res.end(data);
}

function routeToFile(pathname) {
  if (pathname === '/game' || pathname === '/game.html' || pathname === '/index.html') {
    return path.join(appRoot, 'game.html');
  }
  let rel;
  try {
    rel = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  rel = rel.replace(/^\/+/, '');
  const target = path.resolve(appRoot, rel);
  if (target !== appRoot && !target.startsWith(appRoot + path.sep)) return null;
  return target;
}

const server = http.createServer((req, res) => {
  const started = performance.now();
  res.on('finish', () => {
    if (verbose) log(`${res.statusCode} ${req.method} ${req.url} ${(performance.now() - started).toFixed(1)}ms`);
  });

  let url;
  try {
    url = new URL(req.url || '/', `http://${req.headers.host || `${host}:${port}`}`);
  } catch {
    res.writeHead(400).end('Bad request');
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end('Method not allowed');
    return;
  }

  if (url.pathname === '/api/time') {
    sendJson(res, 200, { t: Date.now(), source: 'local-server' });
    return;
  }
  if (url.pathname === '/cdn-cgi/trace') {
    const body = Buffer.from(`ts=${Date.now() / 1000}\nloc=local\n`);
    res.writeHead(200, {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Length': body.length,
      'Cache-Control': 'no-store',
    });
    res.end(req.method === 'HEAD' ? undefined : body);
    return;
  }
  if (url.pathname === '/__health') {
    sendJson(res, 200, { ok: true, app: 'jeketi-rhythm-local', port, root: appRoot });
    return;
  }
  if (url.pathname === '/') {
    res.writeHead(302, { Location: `/game?v=1.0${url.searchParams.has('nosw') ? '&nosw' : ''}` });
    res.end();
    return;
  }
  if (url.pathname === '/game/') {
    res.writeHead(307, { Location: `/game${url.search}` });
    res.end();
    return;
  }

  const target = routeToFile(url.pathname);
  if (!target || !fs.existsSync(target) || !fs.statSync(target).isFile()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found');
    return;
  }

  const stat = fs.statSync(target);
  const etag = `"${stat.size.toString(16)}-${Math.trunc(stat.mtimeMs).toString(16)}"`;
  const headers = {
    'Content-Type': MIME[path.extname(target).toLowerCase()] || 'application/octet-stream',
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'no-cache',
    ETag: etag,
  };

  if (req.headers['if-none-match'] === etag) {
    res.writeHead(304, headers);
    res.end();
    return;
  }

  const range = req.headers.range;
  if (range) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(String(range).trim());
    if (!m || (m[1] === '' && m[2] === '')) {
      res.writeHead(416, { ...headers, 'Content-Range': `bytes */${stat.size}` });
      res.end();
      return;
    }
    let start;
    let end;
    if (m[1] === '') {
      const suffix = Number(m[2]);
      start = Math.max(0, stat.size - suffix);
      end = stat.size - 1;
    } else {
      start = Number(m[1]);
      end = m[2] === '' ? stat.size - 1 : Math.min(Number(m[2]), stat.size - 1);
    }
    if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start > end || start >= stat.size) {
      res.writeHead(416, { ...headers, 'Content-Range': `bytes */${stat.size}` });
      res.end();
      return;
    }
    headers['Content-Range'] = `bytes ${start}-${end}/${stat.size}`;
    headers['Content-Length'] = end - start + 1;
    res.writeHead(206, headers);
    if (req.method === 'HEAD') res.end();
    else fs.createReadStream(target, { start, end }).pipe(res);
    return;
  }

  headers['Content-Length'] = stat.size;
  res.writeHead(200, headers);
  if (req.method === 'HEAD') res.end();
  else fs.createReadStream(target).pipe(res);
});

server.on('error', (err) => {
  console.error(err.code === 'EADDRINUSE' ? `Port ${port} is already in use. Try --port 4174.` : err);
  process.exit(1);
});
server.listen(port, host, () => {
  console.log(`JEKETI RHYTHM (local reverse-engineered build)`);
  console.log(`  http://${host}:${port}/game?v=1.0`);
  console.log(`  http://${host}:${port}/game?v=1.0&nosw  (no service worker / no background cache)`);
  console.log(`  serving ${appRoot}`);
});

function close() {
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 1000).unref();
}
process.on('SIGINT', close);
process.on('SIGTERM', close);
