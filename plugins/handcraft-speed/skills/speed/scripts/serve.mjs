/* serve.mjs: a small server for a folder, so that a site that is not online yet can be measured. It squeezes text files, as a normal host does. */
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { gzipSync } from 'node:zlib';

const TYPE = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.otf': 'font/otf', '.mp4': 'video/mp4', '.webm': 'video/webm', '.xml': 'application/xml', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json', '.wasm': 'application/wasm' };
const isFile = (p) => existsSync(p) && statSync(p).isFile();

export function serve(folder) {
  const root = resolve(folder);
  const server = createServer((req, res) => {
    let path; try { path = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; }
    const base = normalize(join(root, path));
    if (base !== root && !base.startsWith(root + sep)) { res.writeHead(403).end(); return; }
    const file = [base, join(base, 'index.html'), `${base.replace(/[\\/]$/, '')}.html`].find(isFile);
    if (!file) { const own = join(root, '404.html'); res.writeHead(404, { 'content-type': 'text/html; charset=utf-8' }).end(isFile(own) ? readFileSync(own) : 'Not found'); return; }
    const type = TYPE[extname(file).toLowerCase()] || 'application/octet-stream', size = statSync(file).size;
    if (/^(text|application\/(json|xml|manifest))|svg/.test(type)) { res.writeHead(200, { 'content-type': type, 'content-encoding': 'gzip', 'cache-control': 'no-store' }).end(gzipSync(readFileSync(file))); return; }
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
    if (range) { const from = +range[1], to = Math.min(range[2] ? +range[2] : size - 1, size - 1); if (from > to) { res.writeHead(416, { 'content-range': `bytes */${size}` }).end(); return; } res.writeHead(206, { 'content-type': type, 'content-range': `bytes ${from}-${to}/${size}`, 'accept-ranges': 'bytes', 'content-length': to - from + 1 }); createReadStream(file, { start: from, end: to }).pipe(res); return; }
    res.writeHead(200, { 'content-type': type, 'content-length': size, 'accept-ranges': 'bytes', 'cache-control': 'no-store' }); createReadStream(file).pipe(res);
  });
  return new Promise((r, j) => { server.on('error', j); server.listen(0, '127.0.0.1', () => r({ address: `http://127.0.0.1:${server.address().port}/`, close: () => { server.closeAllConnections?.(); server.close(); } })); });
}
