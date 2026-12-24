/* visit.mjs: opens one page the way a phone on the street gets it, and writes down what came in, when, and what it was for. */
import { wait } from './browser.mjs';

export const SLOW = { kbit: 1600, delay: 150, cpu: 4, say: '1.6 Mbit/s, 150 ms delay, a processor four times slower' };
const UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/{v} Mobile Safari/537.36';

/* runs in the page before anything else */
const WATCH = `(() => { const v = window.__speed = { lcp: 0, cls: 0, busy: 0, shifts: [], long: [] };
  const name = (e) => { if (!e || !e.tagName) return ''; const c = typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\\s+/).slice(0, 2).join('.') : ''; return e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + c; };
  const see = (type, f) => { try { new PerformanceObserver((l) => l.getEntries().forEach(f)).observe({ type, buffered: true }); } catch {} };
  see('largest-contentful-paint', (e) => { v.lcp = e.startTime; const x = e.element; v.what = { el: name(x), url: e.url || '', text: e.url ? '' : (x?.innerText || '').trim().slice(0, 90), lazy: x?.loading === 'lazy', priority: x?.fetchPriority || '', tag: x?.tagName || '' }; });
  see('layout-shift', (e) => { if (e.hadRecentInput) return; v.cls += e.value; for (const s of e.sources || []) v.shifts.push({ el: name(s.node?.nodeType === 3 ? s.node.parentElement : s.node), by: Math.round(e.value * 1000) / 1000, at: Math.round(e.startTime) }); });
  see('longtask', (e) => v.long.push([Math.round(e.startTime), Math.round(e.duration)])); })()`;

/* runs in the page when it is still */
const LOOK = () => {
  const v = window.__speed || {}, nav = performance.getEntriesByType('navigation')[0] || {}, fcp = performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0, dpr = devicePixelRatio, fold = innerHeight;
  const blocking = performance.getEntriesByType('resource').filter((r) => r.renderBlockingStatus === 'blocking').map((r) => r.name);
  const seen = (e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return { w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top + scrollY), hidden: !r.width || !r.height || c.visibility === 'hidden' || c.display === 'none' }; };
  const images = [...document.images].map((i) => ({ url: i.currentSrc, ...seen(i), nw: i.naturalWidth, nh: i.naturalHeight, lazy: i.loading === 'lazy', priority: i.fetchPriority, sized: (i.hasAttribute('width') && i.hasAttribute('height')) || !/^(auto|)$/.test(getComputedStyle(i).aspectRatio), set: !!(i.srcset || i.closest('picture')), svg: /\.svg|^data:image\/svg/.test(i.currentSrc) }));
  const back = []; for (const e of document.querySelectorAll('body *')) { const m = /url\("(.+?)"\)/.exec(getComputedStyle(e).backgroundImage); if (m && !m[1].startsWith('data:')) back.push({ url: m[1], ...seen(e) }); }
  const preload = [...document.querySelectorAll('link[rel=preload],link[rel=preconnect]')].map((l) => ({ rel: l.rel, url: l.href, as: l.as })), frames = [...document.querySelectorAll('iframe')].map((f) => ({ url: f.src, lazy: f.loading === 'lazy', ...seen(f) })), videos = [...document.querySelectorAll('video')].map((x) => ({ url: x.currentSrc, auto: x.autoplay, preload: x.preload, poster: x.poster, ...seen(x) }));
  const faces = []; for (const s of document.styleSheets) { try { for (const r of s.cssRules) if (r instanceof CSSFontFaceRule) faces.push({ family: r.style.getPropertyValue('font-family').replace(/["']/g, ''), display: r.style.getPropertyValue('font-display') || 'auto', src: r.style.getPropertyValue('src').slice(0, 300), base: s.href || location.href }); } catch { /* another host does not let us read it */ } }
  const has = (s) => document.documentElement.innerHTML.includes(s), gen = document.querySelector('meta[name=generator]')?.content || '';
  const kind = has('/wp-content/') || /wordpress/i.test(gen) ? 'WordPress' : has('cdn.shopify.com') || window.Shopify ? 'Shopify' : has('static.wixstatic.com') || /wix/i.test(gen) ? 'Wix' : has('static1.squarespace.com') || /squarespace/i.test(gen) ? 'Squarespace' : has('/_next/static') ? 'Next.js' : has('/_nuxt/') ? 'Nuxt' : has('/_astro/') || /astro/i.test(gen) ? 'Astro' : /webflow/i.test(gen) || has('website-files.com') ? 'Webflow' : gen;
  const start = nav.domainContentLoadedEventEnd || 0, busy = (v.long || []).reduce((n, [at, d]) => n + (at + d > fcp ? Math.max(0, d - 50) : 0), 0);
  return { title: document.title, lang: document.documentElement.lang, fcp: Math.round(fcp), lcp: Math.round(v.lcp), cls: Math.round(v.cls * 1000) / 1000, busy: Math.round(busy), what: v.what || null, shifts: (v.shifts || []).sort((a, b) => b.by - a.by).slice(0, 5), loaded: Math.round(nav.loadEventEnd || 0), start: Math.round(start), blocking, images, back, preload, frames, videos, faces, kind, proto: nav.nextHopProtocol || '', answer: Math.round(nav.responseStart - nav.requestStart) || 0, detour: Math.round((nav.redirectEnd || 0) - (nav.redirectStart || 0)), elements: document.querySelectorAll('*').length };
};

/* what somebody reads, can press and can fill in: this may not change */
const WORDS = () => ({ text: document.body.innerText.replace(/\s+/g, ' ').trim(), links: [...document.links].map((a) => `${a.getAttribute('href')} ${a.innerText.trim().replace(/\s+/g, ' ')}`), buttons: [...document.querySelectorAll('button,[role=button],input[type=submit]')].map((b) => (b.innerText || b.value || b.getAttribute('aria-label') || '').trim()), fields: [...document.querySelectorAll('input,select,textarea')].filter((f) => f.type !== 'hidden').map((f) => `${f.type} ${f.name}`), images: [...document.images].filter((i) => i.complete && !i.naturalWidth && i.currentSrc).map((i) => i.currentSrc), head: { title: document.title, description: document.querySelector('meta[name=description]')?.content || '', canonical: document.querySelector('link[rel=canonical]')?.href || '', robots: document.querySelector('meta[name=robots]')?.content || '', schema: document.querySelectorAll('script[type="application/ld+json"]').length } });

export async function visitor(b) {
  const { send, run, on } = b; let net = {}, open = new Set(), last = 0, errors = [];
  const version = (await send('Browser.getVersion')).product.split('/')[1];
  await send('Page.addScriptToEvaluateOnNewDocument', { source: WATCH });
  on['Network.requestWillBeSent'] = (p) => { last = Date.now(); if (p.request.url.startsWith('data:')) return; if (p.redirectResponse && net[p.requestId]) net[`${p.requestId}>${p.timestamp}`] = { ...net[p.requestId], status: p.redirectResponse.status, moved: true }; open.add(p.requestId); net[p.requestId] = { url: p.request.url, type: p.type, priority: p.request.initialPriority, from: p.initiator?.type, by: p.initiator?.url || p.initiator?.stack?.callFrames?.[0]?.url || '', sent: p.timestamp }; };
  on['Network.responseReceived'] = (p) => { last = Date.now(); const r = net[p.requestId]; if (!r) return; const h = Object.fromEntries(Object.entries(p.response.headers).map(([k, v]) => [k.toLowerCase(), v])); Object.assign(r, { status: p.response.status, mime: p.response.mimeType, squeezed: h['content-encoding'] || '', cache: h['cache-control'] || (h.expires ? `expires ${h.expires}` : ''), proto: p.response.protocol, server: h['x-cache'] || h['cf-cache-status'] || h['x-vercel-cache'] || '' }); };
  on['Network.dataReceived'] = (p) => { last = Date.now(); const r = net[p.requestId]; if (r) { r.got = (r.got || 0) + p.encodedDataLength; r.size = (r.size || 0) + p.dataLength; } };
  on['Network.loadingFinished'] = (p) => { last = Date.now(); open.delete(p.requestId); const r = net[p.requestId]; if (r) { r.bytes = p.encodedDataLength; r.done = p.timestamp; } };
  on['Network.loadingFailed'] = (p) => { last = Date.now(); open.delete(p.requestId); const r = net[p.requestId]; if (r) { r.failed = p.errorText; r.stopped = p.canceled || !!p.blockedReason; } };
  on['Runtime.exceptionThrown'] = (p) => errors.push((p.exceptionDetails.exception?.description || p.exceptionDetails.text).split('\n')[0].slice(0, 200));

  const screen = async (width, phone) => { await send('Emulation.setDeviceMetricsOverride', { width, height: phone ? 844 : 900, deviceScaleFactor: phone ? 2 : 1, mobile: phone }); await send('Emulation.setTouchEmulationEnabled', { enabled: phone }); await send('Emulation.setUserAgentOverride', { userAgent: phone ? UA.replace('{v}', version) : UA.replace('Linux; Android 14; Pixel 7', 'Windows NT 10.0; Win64; x64').replace('Mobile ', '').replace('{v}', version) }); };
  const slow = async (yes) => { await send('Network.emulateNetworkConditions', yes ? { offline: false, latency: SLOW.delay, downloadThroughput: (SLOW.kbit * 1000) / 8, uploadThroughput: 750e3 / 8 } : { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }); await send('Emulation.setCPUThrottlingRate', { rate: yes ? SLOW.cpu : 1 }); };
  const fresh = async (url) => { await send('Page.navigate', { url: 'about:blank' }); await wait(120); await send('Network.clearBrowserCache'); await send('Network.clearBrowserCookies'); try { await send('Storage.clearDataForOrigin', { origin: new URL(url).origin, storageTypes: 'all' }); } catch { /* nothing kept */ } net = {}; open = new Set(); errors = []; last = Date.now(); };
  /* go, and wait until nothing has come in for a while; a chat window that keeps talking may not hold us for ever */
  const go = async (url, { quiet = 1800, max = 60000 } = {}) => {
    await fresh(url); const t0 = Date.now(); let loaded = false; on['Page.loadEventFired'] = () => { loaded = true; };
    const r = await send('Page.navigate', { url }); if (r.errorText) throw new Error(`${url} does not open: ${r.errorText}`);
    while (Date.now() - t0 < max) { await wait(100); if (loaded && Date.now() - last > quiet) break; if (loaded && Date.now() - t0 > max * 0.6 && open.size < 3) break; }
    return { cut: !loaded };
  };
  const read = async () => ({ ...(await run(LOOK)), net: Object.values(net).filter((r) => /^https?:/.test(r.url)), errors: [...new Set(errors)] });
  return { screen, slow, go, read, words: () => run(WORDS), block: (urls) => send('Network.setBlockedURLs', { urls }) };
}
