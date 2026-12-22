/* site.mjs: reads a whole site, from a folder on disk or from a live address, for the other scripts. Node 22, no packages. */
import { createServer } from 'node:http';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join, relative, resolve, sep } from 'node:path';

const TYPES = { '.html': 'text/html', '.htm': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.xml': 'application/xml', '.txt': 'text/plain', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.pdf': 'application/pdf', '.mp4': 'video/mp4', '.glb': 'model/gltf-binary' };
const SKIP = /^(node_modules|\..*|__pycache__)$/;

/* ---- a folder becomes a small website: /about finds about.html or about/index.html, as most hosts do ---- */
export function files(dir, at = dir) {
  return readdirSync(at, { withFileTypes: true }).filter((e) => !SKIP.test(e.name)).flatMap((e) => (e.isDirectory() ? files(dir, join(at, e.name)) : [relative(dir, join(at, e.name)).split(sep).join('/')]));
}
export async function serve(dir) {
  const find = (path) => {
    const p = resolve(dir, '.' + path); if (p !== dir && !p.startsWith(dir + sep)) return null;
    return [p, p + '.html', join(p, 'index.html')].find((f) => existsSync(f) && statSync(f).isFile()) || null;
  };
  const server = createServer((q, r) => {
    let path = '/'; try { path = decodeURIComponent(new URL(q.url, 'http://x').pathname); } catch { /* a broken address is a 404 */ path = '/\0'; }
    const f = path.includes('\0') ? null : find(path), own = join(dir, '404.html');
    if (!f) { r.writeHead(404, { 'content-type': 'text/html; charset=utf-8' }); return r.end(existsSync(own) ? readFileSync(own) : ''); }
    const t = TYPES[extname(f).toLowerCase()] || 'application/octet-stream';
    r.writeHead(200, { 'content-type': /^text|json|xml/.test(t) ? `${t}; charset=utf-8` : t, 'content-length': statSync(f).size }); r.end(q.method === 'HEAD' ? undefined : readFileSync(f));
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  return { origin: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}

/* ---- the address or folder somebody typed ---- */
export async function openSite(target) {
  if (/^https?:\/\//i.test(target)) { const u = new URL(target); return { live: true, origin: u.origin, start: u.href, close() {} }; }
  const dir = resolve(target); if (!existsSync(dir)) throw new Error(`Not found: ${dir}`);
  const root = statSync(dir).isDirectory() ? dir : resolve(dir, '..'), s = await serve(root);
  return { live: false, dir: root, origin: s.origin, start: s.origin + '/' + (root === dir ? '' : relative(root, dir)), close: s.close, files: files(root) };
}

const AGENT = 'Mozilla/5.0 (compatible; site-check)';
export async function get(url, { method = 'GET', redirect = 'manual', ms = 20000 } = {}) {
  try {
    const r = await fetch(url, { method, redirect, headers: { 'user-agent': AGENT, accept: '*/*' }, signal: AbortSignal.timeout(ms) });
    return { status: r.status, headers: r.headers, url: r.url || url, to: r.headers.get('location') ? new URL(r.headers.get('location'), url).href : null, body: method === 'HEAD' ? null : Buffer.from(await r.arrayBuffer()) };
  } catch (e) { return { status: 0, headers: new Headers(), url, to: null, body: null, error: e.cause?.code || e.name }; }
}
/* follows redirects one by one, so the steps can be shown */
export async function follow(url, max = 8) {
  const steps = []; let r = await get(url);
  while (r.status >= 300 && r.status < 400 && r.to && steps.length < max) { steps.push({ status: r.status, from: url, to: r.to }); url = r.to; r = await get(url); }
  return { ...r, url, steps };
}

/* ---- reading html ---- */
export const text = (s) => s.replace(/<(script|style|template|noscript|svg)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', bdquo: '„', laquo: '«', raquo: '»', ndash: '–', mdash: '—', hellip: '…', shy: '', euro: '€', sect: '§', copy: '©', eacute: 'é', egrave: 'è', ecirc: 'ê', euml: 'ë', agrave: 'à', acirc: 'â', ccedil: 'ç', ocirc: 'ô', icirc: 'î', iuml: 'ï', ucirc: 'û', ugrave: 'ù', auml: 'ä', ouml: 'ö', uuml: 'ü', Auml: 'Ä', Ouml: 'Ö', Uuml: 'Ü', Eacute: 'É', Agrave: 'À', szlig: 'ß', oelig: 'œ', thinsp: ' ', ensp: ' ', emsp: ' ' };
export const decode = (s) => s.replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (m, d, x, n) => (d || x ? String.fromCodePoint(Math.min(0x10ffff, parseInt(d || x, d ? 10 : 16))) : NAMED[n] ?? m));
export function attrs(tag) {
  const o = {}; for (const m of tag.replace(/^<[\w-]+/, '').matchAll(/([^\s=>"'/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) o[m[1].toLowerCase()] ??= decode(m[2] ?? m[3] ?? m[4] ?? '');
  return o;
}
export const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b(?:"[^"]*"|'[^']*'|[^>"'])*>`, 'gi'))].map((m) => ({ at: m.index, end: m.index + m[0].length, raw: m[0], ...{ a: attrs(m[0]) } }));

/* ---- every page: what the sitemap names, what lies in the folder, and what the pages link to ---- */
export async function crawl(site, max = 80) {
  const key = (u) => { const x = new URL(u); return x.origin + x.pathname.replace(/\/index\.html?$/, '/').replace(/\.html?$/, '') + x.search; };
  const queue = [], seen = new Set(), pages = [], links = [];
  const add = (u, from) => { let x; try { x = new URL(u, from || site.start); } catch { return; } x.hash = ''; if (x.origin !== site.origin || seen.has(key(x.href))) return; seen.add(key(x.href)); queue.push(x.href); };
  add(site.start);
  const maps = await sitemap(site);
  for (const u of maps.urls) { try { const x = new URL(u); add(site.origin + x.pathname + x.search); } catch { /* reported by check */ } }
  for (const f of site.files || []) if (/\.html?$/i.test(f) && !/^404\.html?$/.test(f)) add('/' + f.split('/').map(encodeURIComponent).join('/'));
  while (queue.length && pages.length < max) {
    await Promise.all(queue.splice(0, Math.min(4, max - pages.length)).map(async (url) => {
      const r = await follow(url), kind = r.headers.get('content-type') || '';
      if (new URL(r.url).origin !== site.origin) return;
      if (r.steps.length) { if (pages.some((p) => key(p.url) === key(r.url)) || (seen.has(key(r.url)) && key(r.url) !== key(url))) return; seen.add(key(r.url)); }
      if (r.status !== 200 || !/html/.test(kind)) return;
      const raw = r.body.toString('utf8'), html = raw.replace(/<!--[\s\S]*?-->/g, (m) => ' '.repeat(m.length));
      const body = html.replace(/<(script|style|template)\b[^>]*>[\s\S]*?<\/\1>/gi, (m) => ' '.repeat(m.length));
      const page = { url: r.url, path: decodeURI(new URL(r.url).pathname) + new URL(r.url).search, headers: r.headers, raw, html, body, size: r.body.length };
      pages.push(page);
      for (const t of tags(body, 'a')) { const h = t.a.href; if (h == null || /^(mailto:|tel:|javascript:|sms:|data:|whatsapp:)/i.test(h)) continue; let x; try { x = new URL(h, r.url); } catch { continue; } links.push({ from: page.path, href: h, url: x.href }); if (x.origin === site.origin && !/\.(pdf|zip|jpe?g|png|webp|avif|gif|svg|mp4|ics|vcf|docx?|xlsx?)$/i.test(x.pathname)) add(x.href); }
    }));
  }
  pages.sort((a, b) => a.path.length - b.path.length || a.path.localeCompare(b.path));
  return { pages, links, more: queue.length, sitemap: maps };
}

export async function sitemap(site) {
  const robots = await get(site.origin + '/robots.txt'), rtext = robots.status === 200 && !/html/.test(robots.headers.get('content-type') || '') ? robots.body.toString('utf8') : null;
  const named = [...(rtext || '').matchAll(/^\s*sitemap:\s*(\S+)/gim)].map((m) => m[1]);
  const todo = (named.length ? named : ['/sitemap.xml', '/sitemap_index.xml', '/sitemap-index.xml']).map((u) => { try { const x = new URL(u, site.origin); return site.origin + x.pathname + x.search; } catch { return null; } }).filter(Boolean), urls = [], found = [];
  for (let i = 0; i < todo.length && i < 20; i++) {
    const r = await follow(todo[i]); if (r.status !== 200 || !/<(urlset|sitemapindex)\b/i.test(r.body.toString('utf8', 0, 3000))) continue;
    const xml = r.body.toString('utf8'); found.push(new URL(todo[i]).pathname);
    const locs = [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)].map((m) => decode(m[1]));
    if (/<sitemapindex\b/i.test(xml)) for (const l of locs) { try { const x = new URL(l); todo.push(site.origin + x.pathname + x.search); } catch { /* skip */ } } else urls.push(...locs);
  }
  return { robots: rtext, named, found, urls };
}
