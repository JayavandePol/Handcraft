#!/usr/bin/env node
/*
 * visit.mjs: visits one website the way a stranger does and brings back proof. collect.mjs calls it
 * for every site. The same script as in handcraft-review, with --clean. Node 22 and an
 * installed Chrome, Edge or Chromium, no packages. It clicks nothing, accepts no cookies and
 * sends no form.
 *
 *   node visit.mjs <https://address | folder | file.html> [more pages] [--out .review]
 *                  [--pages 5] [--hide "css, css"] [--links 60] [--fast]
 *
 * Without more pages it picks them from the menu: prices, products, about, contact.
 * --hide takes a cookie notice out of the long pictures; the first screen keeps it, because
 * that is what a visitor gets. --fast skips the slow-phone measurement and the link check.
 *
 * --clean takes the best-known cookie notices out of all pictures, so that sites can be compared.
 * Nothing is accepted: the notice is only not drawn.
 *
 * Writes <out>/site.json (everything measured, every element with its place),
 *        <out>/<page>-<width>-first.jpg   what is there before scrolling
 *        <out>/<page>-<width>.jpg         the whole page
 *        <out>/look-<page>-<width>.jpg    the same page cut in columns, to read in one look
 */
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
import { inflateSync } from 'node:zlib';
import { browser, wait } from './browser.mjs';

const argv = process.argv.slice(2), opt = (n, d) => { const i = argv.indexOf(`--${n}`); return i < 0 ? d : argv[i + 1]; };
const given = argv.filter((a, i) => !a.startsWith('--') && !/^--(out|pages|hide|links)$/.test(argv[i - 1] || ''));
if (!given.length) { console.error('Usage: node visit.mjs <address | folder> [more pages] [--out .review] [--pages 5] [--hide "css"] [--fast]'); process.exit(2); }
const out = resolve(opt('out', '.review')), max = Math.max(1, Number(opt('pages', 5))), hide = opt('hide', ''), fast = argv.includes('--fast'), clean = argv.includes('--clean');
const NOTICES = '#onetrust-consent-sdk,#CybotCookiebotDialog,#CybotCookiebotDialogBodyUnderlay,.cky-consent-container,.cky-overlay,#cookie-law-info-bar,.cli-modal-backdrop,.cmplz-cookiebanner,#usercentrics-root,#usercentrics-cmp-ui,#iubenda-cs-banner,.osano-cm-window,#shopify-pc__banner,.shopify-pc__banner__dialog,#didomi-host,.qc-cmp2-container,#sp_message_container,.fc-consent-root,#cookiescript_injected,#cookiescript_injected_wrapper,.cc-window,#cookie-notice,#BorlabsCookieBox,#klaro,.moove-gdpr-info-bar-container,[id^=sp_message_container],#gdpr-cookie-message,.termly-styles-root';
mkdirSync(out, { recursive: true });

/* ---- a folder on disk becomes a small website ---- */
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.mp4': 'video/mp4' };
let server, start = given[0], more = given.slice(1); const live = /^https?:\/\//i.test(start) || !existsSync(resolve(start));
if (live && !/^https?:\/\//i.test(start)) start = `https://${start}`;
if (!live) {
  const full = resolve(start), dir = statSync(full).isDirectory() ? full : dirname(full);
  server = createServer((q, r) => {
    let p; try { p = resolve(dir, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname)); } catch { p = ''; }
    const f = p === dir || p.startsWith(dir + sep) ? [p, `${p}.html`, join(p, 'index.html')].find((x) => existsSync(x) && statSync(x).isFile()) : null;
    if (!f) { r.writeHead(404); return r.end('404'); }
    const t = TYPES[extname(f).toLowerCase()] || 'application/octet-stream'; r.writeHead(200, { 'content-type': /text|json|svg/.test(t) ? `${t}; charset=utf-8` : t }); r.end(readFileSync(f));
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  start = `http://127.0.0.1:${server.address().port}/${statSync(full).isDirectory() ? '' : relative(dir, full).split(sep).map(encodeURIComponent).join('/')}`;
}

/* ---- just enough PNG to know what lies behind a word ---- */
function decode(png) {
  let o = 8, w = 0, h = 0, ch = 3; const idat = [];
  while (o < png.length) { const n = png.readUInt32BE(o), t = png.toString('latin1', o + 4, o + 8), d = png.subarray(o + 8, o + 8 + n); if (t === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ch = d[9] === 6 ? 4 : 3; } if (t === 'IDAT') idat.push(d); o += 12 + n; }
  const raw = inflateSync(Buffer.concat(idat)), st = w * ch, data = Buffer.alloc(st * h);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (st + 1)], s = y * (st + 1) + 1, at = y * st, up = at - st;
    for (let x = 0; x < st; x++) {
      const a = x >= ch ? data[at + x - ch] : 0, b = y ? data[up + x] : 0, c = x >= ch && y ? data[up + x - ch] : 0; let p = 0;
      if (f === 1) p = a; else if (f === 2) p = b; else if (f === 3) p = (a + b) >> 1; else if (f === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); p = pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      data[at + x] = (raw[s + x] + p) & 255;
    }
  }
  return { w, h, ch, data };
}
const lum = (r, g, b) => { const [x, y, z] = [r, g, b].map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * x + 0.7152 * y + 0.0722 * z; };

/* ---- what the browser is asked on every page ---- */
const read = () => {
  const px = (c) => { const m = c.match(/[\d.]+/g)?.map(Number) || [0, 0, 0]; return /^color\(srgb/.test(c) ? m.map((v, i) => (i < 3 ? Math.round(v * 255) : v)) : m; };
  const items = [], H = document.documentElement.scrollHeight, W = innerWidth;
  const seen = (e) => { let o = 1; for (let p = e; p; p = p.parentElement) { const s = getComputedStyle(p); if (s.display === 'none' || s.visibility === 'hidden') return 0; o *= +s.opacity; } return o; };
  const fixed = (e) => { for (let p = e; p; p = p.parentElement) if (/fixed|sticky/.test(getComputedStyle(p).position)) return true; return false; };
  for (const e of document.querySelectorAll('body *')) {
    if (e.closest('svg') && e.tagName !== 'svg') continue; if (/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|OPTION|SOURCE|BR)$/.test(e.tagName)) continue;
    const words = [...e.childNodes].filter((n) => n.nodeType === 3 && n.nodeValue.trim()), thing = /^(IMG|VIDEO|INPUT|SELECT|TEXTAREA|BUTTON|IFRAME)$/.test(e.tagName) || (e.tagName === 'A' && e.href) || e.getAttribute('role') === 'button';
    if (!words.length && !thing) continue; const b = e.getBoundingClientRect(); if (b.width < 2 || b.height < 2 || b.right < 1 || b.left > W || e.type === 'hidden') continue;
    const o = seen(e); if (o < 0.05) continue; const s = getComputedStyle(e), y = b.top + scrollY;
    const it = { i: items.length, tag: e.tagName.toLowerCase(), text: (e.innerText || e.value || e.alt || e.placeholder || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 160), box: [b.left, y, b.width, b.height].map(Math.round) };
    if (words.length) {
      const g = document.createRange(); it.size = Math.round(parseFloat(s.fontSize) * 10) / 10; it.weight = +s.fontWeight; it.font = s.fontFamily.split(',')[0].replace(/["']/g, ''); it.color = px(s.color).slice(0, 3);
      if (o > 0.9 && !fixed(e) && !/text/.test(s.backgroundClip || s.webkitBackgroundClip || '')) it.lines = words.flatMap((n) => { g.selectNodeContents(n); return [...g.getClientRects()]; }).filter((r) => r.width > 4).slice(0, 12).map((r) => [r.left, r.top + scrollY, r.width, r.height].map(Math.round));
    }
    if (e.href) it.href = e.href; if (e.tagName === 'IMG') { it.src = e.currentSrc || e.src; it.alt = e.getAttribute('alt'); it.natural = [e.naturalWidth, e.naturalHeight]; it.loaded = e.complete; }
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName)) { it.type = e.type; it.required = e.required; it.label = (e.labels?.[0]?.innerText || e.getAttribute('aria-label') || '').trim(); it.form = e.form ? [...document.forms].indexOf(e.form) : -1; }
    items.push(it);
  }
  const body = document.body.innerText, meta = (n) => document.querySelector(`meta[name="${n}"],meta[property="${n}"]`)?.content || '';
  const press = items.filter((x) => x.tag === 'a' || x.tag === 'button' || ['submit', 'button'].includes(x.type) || x.tag === 'input');
  return {
    title: document.title, description: meta('description'), lang: document.documentElement.lang, viewport: meta('viewport'), robots: meta('robots'), share: meta('og:image'),
    height: H, wide: document.documentElement.scrollWidth - W, words: body.split(/\s+/).filter(Boolean).length, text: body.replace(/\n{3,}/g, '\n\n').slice(0, 30000),
    headings: [...document.querySelectorAll('h1,h2,h3')].filter((e) => e.getClientRects().length).slice(0, 40).map((e) => `${e.tagName.toLowerCase()} ${e.innerText.trim().replace(/\s+/g, ' ').slice(0, 100)}`),
    first: { words: items.filter((x) => x.size && x.box[1] < innerHeight).map((x) => x.text).join(' ').slice(0, 900), actions: press.filter((x) => x.box[1] + x.box[3] <= innerHeight && x.text).map((x) => x.text.slice(0, 50)).slice(0, 24) },
    contact: { phone: [...new Set([...document.querySelectorAll('a[href^="tel:"]')].map((a) => a.getAttribute('href').slice(4)))], mail: [...new Set([...document.querySelectorAll('a[href^="mailto:"]')].map((a) => a.getAttribute('href').slice(7).split('?')[0]))], chat: !!document.querySelector('a[href*="wa.me"],a[href*="whatsapp.com"]') },
    prices: [...new Set(body.match(/(?:[€$£]\s?\d[\d.,]*|\d[\d.,]*\s?(?:€|EUR|USD))/g) || [])].slice(0, 20), years: [...new Set(body.match(/(?:©|\(c\)|copyright)[^\n]{0,20}?(20\d\d)/gi) || [])].slice(0, 3),
    data: [...document.querySelectorAll('script[type="application/ld+json"]')].flatMap((s) => (s.textContent.match(/"@type"\s*:\s*"(\w+)"/g) || []).map((t) => t.split('"')[3])).slice(0, 12),
    fonts: [...new Set(items.filter((x) => x.font).map((x) => x.font))], sizes: [...new Set(items.filter((x) => x.size).map((x) => x.size))].sort((a, b) => a - b),
    links: [...new Set([...document.querySelectorAll('a[href]')].map((a) => a.href.split('#')[0]).filter((h) => /^https?:/.test(h)))], menu: [...document.querySelectorAll('header a[href], nav a[href], [role=navigation] a[href]')].map((a) => ({ text: a.innerText.trim() || a.textContent.trim(), href: a.href.split('#')[0] })).filter((a) => /^https?:/.test(a.href)), items,
  };
};

let b; try { b = await browser(); } catch (e) { console.error(e.message); server?.close(); process.exit(2); }
const { send, run, on } = b, stop = async (code) => { await b.close(); server?.close(); process.exit(code); };
for (const e of ['uncaughtException', 'unhandledRejection']) process.on(e, (x) => { console.error(x?.message || x); stop(2); });
const shot = async (clip, format = 'jpeg', scale = 1) => Buffer.from((await send('Page.captureScreenshot', { format, ...(format === 'jpeg' ? { quality: 86 } : {}), captureBeyondViewport: !!clip, ...(clip ? { clip: { ...clip, scale } } : {}) })).data, 'base64');
let net = { bytes: 0, count: 0, hosts: new Set(), bad: [], errors: [], status: 0, kinds: {} }; const kind = new Map();
on['Network.responseReceived'] = (p) => { net.count++; kind.set(p.requestId, p.type); if (p.type === 'Document' && !net.status) net.status = p.response.status; try { net.hosts.add(new URL(p.response.url).hostname); } catch { /* data: */ } if (p.response.status >= 400 && !/favicon/.test(p.response.url)) net.bad.push(`${p.response.status} ${p.response.url.slice(0, 140)}`); };
on['Network.loadingFinished'] = (p) => { net.bytes += p.encodedDataLength; const k = kind.get(p.requestId) || 'Other'; net.kinds[k] = (net.kinds[k] || 0) + p.encodedDataLength; };
const blocked = new Set(), asked = new Map(); on['Network.requestWillBeSent'] = (p) => asked.set(p.requestId, p.request.url);
on['Network.loadingFailed'] = (p) => { if (/TUNNEL|PROXY|INTERNET_DISCONNECTED|NAME_NOT_RESOLVED/.test(p.errorText)) try { blocked.add(new URL(asked.get(p.requestId)).hostname); } catch { /* unknown */ } };
on['Runtime.exceptionThrown'] = (p) => net.errors.push((p.exceptionDetails.exception?.description || p.exceptionDetails.text).split('\n')[0].slice(0, 160));
await send('Page.addScriptToEvaluateOnNewDocument', { source: 'window.__v={lcp:0,cls:0};try{new PerformanceObserver(l=>{for(const e of l.getEntries()){__v.lcp=e.startTime;__v.what=(e.element&&(e.element.tagName+" "+(e.element.innerText||e.element.currentSrc||"").slice(0,80)))||""}}).observe({type:"largest-contentful-paint",buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)__v.cls+=e.value}).observe({type:"layout-shift",buffered:true})}catch{}' });
const screen = (w) => send('Emulation.setDeviceMetricsOverride', { width: w, height: w < 700 ? 844 : 900, deviceScaleFactor: w < 700 ? 2 : 1, mobile: w < 700 });

const slug = (u) => { const p = decodeURIComponent(new URL(u).pathname).replace(/\.(html?|php)$/, '').replace(/^\/|\/$/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase(); return (!p || p === 'index' ? 'home' : p).slice(0, 40); };
const site = { address: live ? start : resolve(given[0]), local: !live, date: new Date().toISOString().slice(0, 10), pages: [] };

async function page(url) {
  const name = (() => { let n = slug(url), k = 2; while (site.pages.some((p) => p.name === n)) n = `${slug(url)}-${k++}`; return n; })(), rec = { name, url, views: {} };
  for (const w of [390, 1440]) {
    net = { bytes: 0, count: 0, hosts: new Set(), bad: [], errors: [], status: 0, kinds: {} };
    await screen(w); await send('Emulation.setUserAgentOverride', w < 700 ? { userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36', platform: 'Android' } : { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36', platform: 'Win32' });
    const bad = await b.goto(url, 1800); if (bad) return { ...rec, error: bad };
    rec.status = net.status; rec.final = await run(() => location.href);
    await run(() => Promise.race([document.fonts.ready.then(() => 1), new Promise((r) => setTimeout(r, 4000))]));
    if (clean) await run((h) => { const cover = (e) => { const s = getComputedStyle(e), b = e.getBoundingClientRect(); return /fixed|sticky|absolute/.test(s.position) && b.width > 150 && b.height > 40; }; const css = document.createElement('style'); css.textContent = `${h},[data-notice]{display:none!important}html,body{overflow:visible!important}`; document.head.append(css);
      for (const e of document.querySelectorAll('div,section,aside,dialog,form')) { const t = e.innerText || ''; if (t.length > 30 && t.length < 2500 && /cookies?\b/i.test(t) && /accept|akkoord|accepte|toestaan|zustimm|alle zulassen|weiger|reject|ablehn|instellingen|settings|accetta|rifiuta|refuser/i.test(t) && cover(e)) e.setAttribute('data-notice', ''); } return new Promise((r) => setTimeout(r, 150)); }, NOTICES);
    // an opening film or a loading screen is one colour: give it a few seconds more
    if (clean && !site.pages.length) for (let i = 0; i < 4; i++) { const q = decode(await shot(null, 'png')), n = new Map(); let t = 0; for (let k = 0; k < q.data.length; k += q.ch * 97) { const c = `${q.data[k] >> 3},${q.data[k + 1] >> 3},${q.data[k + 2] >> 3}`; n.set(c, (n.get(c) || 0) + 1); t++; } if (Math.max(...n.values()) / t < 0.965) break; await wait(2500); }
    writeFileSync(join(out, `${name}-${w}-first.jpg`), await shot());
    const v = await run(() => ({ lcp: Math.round(__v.lcp), what: __v.what || '', cls: Math.round(__v.cls * 1000) / 1000 }));
    // walk down once, so that pictures load and things that appear have appeared
    await run(async () => { for (let y = 0; y < Math.min(document.documentElement.scrollHeight, 20000); y += innerHeight * 0.7) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 220)); } scrollTo({ top: 0, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 700)); });
    if (hide) await run((h) => { const s = document.createElement('style'); s.textContent = `${h}{display:none!important}`; document.head.append(s); }, hide);
    const d = await run(read), h = Math.min(d.height, w < 700 ? 8000 : 12000), view = { ...d, ...v, load: { kB: Math.round(net.bytes / 1024), requests: net.count, hosts: [...net.hosts], kinds: Object.fromEntries(Object.entries(net.kinds).map(([k, x]) => [k, Math.round(x / 1024)])) }, bad: net.bad, errors: net.errors, shot: `${name}-${w}.jpg`, first_shot: `${name}-${w}-first.jpg`, scale: w < 700 ? 2 : 1, shown: h };
    writeFileSync(join(out, view.shot), await shot({ x: 0, y: 0, width: w, height: h }));
    await run(() => { const s = document.createElement('style'); s.id = 'v-bare'; s.textContent = '*,*::before,*::after{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;text-decoration-color:transparent!important;transition:none!important}'; document.head.append(s); return new Promise((r) => setTimeout(r, 120)); });
    const png = decode(await shot({ x: 0, y: 0, width: w, height: h }, 'png', w < 700 ? 0.5 : 1)); await run(() => document.getElementById('v-bare')?.remove());
    for (const it of view.items) {
      if (!it.lines) continue; const L = lum(...it.color), a = [];
      for (const [x, y, lw, lh] of it.lines) for (let yy = y + 2; yy < y + lh - 2; yy += 4) for (let xx = x; xx < x + lw; xx += 5) { if (xx < 0 || yy < 0 || xx >= png.w || yy >= png.h) continue; const k = (yy * png.w + xx) * png.ch, B = lum(png.data[k], png.data[k + 1], png.data[k + 2]); a.push((Math.max(L, B) + 0.05) / (Math.min(L, B) + 0.05)); }
      delete it.lines; if (!a.length) continue; a.sort((p, q) => p - q); it.contrast = Math.round(a[Math.floor(a.length * 0.1)] * 10) / 10; it.needs = it.size >= 24 || (it.size >= 18.66 && it.weight >= 700) ? 3 : 4.5;
    }
    rec.views[w] = view;
    // the long page in columns
    const cw = w < 700 ? 300 : 620, part = w < 700 ? 844 * 1.6 : 1500, n = Math.min(Math.ceil(h / part), w < 700 ? 6 : 6), cols = w < 700 ? n : Math.min(n, 3), rows = Math.ceil(n / cols), k = cw / w;
    await send('Emulation.setDeviceMetricsOverride', { width: Math.round(cols * (cw + 12) + 12), height: Math.round(rows * (part * k + 12) + 12), deviceScaleFactor: 1, mobile: false }); await b.goto('about:blank', 50);
    await run((src, c, cw2, ph, n2, full) => { document.body.style.cssText = `margin:12px;background:#777;display:grid;gap:12px;grid-template-columns:repeat(${c},${cw2}px)`; for (let i = 0; i < n2; i++) { const e = document.createElement('div'); e.style.cssText = `height:${ph}px;background:#777 url(${src}) 0 ${-i * ph}px/${cw2}px ${full}px no-repeat`; document.body.append(e); } const im = new Image(); im.src = src; return im.decode().then(() => new Promise((r) => setTimeout(r, 150))); }, `data:image/jpeg;base64,${readFileSync(join(out, view.shot)).toString('base64')}`, cols, cw, part * k, n, h * k);
    writeFileSync(join(out, `look-${name}-${w}.jpg`), await shot());
  }
  return rec;
}

const home = await page(start);
if (home.error || !home.views[1440]) { console.error(`Could not open ${start}: ${home.error || 'no answer'}. Is the address right? In a cloud session the network may be closed.`); await stop(2); }
site.pages.push(home); const origin = new URL(home.final).origin;
if (more.length) more = more.map((m) => new URL(m, home.final).href);
else {
  const V = home.views[1440], P = home.views[390], menu = [...V.menu, ...P.menu, ...V.items.filter((x) => x.href).map((x) => ({ text: x.text, href: x.href.split('#')[0] }))];
  const worth = (m) => { const s = `${m.text} ${m.href}`.toLowerCase(); return /privacy|cookie|terms|voorwaard|login|account|cart|agb|impressum|\.(pdf|jpe?g|png|zip)/.test(s) ? 0 : /pri(j|c|x)|preis|tarie|tarif|cost|kosten|pakket|package/.test(s) ? 5 : /shop|product|dienst|service|leistung|aanbod|werk|work|menu|kaart|collect|collez/.test(s) ? 4 : /over|about|über|team/.test(s) ? 3 : /contact|kontakt|afspraak|book|termin|reserv/.test(s) ? 2 : 1; };
  const uniq = new Map(); for (const m of menu) { let u; try { u = new URL(m.href); } catch { continue; } if (u.origin !== origin || [home.final, start].includes(u.href) || slug(u.href) === 'home') continue; const k = u.origin + u.pathname.replace(/\/$/, ''); if (!uniq.has(k)) uniq.set(k, { href: u.href, w: worth(m) }); }
  more = [...uniq.values()].filter((m) => m.w).sort((a, c) => c.w - a.w).slice(0, max - 1).map((m) => m.href);
}
for (const u of more.slice(0, 12)) { const r = await page(u); r.error ? console.log(`LOOK  Could not open ${u}: ${r.error}`) : site.pages.push(r); }

if (!fast) { // the first page once more, on a slow phone: what somebody on the street gets
  net = { bytes: 0, count: 0, hosts: new Set(), bad: [], errors: [], status: 0, kinds: {} }; await screen(390); await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 }); await send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await b.goto(site.pages[0].final, 6000); const v = await run(() => ({ lcp: Math.round(__v.lcp), cls: Math.round(__v.cls * 1000) / 1000, what: __v.what || '' })); site.slow = { ...v, kB: Math.round(net.bytes / 1024), how: '1.6 Mbit/s, 150 ms delay, processor four times slower' };
  await send('Emulation.setCPUThrottlingRate', { rate: 1 }); await send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  const all = [...new Set(site.pages.flatMap((p) => [...p.views[1440].links, ...p.views[390].links]))].filter((u) => { try { return new URL(u).origin === origin && !/logout|uitlog|abmeld|delete|remove|add-to-cart/i.test(u); } catch { return false; } }).slice(0, Number(opt('links', 60)));
  site.links = { tried: all.length, broken: [] };
  for (let i = 0; i < all.length; i += 4) await Promise.all(all.slice(i, i + 4).map(async (u) => { try { let r = await fetch(u, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(15000) }); if ([403, 405, 501].includes(r.status)) r = await fetch(u, { redirect: 'follow', signal: AbortSignal.timeout(15000) }); if ([404, 410, 500].includes(r.status)) site.links.broken.push(`${r.status} ${u}`); } catch { site.links.unknown = (site.links.unknown || 0) + 1; } }));
}
if (blocked.size) site.blocked = [...blocked];
writeFileSync(join(out, 'site.json'), JSON.stringify(site, null, 1));

/* ---- what stands out, in short, each thing once. Not a verdict: look at the pictures ---- */
const told = new Set(), fresh = (w, k) => { const id = `${w}|${k}`; if (told.has(id)) return false; told.add(id); return true; };
for (const p of site.pages) {
  console.log(`\n== ${p.name}  ${p.final}  ${p.status}`); const m = p.views[390], d = p.views[1440];
  console.log(`title "${m.title}" · description ${m.description ? `"${m.description.slice(0, 90)}"` : 'none'} · ${m.words} words · ${m.headings.filter((h) => h.startsWith('h1')).length} h1 · ${d.fonts.length} fonts · ${d.sizes.length} sizes`);
  console.log(`phone, first screen: ${m.first.actions.join(' | ') || 'nothing to press'}`);
  console.log(`contact: ${[...m.contact.phone, ...m.contact.mail].join(', ') || 'no phone or mail to press'} · prices: ${m.prices.slice(0, 6).join(', ') || 'none'}${m.years.length ? ` · ${m.years.join(', ')}` : ''}`);
  for (const [w, v] of Object.entries(p.views)) {
    const s = (t) => console.log(`  ${String(w).padEnd(5)}${t}`), name = (x) => `#${x.i} ${x.tag} "${x.text.slice(0, 44)}"`;
    s(`${v.load.kB} kB in ${v.load.requests} files from ${v.load.hosts.length} hosts · largest part after ${v.lcp ? `${v.lcp} ms` : '(not measured)'} · jumps ${v.cls}`);
    if (v.wide > 1) s(`page is ${v.wide}px wider than the screen`);
    const low = v.items.filter((x) => x.contrast && x.contrast < x.needs && x.text.length > 1 && fresh(w, `c${x.text}`)); for (const x of low.slice(0, 6)) s(`contrast ${x.contrast}, needs ${x.needs}: ${name(x)}`); if (low.length > 6) s(`and ${low.length - 6} more with too little contrast`);
    if (w === '390') { const small = v.items.filter((x) => x.size && x.size < 13 && x.text.length > 12 && fresh(w, `s${x.text}`)); if (small.length) s(`${small.length} texts under 13px, such as ${name(small[0])}`); const tap = v.items.filter((x) => (x.tag === 'button' || x.tag === 'input' || (x.tag === 'a' && x.text)) && (x.box[2] < 24 || x.box[3] < 24) && fresh(w, `t${x.text}`)); if (tap.length) s(`${tap.length} things to press smaller than 24px, such as ${name(tap[0])}`); }
    const noalt = v.items.filter((x) => x.tag === 'img' && x.alt === null); if (noalt.length) s(`${noalt.length} pictures without a description`); const broken = v.items.filter((x) => x.tag === 'img' && x.loaded && !x.natural[0]); if (broken.length) s(`${broken.length} pictures do not load`);
    const big = v.items.filter((x) => x.tag === 'img' && x.natural[0] > x.box[2] * v.scale * 1.8 && x.natural[0] > 1200); if (big.length) s(`${big.length} pictures much larger than shown, such as ${big[0].natural.join('×')} shown at ${big[0].box.slice(2).join('×')}`);
    const forms = Map.groupBy(v.items.filter((x) => x.form >= 0 && !['submit', 'button'].includes(x.type)), (x) => x.form); for (const [, f] of forms) if (w === '390') s(`form with ${f.length} fields, ${f.filter((x) => x.required).length} required, ${f.filter((x) => !x.label).length} without a label`);
    for (const x of [...new Set([...v.bad, ...v.errors])].slice(0, 4)) s(x);
  }
}
if (site.slow) console.log(`\nSlow phone: largest part after ${(site.slow.lcp / 1000).toFixed(1)} s (${site.slow.what.slice(0, 70)}), ${site.slow.kB} kB`);
if (site.links) console.log(`Links: ${site.links.tried} tried, ${site.links.broken.length} broken${site.links.broken.length ? `: ${site.links.broken.slice(0, 8).join(', ')}` : ''}`);
if (blocked.size) console.log(`\nNot reached from this computer, so do not report what is missing or broken because of it: ${[...blocked].join(', ')}`);
console.log(`\nNow look at: ${site.pages.flatMap((p) => [390, 1440].map((w) => join(out, `look-${p.name}-${w}.jpg`))).join('  ')}`);
await stop(0);
