#!/usr/bin/env node
/*
 * share.mjs: turns an HTML file into the picture that shows when a link is shared.
 *   node share.mjs <share.html> [--out share.png] [--size 1200x630]
 * Start from kit/share.html, with the site's own fonts, colours and picture.
 */
import { existsSync, writeFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { browser } from './browser.mjs';
const argv = process.argv.slice(2), opt = (k) => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : null), file = argv.find((a, i) => !a.startsWith('--') && !['--out', '--size'].includes(argv[i - 1]));
if (!file || !existsSync(file)) { console.error('Usage: node share.mjs <share.html> [--out share.png] [--size 1200x630]'); process.exit(2); }
const [w, h] = (opt('--size') || '1200x630').split('x').map(Number), out = resolve(opt('--out') || 'share.png');
let b; try { b = await browser(); } catch (e) { console.error(e.message); process.exit(2); }
try {
  await b.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  const bad = await b.goto(pathToFileURL(resolve(file)).href, 300); if (bad) throw new Error(bad);
  const m = await b.run(async () => { await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 4000))]); const small = [...document.querySelectorAll('body *')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 32).map((e) => e.textContent.trim().slice(0, 40)); return { over: document.documentElement.scrollHeight > innerHeight + 1 || document.documentElement.scrollWidth > innerWidth + 1, small, left: /\{\{\w+\}\}/.test(document.body.textContent) }; });
  writeFileSync(out, Buffer.from((await b.send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  console.log(`wrote ${out}  ${w} × ${h}, ${Math.round(statSync(out).size / 1024)} kB`);
  if (m.left) console.log('FIX   A {{placeholder}} from the kit is still there.'); if (m.over) console.log('FIX   Something falls outside the picture.'); for (const s of m.small) console.log(`LOOK  Under 32px, unreadable in a chat: "${s}"`);
  process.exitCode = m.left || m.over ? 1 : 0;
} catch (e) { console.error(e.message); process.exitCode = 2; } finally { await b.close(); }
