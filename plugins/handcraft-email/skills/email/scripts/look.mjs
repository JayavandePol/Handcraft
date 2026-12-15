#!/usr/bin/env node
/*
 * look.mjs: photographs an HTML email the way a reader sees it: in a desktop client,
 * on a phone, in dark mode and with images blocked. Uses an installed Chrome, Edge or
 * Chromium; no packages. Node 22.
 *
 *   node look.mjs <email.html> [--out .look]
 *
 * Writes desktop.png (640 wide), phone.png (375), phone-dark.png and no-images.png, and
 * reports sideways scrolling on the phone and text that ends up hidden in dark mode.
 * A browser is not an email client: this shows Apple Mail closely, Gmail roughly and
 * Outlook not at all. Send real tests before a real send.
 * Other browser: CHROME_PATH=/path/to/browser
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync, mkdtempSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { spawn } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const argv = process.argv.slice(2), file = argv.find((a, i) => !a.startsWith('--') && argv[i - 1] !== '--out');
if (!file || !existsSync(file)) { console.error('Usage: node look.mjs <email.html> [--out .look]'); process.exit(2); }
const outDir = resolve(argv.includes('--out') ? argv[argv.indexOf('--out') + 1] : '.look'); mkdirSync(outDir, { recursive: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const env = process.env;
const exe = [env.CHROME_PATH, ...[env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA].filter(Boolean).flatMap((b) => [`${b}/Google/Chrome/Application/chrome.exe`, `${b}/Microsoft/Edge/Application/msedge.exe`]),
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/snap/bin/chromium'].find((p) => p && existsSync(p));
if (!exe) { console.error('No Chrome, Edge or Chromium found. Set CHROME_PATH.'); process.exit(2); }

const profile = mkdtempSync(join(tmpdir(), 'email-look-'));
const proc = spawn(exe, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--disable-extensions', 'about:blank'], { stdio: 'ignore' });
const finish = async (code) => { try { proc.kill(); } catch { /* gone */ } await wait(300); try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* temp */ } process.exit(code); };
for (const e of ['uncaughtException', 'unhandledRejection']) process.on(e, (x) => { console.error(x?.message || x); finish(2); });
let port; for (let i = 0; i < 100 && !port; i++) { await wait(100); try { port = readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch { /* not yet */ } }
if (!port) { console.error('The browser did not start.'); await finish(2); }
const target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page');
const ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
let id = 0; const pending = new Map(), on = {};
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.j(new Error(m.error.message)) : p.r(m.result); } else on[m.method]?.(m.params); };
const send = (method, params = {}) => new Promise((r, j) => { pending.set(++id, { r, j }); ws.send(JSON.stringify({ id, method, params })); });
const run = async (expr) => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result.value;
await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');

const url = pathToFileURL(resolve(file)).href, notes = [];
async function view(name, width, { dark = false, images = true } = {}) {
  await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 600 });
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: dark ? 'dark' : 'light' }] });
  await send('Network.setBlockedURLs', { urls: images ? [] : ['*.png', '*.jpg', '*.jpeg', '*.gif', '*.webp', '*.png?*', '*.jpg?*', '*.jpeg?*', '*.gif?*', '*.webp?*'] });
  let loaded; const done = new Promise((r) => { loaded = r; }); on['Page.loadEventFired'] = () => loaded();
  await send('Page.navigate', { url }); await Promise.race([done, wait(15000)]);
  await run('Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 3000))]).then(() => new Promise(r => setTimeout(r, 400)))');
  const m = await run(`(() => { const d = document.documentElement; const vis = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 2 && r.height > 2 && s.visibility !== 'hidden' && s.display !== 'none'; };
    const lum = (c) => { const v = (c.match(/[\\d.]+/g) || [0, 0, 0]).slice(0, 3).map((x) => { x = x / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
    const bgOf = (e) => { for (let p = e; p; p = p.parentElement) { const c = getComputedStyle(p).backgroundColor; if (c && !/rgba\\(0, 0, 0, 0\\)|transparent/.test(c)) return c; } return 'rgb(255, 255, 255)'; };
    let low = 0, ex = ''; for (const e of document.querySelectorAll('h1,h2,h3,p,td,a,span,li')) { if (!vis(e) || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue; const a = lum(getComputedStyle(e).color), b = lum(bgOf(e)), r = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); if (r < 3) { low++; ex = ex || e.textContent.trim().slice(0, 40); } }
    return { h: Math.max(d.scrollHeight, document.body.scrollHeight), wide: d.scrollWidth - d.clientWidth, low, ex }; })()`);
  await send('Emulation.setDeviceMetricsOverride', { width, height: Math.min(m.h, 12000), deviceScaleFactor: 1, mobile: width < 600 });
  await wait(200);
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(outDir, `${name}.png`), Buffer.from(shot.data, 'base64'));
  if (m.wide > 1) notes.push(`FIX   ${name}: scrolls sideways by ${m.wide}px.`);
  if (m.low) notes.push(`${dark ? 'FIX ' : 'LOOK'}  ${name}: ${m.low} text${m.low > 1 ? 's' : ''} under 3:1 against the ground, e.g. "${m.ex}".`);
  return `${name}.png ${width} × ${m.h}`;
}

const made = [await view('desktop', 640), await view('phone', 375), await view('phone-dark', 375, { dark: true }), await view('no-images', 640, { images: false })];
console.log(made.map((m) => `wrote ${join(outDir, m.split(' ')[0])}  (${m.split(' ').slice(1).join(' ')})`).join('\n'));
console.log(notes.length ? '\n' + notes.join('\n') : '\nNo sideways scrolling, no text lost in dark mode.');
console.log('\nOpen the pictures and look. Then send a real test to Gmail, Outlook and an iPhone.');
await finish(notes.some((n) => n.startsWith('FIX')) ? 1 : 0);
