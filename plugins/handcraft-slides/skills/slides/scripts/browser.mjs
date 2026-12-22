/* browser.mjs: drives an installed Chrome, Edge or Chromium for the other scripts. Node 22, no packages. Other browser: CHROME_PATH=/path */
import { existsSync, readFileSync, rmSync, mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawn } from 'node:child_process';

export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export async function browser() {
  if (typeof WebSocket === 'undefined') throw new Error(`This needs Node 22 or newer, this is ${process.version}.`);
  const env = process.env;
  const exe = [env.CHROME_PATH, ...[env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA].filter(Boolean).flatMap((b) => [`${b}/Google/Chrome/Application/chrome.exe`, `${b}/Microsoft/Edge/Application/msedge.exe`]),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/snap/bin/chromium'].find((p) => p && existsSync(p));
  if (!exe) throw new Error('No Chrome, Edge or Chromium found. Set CHROME_PATH.');
  const profile = mkdtempSync(join(tmpdir(), 'slides-'));
  const proc = spawn(exe, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--mute-audio', '--disable-extensions', '--allow-file-access-from-files', '--disable-background-networking', ...(process.getuid?.() === 0 ? ['--no-sandbox'] : []), 'about:blank'], { stdio: 'ignore' });
  const close = async () => { try { proc.kill(); } catch { /* gone */ } await wait(300); try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* the system cleans its temp folder */ } };
  let port; for (let i = 0; i < 100 && !port; i++) { await wait(100); try { port = readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch { /* not yet */ } }
  if (!port) { await close(); throw new Error(`The browser did not start: ${exe}`); }
  const page = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0; const pending = new Map(), on = {};
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.j(new Error(m.error.message)) : p.r(m.result); } else on[m.method]?.(m.params); };
  const send = (method, params = {}) => new Promise((r, j) => { pending.set(++id, { r, j }); ws.send(JSON.stringify({ id, method, params })); });
  const run = async (fn, ...a) => { const r = await send('Runtime.evaluate', { expression: `(${fn})(${a.map((x) => JSON.stringify(x)).join(',')})`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  const goto = async (url, settle = 2500) => {
    let loaded; const done = new Promise((r) => { loaded = r; }); on['Page.loadEventFired'] = () => loaded();
    const r = await send('Page.navigate', { url }); if (r.errorText) return r.errorText;
    await Promise.race([done, wait(25000)]); await wait(settle); return null;
  };
  await Promise.all(['Page', 'Runtime', 'Network'].map((d) => send(`${d}.enable`)));
  return { send, run, on, goto, close };
}
