#!/usr/bin/env node
/*
 * visit.mjs: opens the site as a new visitor who clicks nothing, and records what is
 * stored and who is called before any choice is made. Then the weight and speed on a
 * phone. Uses an installed Chrome, Edge or Chromium; no packages. Node 22.
 *
 *   node visit.mjs <folder | https://address> [--pages /,/shop] [--out .launch] [--json]
 *
 * It says what happens, not whether that is allowed: that depends on the country and is
 * the law step's work. Exit code 1 on script errors or files that fail.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { openSite, crawl } from './site.mjs';
import { browser, wait } from './browser.mjs';

const argv = process.argv.slice(2), opt = (k) => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : null);
const target = argv.find((a, i) => !a.startsWith('--') && !['--pages', '--out'].includes(argv[i - 1]));
if (!target) { console.error('Usage: node visit.mjs <folder | https://address> [--pages /,/shop] [--out .launch] [--json]'); process.exit(2); }
let site, b; try { site = await openSite(target); b = await browser(); } catch (e) { console.error(e.message); site?.close(); process.exit(2); }
const quit = async (code) => { await b.close(); site.close(); process.exit(code); };
for (const e of ['uncaughtException', 'unhandledRejection']) process.on(e, (x) => { console.error(x?.message || x); quit(2); });
const out = resolve(opt('--out') || '.launch'); mkdirSync(out, { recursive: true });

/* hosts that are known for one job, so the law step knows what to look up */
const KNOWN = [[/google-analytics|analytics\.google/, 'Google Analytics'], [/googletagmanager/, 'Google Tag Manager'], [/doubleclick|googleadservices|googlesyndication/, 'Google advertising'], [/fonts\.(googleapis|gstatic)/, 'Google Fonts'], [/facebook\.(net|com)/, 'Meta'], [/hotjar|clarity\.ms|fullstory|mouseflow/, 'session recording'], [/tiktok/, 'TikTok'], [/licdn|linkedin/, 'LinkedIn'], [/youtube|ytimg/, 'YouTube'], [/vimeo/, 'Vimeo'], [/matomo|plausible|usefathom|simpleanalytics|umami/, 'visitor statistics'], [/intercom|crisp|tawk|zendesk|hubspot|hs-scripts/, 'chat or customer system'], [/recaptcha|hcaptcha|turnstile/, 'robot check'], [/maps\.google|google\.com$/, 'Google'], [/stripe|mollie|paypal|klarna|adyen/, 'payment'], [/cookiebot|onetrust|cookieyes|usercentrics|iubenda|termly|didomi|axeptio/, 'consent tool'], [/sentry/, 'error reports'], [/jsdelivr|unpkg|cdnjs|cloudflare/, 'file host']];
const job = (h) => KNOWN.find(([re]) => re.test(h))?.[1];

let paths = opt('--pages')?.split(',');
if (!paths) { const c = await crawl(site, 40); const want = [/^\/$/, /shop|winkel|product|store|boutique/i, /contact|kontakt/i, /blog|news|nieuws/i]; paths = [...new Set([c.pages[0]?.path || '/', ...want.map((re) => c.pages.find((p) => re.test(p.path))?.path).filter(Boolean)])].slice(0, 4); }

const { send, run, on, goto } = b, errors = new Set(), calls = new Map(), rows = []; let bytes = 0, count = 0, current = '';
on['Network.requestWillBeSent'] = (p) => { try { const u = new URL(p.request.url); if (!/^https?:|^wss?:/.test(u.protocol) || u.origin === site.origin) return; const c = calls.get(u.host) || { pages: new Set(), types: new Set() }; c.pages.add(current); c.types.add((p.type || 'other').toLowerCase()); calls.set(u.host, c); } catch { /* not an address */ } };
on['Network.responseReceived'] = (p) => { count++; if (p.response.status >= 400 && !/favicon/.test(p.response.url)) errors.add(`${p.response.status} for ${p.response.url.slice(0, 110)}`); };
on['Network.loadingFinished'] = (p) => { bytes += p.encodedDataLength; };
on['Runtime.exceptionThrown'] = (p) => errors.add(`Script error: ${(p.exceptionDetails.exception?.description || p.exceptionDetails.text).split('\n')[0].slice(0, 140)}`);
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__v={lcp:0,cls:0};try{new PerformanceObserver(l=>{for(const e of l.getEntries())__v.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)__v.cls+=e.value}).observe({type:'layout-shift',buffered:true})}catch{}` });

const stored = new Map();
for (const [i, path] of paths.entries()) {
  await send('Network.clearBrowserCookies'); await send('Network.clearBrowserCache'); try { await send('Storage.clearDataForOrigin', { origin: site.origin, storageTypes: 'all' }); } catch { /* fine */ }
  bytes = 0; count = 0; current = path;
  await send('Network.emulateNetworkConditions', { offline: false, latency: 100, downloadThroughput: 1.2e6, uploadThroughput: 4e5 }); await send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const bad = await goto(new URL(path, site.origin).href, 3000); if (bad) { console.error(`Could not open ${path}: ${bad}`); await quit(2); }
  await send('Emulation.setCPUThrottlingRate', { rate: 1 });
  const m = await run(() => ({ ...window.__v, keys: [...Object.keys(localStorage).map((k) => ['localStorage', k]), ...Object.keys(sessionStorage).map((k) => ['sessionStorage', k])] }));
  const weight = bytes, asked = count, shot = await send('Page.captureScreenshot', { format: 'png' }), file = join(out, `first-visit-${i + 1}.png`); writeFileSync(file, Buffer.from(shot.data, 'base64'));
  await run(async () => { for (let y = 0; y < document.documentElement.scrollHeight && y < 20000; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } }); await wait(1200);
  for (const c of (await send('Network.getAllCookies')).cookies) stored.set(`cookie|${c.name}|${c.domain}`, { kind: 'cookie', name: c.name, host: c.domain.replace(/^\./, ''), days: c.session ? null : Math.round((c.expires * 1000 - Date.now()) / 864e5), page: path });
  for (const [kind, name] of m.keys) stored.set(`${kind}|${name}`, { kind, name, host: 'this site', days: null, page: path });
  rows.push({ path, lcp: m.lcp / 1000, cls: m.cls, kb: Math.round(weight / 1024), requests: asked, file });
}
const others = [...calls].map(([host, c]) => ({ host, job: job(host) || 'unknown, look it up', types: [...c.types], pages: [...c.pages] }));
const result = { target, pages: rows, stored: [...stored.values()], others, errors: [...errors] };
writeFileSync(join(out, 'visit.json'), JSON.stringify(result, null, 2));
if (argv.includes('--json')) console.log(JSON.stringify(result, null, 2)); else {
  console.log(`Before any click, on ${rows.length} page${rows.length > 1 ? 's' : ''} (scrolled to the end):\n\nStored on the visitor's device`);
  for (const s of result.stored) console.log(`  ${s.kind.padEnd(14)} ${s.name.slice(0, 34).padEnd(35)} ${s.host}${s.kind === 'cookie' ? `, ${s.days == null ? 'until the browser closes' : `${s.days} days`}` : ''}`); if (!result.stored.length) console.log('  nothing');
  console.log('\nCalled at other companies (each one learns the visitor\'s IP address)');
  for (const o of others) console.log(`  ${o.host.padEnd(38)} ${o.job}  [${o.types.join(', ')}]`); if (!others.length) console.log('  nobody');
  console.log('\nOn a phone, slowed down'); for (const r of rows) console.log(`  ${r.path.slice(0, 40).padEnd(41)} main content after ${r.lcp.toFixed(1)} s${r.lcp > 2.5 ? '  LOOK, over 2.5' : ''}, shift ${r.cls.toFixed(2)}${r.cls > 0.1 ? '  LOOK, over 0.1' : ''}, ${r.kb} kB in ${r.requests} files`);
  if (errors.size) console.log('\n' + [...errors].map((e) => `FIX   ${e}`).join('\n'));
  console.log(`\nOpen ${rows.map((r) => r.file).join(', ')}: that is what a new visitor sees first, with the cookie notice if there is one.`);
}
await quit(errors.size ? 1 : 0);
