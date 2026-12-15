#!/usr/bin/env node
/*
 * export.mjs: turns brand SVGs into the PNG and ICO files sites and apps ask for.
 * Uses an installed Chrome, Edge or Chromium; no packages. Node 22.
 *
 *   node export.mjs <logo.svg> --png 512,1024 [--bg "#f4efe6"] [--pad 0.1] [--out dir]
 *        PNGs of the logo at these widths, transparent unless --bg
 *   node export.mjs <mark.svg> --icons --bg "#1f2a1d" [--out dir]
 *        favicon.ico (32), icon-192.png, icon-512.png, apple-touch-icon.png (180, on --bg),
 *        and the snippet for <head>. Keep favicon.svg next to them for modern browsers.
 *
 * Other browser: CHROME_PATH=/path/to/browser
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync, mkdtempSync } from 'node:fs';
import { join, resolve, basename, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const argv = process.argv.slice(2), opt = (k, d) => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : d);
const src = argv.find((a, i) => !a.startsWith('--') && !(argv[i - 1] || '').startsWith('--'));
if (!src || !existsSync(src) || (!argv.includes('--icons') && !opt('--png'))) { console.error('Usage: node export.mjs <file.svg> --png 512,1024 | --icons [--bg "#hex"] [--pad 0.1] [--out dir]'); process.exit(2); }
const env = process.env;
const exe = [env.CHROME_PATH, ...[env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA].filter(Boolean).flatMap((b) => [`${b}/Google/Chrome/Application/chrome.exe`, `${b}/Microsoft/Edge/Application/msedge.exe`]),
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/snap/bin/chromium'].find((p) => p && existsSync(p));
if (!exe) { console.error('No Chrome, Edge or Chromium found. Set CHROME_PATH.'); process.exit(2); }

const outDir = resolve(opt('--out', dirname(src))); mkdirSync(outDir, { recursive: true });
const svg = readFileSync(src, 'utf8'), vb = svg.match(/viewBox="([\d.\s-]+)"/)?.[1].trim().split(/\s+/).map(Number);
const aspect = vb ? vb[3] / vb[2] : 1;
const work = mkdtempSync(join(tmpdir(), 'handcraft-'));

function shoot(w, h, { bg = null, pad = 0 } = {}) {
  const page = join(work, `p${w}x${h}.html`), png = join(work, `p${w}x${h}.png`);
  writeFileSync(page, `<!doctype html><html><body style="margin:0;width:${w}px;height:${h}px;display:grid;place-items:center;background:${bg || 'transparent'}"><img src="${pathToFileURL(resolve(src))}" style="width:${w * (1 - 2 * pad)}px;height:${h * (1 - 2 * pad)}px;object-fit:contain"></body></html>`);
  execFileSync(exe, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', `--window-size=${w},${h}`, '--default-background-color=00000000', `--screenshot=${png}`, pathToFileURL(page).href], { stdio: 'ignore' });
  if (!existsSync(png)) throw new Error('The browser made no picture.');
  return readFileSync(png);
}

const made = [];
const save = (name, buf) => { writeFileSync(join(outDir, name), buf); made.push(name); };
const stem = basename(src, '.svg');

if (opt('--png')) for (const w of opt('--png').split(',').map(Number)) save(`${stem}-${w}.png`, shoot(w, Math.round(w * aspect), { bg: opt('--bg'), pad: +opt('--pad', 0) }));

if (argv.includes('--icons')) {
  const bg = opt('--bg'), pad = +opt('--pad', 0.12);
  const p32 = shoot(32, 32, { pad: 0.04 });
  // an .ico that holds one 32px PNG: every browser reads it
  const head = Buffer.alloc(22); head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(1, 4);
  head.writeUInt8(32, 6); head.writeUInt8(32, 7); head.writeUInt8(0, 8); head.writeUInt8(0, 9); head.writeUInt16LE(1, 10); head.writeUInt16LE(32, 12); head.writeUInt32LE(p32.length, 14); head.writeUInt32LE(22, 18);
  save('favicon.ico', Buffer.concat([head, p32]));
  save('icon-192.png', shoot(192, 192, { bg, pad }));
  save('icon-512.png', shoot(512, 512, { bg, pad }));
  save('apple-touch-icon.png', shoot(180, 180, { bg: bg || '#ffffff', pad }));
}
rmSync(work, { recursive: true, force: true });
console.log(made.map((m) => `wrote ${join(outDir, m)}`).join('\n'));
if (argv.includes('--icons')) console.log(`\nIn <head>:\n<link rel="icon" href="/favicon.ico" sizes="32x32">\n<link rel="icon" href="/favicon.svg" type="image/svg+xml">\n<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n\nIn the web app manifest: icon-192.png and icon-512.png.`);
