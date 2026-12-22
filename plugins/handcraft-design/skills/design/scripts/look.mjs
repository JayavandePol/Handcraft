#!/usr/bin/env node
/*
 * look.mjs: opens the page in Chrome, photographs it and tests what only a
 * browser can know. Node 22+ and an installed Chrome, Edge or Chromium. No packages.
 *
 *   node look.mjs <file.html | folder | http://localhost...> [--out .look]
 *                 [--widths 320,390,820,1440] [--stops 7] [--root dir] [--quick]
 *
 * Writes <out>/sheet-<width>.jpg (the page at several scroll stops, in one picture)
 * and <out>/<width>-<stop>.jpg. Then prints FIX and LOOK lines; exit 1 on a FIX.
 * A folder or file is served on a local port for as long as the run lasts, from the
 * folder you are in when the page lies inside it (so ../../kit/ works), or from --root.
 * Contrast is measured on the pixels behind each text, at every stop, so text on a
 * picture counts too.
 * Other browser: CHROME_PATH=/path/to/browser
 */
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
import { inflateSync } from 'node:zlib';

const argv = process.argv.slice(2), opt = (n, d) => { const i = argv.indexOf(`--${n}`); return i < 0 ? d : argv[i + 1]; };
const target = argv.find((a, i) => !a.startsWith('--') && !/^--(out|widths|stops|root)$/.test(argv[i - 1] || ''));
if (!target) { console.error('Usage: node look.mjs <file | folder | url> [--out dir] [--widths 320,390,820,1440] [--stops 7] [--root dir] [--quick]'); process.exit(2); }
if (typeof WebSocket === 'undefined') { console.error(`look.mjs needs Node 22 or newer, this is ${process.version}.`); process.exit(2); }
const quick = argv.includes('--quick'), out = resolve(opt('out', '.look'));
const widths = opt('widths', quick ? '390,1440' : '320,390,820,1440').split(',').map(Number), stops = Math.max(1, Number(opt('stops', quick ? 4 : 7)));
mkdirSync(out, { recursive: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- local server ---------- */
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.glb': 'model/gltf-binary', '.mp4': 'video/mp4' };
let url = target, server;
if (!/^https?:/.test(target)) {
  const full = resolve(target); if (!existsSync(full)) { console.error(`Not found: ${full}`); process.exit(2); }
  const own = statSync(full).isDirectory() ? full : dirname(full), cwd = process.cwd(), dir = opt('root') ? resolve(opt('root')) : own === cwd || own.startsWith(cwd + sep) ? cwd : own;
  const first = relative(dir, own === full ? join(full, 'index.html') : full).split(sep).map(encodeURIComponent).join('/');
  server = createServer((q, r) => {
    const p = resolve(dir, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname)), f = existsSync(p) && statSync(p).isDirectory() ? join(p, 'index.html') : p;
    if ((f !== dir && !f.startsWith(dir + sep)) || !existsSync(f)) { r.writeHead(q.url === '/favicon.ico' ? 204 : 404); return r.end(); }
    r.writeHead(200, { 'content-type': (types[extname(f)] || 'application/octet-stream') + (/html|css|java|json|svg/.test(types[extname(f)] || '') ? '; charset=utf-8' : '') }); r.end(readFileSync(f));
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  url = `http://127.0.0.1:${server.address().port}/${first}`;
}

/* ---------- browser ---------- */
const env = process.env;
const exe = [env.CHROME_PATH, ...[env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA].filter(Boolean).flatMap((b) => [`${b}/Google/Chrome/Application/chrome.exe`, `${b}/Microsoft/Edge/Application/msedge.exe`]),
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/snap/bin/chromium'].find((p) => p && existsSync(p));
if (!exe) { console.error('No Chrome, Edge or Chromium found. Set CHROME_PATH.'); process.exit(2); }
const profile = mkdtempSync(join(tmpdir(), 'look-'));
const proc = spawn(exe, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--mute-audio', '--enable-unsafe-swiftshader', '--disable-extensions', ...(process.getuid?.() === 0 ? ['--no-sandbox'] : []), 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
let grumble = ''; proc.stderr.on('data', (d) => { grumble = (grumble + d).slice(-600); });
const finish = async (code) => { try { proc.kill(); } catch { /* gone already */ } server?.close(); await wait(300); try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* the system cleans its temp folder */ } process.exit(code); };
for (const e of ['uncaughtException', 'unhandledRejection']) process.on(e, (x) => { console.error(x?.message || x); finish(2); }); // never leave a browser or its profile behind
let port; for (let i = 0; i < 100 && !port; i++) { await wait(100); try { port = readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch { /* not ready */ } }
if (!port) { console.error(`The browser did not start: ${exe}\n${grumble.trim()}`); await finish(2); }
const page = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
let id = 0; const pending = new Map(), on = {};
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.j(new Error(m.error.message)) : p.r(m.result); } else on[m.method]?.(m.params); };
const send = (method, params = {}) => new Promise((r, j) => { pending.set(++id, { r, j }); ws.send(JSON.stringify({ id, method, params })); });
const run = async (fn, ...a) => { const r = await send('Runtime.evaluate', { expression: `(${fn})(${a.map((x) => JSON.stringify(x)).join(',')})`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
await Promise.all(['Page', 'Runtime', 'Network', 'Log'].map((d) => send(`${d}.enable`)));

const notes = new Map(); // text -> { level, widths }
const note = (level, text, w) => { const n = notes.get(text) || { level, at: new Set() }; if (w) n.at.add(w); notes.set(text, n); };
on['Runtime.exceptionThrown'] = (p) => note('FIX', `Script error: ${(p.exceptionDetails.exception?.description || p.exceptionDetails.text).split('\n')[0]}`);
on['Runtime.consoleAPICalled'] = (p) => { if (p.type === 'error') note('LOOK', `Console error: ${p.args.map((a) => a.value || a.description || '').join(' ').slice(0, 160)}`); };
on['Network.responseReceived'] = (p) => { if (p.response.status >= 400 && !/favicon/.test(p.response.url)) note('FIX', `${p.response.status} for ${p.response.url.slice(0, 120)}`); };
let bytes = 0; on['Network.loadingFinished'] = (p) => { bytes += p.encodedDataLength; };

const size = (w, h) => send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 700 });
const media = (calm) => send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: calm ? 'reduce' : 'no-preference' }] });
const open = async () => {
  let loaded; const done = new Promise((r) => { loaded = r; }); on['Page.loadEventFired'] = () => loaded();
  const r = await send('Page.navigate', { url }); if (r.errorText) { console.error(`Could not open ${url}: ${r.errorText}`); await finish(2); }
  await Promise.race([done, wait(20000)]);
};
const ready = () => run(async () => { await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 4000))]); const t = Date.now(); while (Date.now() - t < 8000 && document.querySelector('[data-stage="poster"]')) { const el = document.querySelector('[data-stage="poster"]').getBoundingClientRect(); if (el.top > innerHeight * 2) break; await new Promise((r) => setTimeout(r, 150)); } await new Promise((r) => setTimeout(r, 700)); });
const shot = async (clip, format = 'jpeg') => Buffer.from((await send('Page.captureScreenshot', { format, ...(format === 'jpeg' ? { quality: 82 } : {}), ...(clip ? { clip: { ...clip, scale: 1 } } : {}) })).data, 'base64');

/* just enough PNG to ask: is anything drawn here, and what lies behind this text? */
const decode = (png) => {
  let o = 8, w = 0, h = 0, ch = 3; const idat = [];
  while (o < png.length) { const n = png.readUInt32BE(o), t = png.toString('latin1', o + 4, o + 8), d = png.subarray(o + 8, o + 8 + n); if (t === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ch = d[9] === 6 ? 4 : 3; } if (t === 'IDAT') idat.push(d); o += 12 + n; }
  const raw = inflateSync(Buffer.concat(idat)), st = w * ch; let prev = Buffer.alloc(st); const data = Buffer.alloc(st * h);
  for (let y = 0; y < h; y++) { const f = raw[y * (st + 1)], row = Buffer.from(raw.subarray(y * (st + 1) + 1, (y + 1) * (st + 1)));
    for (let x = 0; x < st; x++) { const a = x >= ch ? row[x - ch] : 0, b = prev[x], c = x >= ch ? prev[x - ch] : 0; let p = 0; if (f === 1) p = a; else if (f === 2) p = b; else if (f === 3) p = (a + b) >> 1; else if (f === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); p = pa <= pb && pa <= pc ? a : pb <= pc ? b : c; } row[x] = (row[x] + p) & 255; }
    row.copy(data, y * st); prev = row; }
  return { w, h, ch, data };
};
const spread = (png) => {
  const { w, h, ch, data } = decode(png), seen = new Map(); let count = 0;
  for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) { const i = (y * w + x) * ch, k = (data[i] >> 4) << 8 | (data[i + 1] >> 4) << 4 | data[i + 2] >> 4; seen.set(k, (seen.get(k) || 0) + 1); count++; }
  return { colours: seen.size, top: Math.max(...seen.values()) / count };
};
/* contrast: hide the letters, look at what is behind them, and take the worst tenth */
const lum = (r, g, b) => { const [x, y, z] = [r, g, b].map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * x + 0.7152 * y + 0.0722 * z; };
const behind = async (w) => {
  const list = await run(texts); if (!list.length) return;
  await run(() => { const s = document.createElement('style'); s.id = 'look-bare'; s.textContent = '*,*::before,*::after{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;text-decoration-color:transparent!important;transition:none!important}'; document.head.append(s); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); });
  const { w: pw, h: ph, ch, data } = decode(await shot(null, 'png'));
  await run(async () => { const s = document.getElementById('look-bare'); s.textContent = '*,*::before,*::after{transition:none!important}'; const next = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); await next(); s.remove(); await next(); }); // put back at once, not faded in
  for (const t of list) {
    const L = lum(...t.color), all = [];
    for (const b of t.boxes) for (let y = Math.max(0, b[1] | 0); y < Math.min(ph, b[3]); y += 3) for (let x = Math.max(0, b[0] | 0); x < Math.min(pw, b[2]); x += 3) { const i = (y * pw + x) * ch, B = lum(data[i], data[i + 1], data[i + 2]); all.push((Math.max(L, B) + 0.05) / (Math.min(L, B) + 0.05)); }
    if (all.length < 12) continue; all.sort((a, b) => a - b); const worst = all[Math.floor(all.length * 0.1)];
    if (worst < t.need) note(worst < t.need * 0.72 ? 'FIX' : 'LOOK', `Contrast falls to ${worst.toFixed(1)}:1, needs ${t.need}: ${t.name}`, w);
  }
};

/* ---------- what runs inside the page ---------- */
const audit = (phone) => {
  const out = [], say = (l, t) => out.push([l, t]), vw = document.documentElement.clientWidth;
  const name = (e) => { const t = (e.innerText || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 36); return `<${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}${typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/)[0] : ''}>${t ? ` "${t}"` : ''}`; };
  const seen = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.display !== 'none' && !e.closest('[aria-hidden="true"], [inert], .sr-only, .skip, [hidden], noscript'); };
  const clipped = (e) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (/auto|scroll|hidden|clip/.test(getComputedStyle(p).overflowX)) return true; return false; };

  // sideways scroll
  const de = document.documentElement; const wide = Math.max(de.scrollWidth, document.body.scrollWidth) - vw;
  const off = [...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > vw + 1.5 || r.left < -1.5) && seen(e) && !clipped(e) && getComputedStyle(e).position !== 'fixed'; });
  if (wide > 1) say('FIX', `The page scrolls sideways by ${wide}px${off[0] ? `, because of ${name(off[0])}` : ''}`);
  else for (const e of off.filter((x) => /^(H\d|P|LI|A|BUTTON|LABEL|TD|SPAN)$/.test(x.tagName) && x.innerText?.trim()).slice(0, 3)) say('FIX', `Cut off at the edge of the screen: ${name(e)}`);
  for (const e of document.querySelectorAll('h1,h2,h3,button,a,p,td,label')) if (seen(e) && e.scrollWidth > e.clientWidth + 3 && e.clientWidth > 0 && /hidden|clip/.test(getComputedStyle(e).overflowX) && getComputedStyle(e).textOverflow !== 'ellipsis') say('FIX', `Text is cut off inside ${name(e)}`);

  // the first screen
  const h1 = document.querySelector('h1');
  if (h1) {
    const r = h1.getBoundingClientRect(), lh = parseFloat(getComputedStyle(h1).lineHeight) || parseFloat(getComputedStyle(h1).fontSize) * 1.1, top = r.top + scrollY, lines = Math.round(r.height / lh);
    if (top > innerHeight) say('LOOK', 'The h1 is not on the first screen'); else if (top + r.height > innerHeight + 4) say('FIX', `The h1 does not fit on the first screen (${Math.round(top + r.height - innerHeight)}px too low)`);
    if (lines > (phone ? 5 : 4)) say('LOOK', `The h1 takes ${lines} lines. Make it shorter or smaller`);
    const act = [...document.querySelectorAll('main a, main button')].find((e) => seen(e) && e.getBoundingClientRect().height >= 36);
    if (act && act.getBoundingClientRect().bottom + scrollY > innerHeight) say(phone ? 'LOOK' : 'FIX', `The first action ${name(act)} is below the first screen`);
  }

  // small type
  const bad = new Set();
  for (const e of document.querySelectorAll('body *')) { if (![...e.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim()) || !seen(e) || e.closest('svg, option, script, style')) continue; const fs = parseFloat(getComputedStyle(e).fontSize); if (fs < 12) bad.add(`Text of ${fs}px is too small: ${name(e)}`); }
  bad.forEach((t) => say('FIX', t));

  // text over text; a scene keeps texts in one place and fades them, so only what shows counts
  const shown = (e) => { let o = 1; for (let p = e; p && o > 0.1; p = p.parentElement) o *= +getComputedStyle(p).opacity; return o > 0.1; };
  const heads = [...document.querySelectorAll('h1,h2,h3,p,a,button,li')].filter((e) => seen(e) && shown(e) && e.innerText?.trim() && ![...e.children].some((c) => /^(H\d|P|A|BUTTON|LI|UL)$/.test(c.tagName)));
  const boxes = heads.map((e) => { const g = document.createRange(); g.selectNodeContents(e); const r = g.getBoundingClientRect(); return { e, r }; }).filter((b) => b.r.width && b.r.top < innerHeight && b.r.bottom > 0);
  let laps = 0; for (let i = 0; i < boxes.length && laps < 3; i++) for (let j = i + 1; j < boxes.length && laps < 3; j++) { const a = boxes[i].r, b = boxes[j].r, w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (w > 8 && h > Math.max(8, Math.min(a.height, b.height) * 0.3) && !boxes[i].e.contains(boxes[j].e) && !boxes[j].e.contains(boxes[i].e) && !boxes[i].e.closest('[style*="fixed"], header, nav') && !boxes[j].e.closest('header, nav')) { laps++; say('LOOK', `Text over text: ${name(boxes[i].e)} and ${name(boxes[j].e)}`); } }

  // fingers
  if (phone) { const small = [...document.querySelectorAll('a,button,input:not([type=hidden]),select,[role=button]')].filter((e) => seen(e) && !(e.tagName === 'A' && getComputedStyle(e).display === 'inline')).map((e) => ({ e, r: ((/^(radio|checkbox)$/.test(e.type) && e.closest('label')) || e).getBoundingClientRect() })).filter(({ r }) => r.height < 44 || r.width < 24);
    const tiny = small.filter(({ r }) => r.height < 24); tiny.slice(0, 3).forEach(({ e, r }) => say('FIX', `Too small to tap, ${Math.round(r.width)}×${Math.round(r.height)}: ${name(e)}`)); if (small.length > tiny.length) say('LOOK', `${small.length - tiny.length} controls are lower than 44px, first: ${name(small.find((s) => !tiny.includes(s)).e)}`); }

  for (const i of document.images) if (i.complete && !i.naturalWidth && i.src) say('FIX', `Picture does not load: ${i.src.slice(-60)}`);
  return out;
};
const texts = () => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 1; const cx = cv.getContext('2d', { willReadFrequently: true });
  const px = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); return [...cx.getImageData(0, 0, 1, 1).data]; };
  const out = [];
  for (const e of document.querySelectorAll('body *')) {
    const words = [...e.childNodes].filter((n) => n.nodeType === 3 && n.nodeValue.trim()); if (!words.length || e.closest('svg, option, script, style, noscript, .sr-only, .skip, [aria-hidden="true"], [inert], :disabled, [aria-disabled="true"]')) continue;
    const s = getComputedStyle(e); if (s.visibility === 'hidden') continue; let see = 1; for (let p = e; p; p = p.parentElement) see *= +getComputedStyle(p).opacity; if (see < 0.9 || /text/.test(s.backgroundClip || s.webkitBackgroundClip)) continue; // letters filled with a picture are judged by eye
    let L = 0, T = 0, R = innerWidth, B = innerHeight; for (let p = e; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p); if (/hidden|clip|auto|scroll/.test(o.overflowX + o.overflowY)) { const c = p.getBoundingClientRect(); L = Math.max(L, c.left); T = Math.max(T, c.top); R = Math.min(R, c.right); B = Math.min(B, c.bottom); } }
    // only the part of a line that is really on top counts: a sticky column or a header may cover the rest
    const top = (x, y) => { if (y < T || y >= B || x < L || x >= R) return false; const hit = document.elementFromPoint(x, y); return !hit || hit === e || e.contains(hit) || hit.contains(e) || (s.pointerEvents === 'none' && !hit.closest('header')); };
    const mine = (r) => { const n = Math.max(1, Math.min(16, Math.round(r.width / 14))), c = r.width / n, out = []; for (let k = 0; k < n; k++) { const a = r.left + k * c, b = a + c; if ([a + 1, b - 1].every((x) => [0.15, 0.5, 0.85].every((q) => top(x, r.top + r.height * q)))) out.push([a, r.top + r.height * 0.15, b, r.top + r.height * 0.85]); } return out; };
    const g = document.createRange(), boxes = words.flatMap((n) => { g.selectNodeContents(n); return [...g.getClientRects()]; }).filter((r) => r.width > 4 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth).flatMap(mine);
    if (!boxes.length) continue; const f = parseFloat(s.fontSize), t = e.innerText.trim().replace(/\s+/g, ' ').slice(0, 36);
    if (t) out.push({ name: `<${e.tagName.toLowerCase()}> "${t}"`, color: px(s.color).slice(0, 3), need: f >= 24 || (f >= 18.66 && +s.fontWeight >= 700) ? 3 : 4.5, boxes });
  }
  return out;
};
/* links that the wide menu has and the narrow one loses, also after opening its button */
const links = async () => {
  const top = document.querySelector('header, .top, [role=banner]'); if (!top) return null;
  const see = () => [...top.querySelectorAll('a[href]')].filter((a) => { const r = a.getBoundingClientRect(), s = getComputedStyle(a); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && r.right > 0 && r.left < innerWidth; }).map((a) => a.getAttribute('href'));
  const first = see(), b = [...top.querySelectorAll('button, summary')].find((e) => e.getBoundingClientRect().width > 1); if (!b) return first;
  b.click(); await new Promise((r) => setTimeout(r, 900)); const open = see(); b.click(); await new Promise((r) => setTimeout(r, 700)); return [...new Set([...first, ...open])];
};
const measure = () => { const sizes = new Set(); let words = 0; for (const e of document.querySelectorAll('main *, footer *')) { const t = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.nodeValue.trim()).join(' ').trim(); if (!t || e.closest('script, style, noscript, svg, .sr-only') || !e.getClientRects().length) continue; words += t.split(/\s+/).length; sizes.add(Math.round(parseFloat(getComputedStyle(e).fontSize))); } return { words: Math.round(words / (document.documentElement.scrollHeight / innerHeight)), sizes: sizes.size, held: !!document.querySelector('.hold'), screens: +(document.documentElement.scrollHeight / innerHeight).toFixed(1) }; };
const loops = () => { const inf = document.getAnimations().filter((a) => a.effect?.getTiming().iterations === Infinity && a.playState === 'running'); return { n: inf.length, names: [...new Set(inf.map((a) => a.animationName || 'script'))].slice(0, 4), pause: !!document.querySelector('[data-marquee-pause],[data-stage-pause],[data-pause]') }; };
const visibleText = () => { let n = 0; for (const e of document.querySelectorAll('main *, body > section *, footer *')) { if (e.closest('[aria-hidden="true"], .sr-only, noscript')) continue; const s = getComputedStyle(e); if (s.visibility === 'hidden' || +s.opacity < 0.1) continue; for (const t of e.childNodes) if (t.nodeType === 3) n += t.nodeValue.trim().length; } return n; };

/* ---------- the run ---------- */
const sheets = [], menus = new Map(); let page1;
let withScript = 0;
for (const w of widths) {
  const phone = w < 700, h = phone ? 844 : w < 1100 ? 1100 : 900;
  await media(false); await size(w, h); bytes = 0; await open(); await ready();
  const add = (list) => list.forEach(([l, t]) => note(l, t, w));
  add(await run(audit, phone));
  const height = await run(() => document.documentElement.scrollHeight), frames = [];
  for (let i = 0; i < stops; i++) {
    const y = Math.round((height - h) * (stops === 1 ? 0 : i / (stops - 1)));
    await run(async (to) => { const from = scrollY; for (let k = 1; k <= 12; k++) { scrollTo({ top: from + (to - from) * (k / 12), behavior: 'instant' }); await new Promise((r) => requestAnimationFrame(r)); } await new Promise((r) => setTimeout(r, 900)); }, y);
    await behind(w); const f = await shot(); frames.push(f); writeFileSync(join(out, `${w}-${i + 1}.jpg`), f);
    if (i) add((await run(audit, phone)).filter(([, t]) => /over text/.test(t)));
    if (height <= h + 4) break;
  }
  // stages: drawn, and not an empty box
  const stages = await run(() => [...document.querySelectorAll('[data-stage]')].map((s, i) => { const r = s.getBoundingClientRect(); return { i, id: s.id || `stage ${i + 1}`, state: s.dataset.stage, x: r.left, y: r.top + scrollY, w: r.width, h: r.height }; }));
  for (const s of stages) {
    if (s.state === 'failed') { note('FIX', `3D "${s.id}" failed to start; the still is showing`, w); continue; }
    if (s.w < 20 || s.h < 20) { note('FIX', `3D "${s.id}" has no size (${Math.round(s.w)}×${Math.round(s.h)})`, w); continue; }
    const y = Math.max(0, Math.min(s.y + Math.min(s.h, h) / 2 - h / 2, height - h)); await run(async (t) => { scrollTo({ top: t, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 1100)); }, y);
    if (await run((i) => document.querySelectorAll('[data-stage]')[i].dataset.stage, s.i) === 'poster') note('LOOK', `3D "${s.id}" was still loading after scrolling to it`, w);
    const box = await run((i) => { const r = document.querySelectorAll('[data-stage]')[i].getBoundingClientRect(); return { x: Math.max(0, r.left) + scrollX, y: Math.max(0, r.top) + scrollY, width: Math.min(r.right, innerWidth) - Math.max(0, r.left), height: Math.min(r.bottom, innerHeight) - Math.max(0, r.top) }; }, s.i);
    if (box.width > 8 && box.height > 8) { const v = spread(await shot(box, 'png')); if (v.colours < 6 || v.top > 0.985) note('FIX', `3D "${s.id}" looks empty: ${Math.round(v.top * 100)}% of it is one colour`, w); }
  }
  menus.set(w, await run(links));
  if (w === widths.at(-1)) {
    page1 = await run(measure);
    withScript = await run(visibleText);
    const l = await run(loops); if (l.n && !l.pause) note('FIX', `Something moves for ever (${l.names.join(', ')}) without a pause button`);
    const fps = await run(async () => { scrollTo({ top: 0, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 400)); const t = [], end = document.documentElement.scrollHeight - innerHeight; let last = performance.now(); for (let i = 0; i < 90; i++) { scrollTo({ top: end * (i / 90), behavior: 'instant' }); await new Promise((r) => requestAnimationFrame(r)); const n = performance.now(); t.push(n - last); last = n; } t.sort((a, b) => a - b); return { mid: t[45], slow: t[85] }; });
    if (fps.mid > 24) note('LOOK', `Scrolling is heavy here: ${Math.round(fps.mid)}ms per frame (16 is smooth). Software rendering can cause this; test on a real phone`);
    const cls = await run(async () => new Promise((r) => { let s = 0; try { new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) s += e.value; })).observe({ type: 'layout-shift', buffered: true }); } catch { /* not supported */ } setTimeout(() => r(s), 200); })); if (cls > 0.1) note('LOOK', `The layout jumps while loading (CLS ${cls.toFixed(2)}, aim for under 0.1)`);
    if (bytes > 4e6) note('LOOK', `The page loads ${(bytes / 1e6).toFixed(1)} MB`);
  }
  sheets.push({ w, h, frames });
}
if (!quick) {
  const w = widths.at(-1);
  await size(w, 900); await media(true); await open(); await ready(); // the version without movement
  const l = await run(loops); if (l.n) note('FIX', `Still moving with reduced motion on: ${l.names.join(', ')}`);
  const t = await run(visibleText); if (t < withScript * 0.9) note('FIX', `With reduced motion ${100 - Math.round(t / withScript * 100)}% of the text is hidden`);
  writeFileSync(join(out, 'calm.jpg'), await shot());
  await media(false); await send('Emulation.setScriptExecutionDisabled', { value: true }); await open(); await wait(900); // without script
  writeFileSync(join(out, 'no-script.jpg'), await shot());
  await send('Emulation.setScriptExecutionDisabled', { value: false });
  const bare = await run(visibleText); if (bare < withScript * 0.8) note('FIX', `Without script ${100 - Math.round(bare / withScript * 100)}% of the text is missing`);
}
const full = menus.get(widths.at(-1)); if (full) for (const [w, got] of menus) { const lost = full.filter((h) => !got?.includes(h)); if (lost.length) note(lost.every((h) => h.startsWith('#')) ? 'LOOK' : 'FIX', `The menu loses ${lost.length} of its ${full.length} links: ${lost.slice(0, 5).join('  ')}`, w); }
if (page1.held && page1.words > 120) note('LOOK', `${page1.words} words per screen. The directed pages this skill measures itself against have 23 to 115`);
/* one picture per width, so a whole page costs one look */
for (const s of sheets) {
  const cols = s.w < 700 ? Math.min(s.frames.length, 7) : Math.min(s.frames.length, 3), cw = s.w < 700 ? 260 : 640, ch = Math.round(cw * s.h / s.w), rows = Math.ceil(s.frames.length / cols), W = cols * (cw + 10) + 10, H = rows * (ch + 10) + 10;
  await size(W, H); await send('Page.navigate', { url: 'about:blank' }); await wait(150);
  await run((list, c, w2) => { document.body.style.cssText = `margin:10px;background:#777;display:grid;gap:10px;grid-template-columns:repeat(${c},${w2}px)`; return Promise.all(list.map((b) => { const i = new Image(); i.style.width = '100%'; i.src = `data:image/jpeg;base64,${b}`; document.body.append(i); return i.decode(); })).then(() => 1); }, s.frames.map((f) => f.toString('base64')), cols, cw);
  writeFileSync(join(out, `sheet-${s.w}.jpg`), await shot());
}
const list = [...notes].sort((a, b) => (a[1].level === b[1].level ? 0 : a[1].level === 'FIX' ? -1 : 1));
for (const [t, n] of list) console.log(`${n.level.padEnd(5)} ${t}${n.at.size && n.at.size < widths.length ? `  [${[...n.at].join(', ')}px]` : ''}`);
const fix = list.filter(([, n]) => n.level === 'FIX').length;
console.log(`${list.length ? '\n' : ''}${page1.screens} screens, ${page1.words} words per screen, ${page1.sizes} sizes of type\n${fix} to fix, ${list.length - fix} to look at.\nNow look at: ${sheets.map((s) => join(out, `sheet-${s.w}.jpg`)).join('  ')}`);
await finish(fix ? 1 : 0);
