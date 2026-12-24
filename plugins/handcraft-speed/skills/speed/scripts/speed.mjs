#!/usr/bin/env node
/*
 * speed.mjs: how long somebody on the street waits for a page, what makes it slow, and whether it got better without looking different.
 *
 *   node speed.mjs measure <address or folder> [page…] [--as before] [--runs 5]     open each page on a slow phone, a few times
 *   node speed.mjs without <address or folder> <part of a file address>… [--page /] once with and once without those files
 *   node speed.mjs pictures <file or folder>… [--widths 480,960,1600] [--quality 82] [--out folder]   light WebP copies
 *   node speed.mjs compare [before] [after]                                         numbers, look, words and buttons side by side
 *
 * Everything goes in .speed/ (or --dir). Clicks nothing, sends nothing, accepts nothing. Exit code 1 when something was lost.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { browser, wait } from './browser.mjs';
import { serve } from './serve.mjs';
import { causes, kept } from './causes.mjs';
import { visitor, SLOW } from './visit.mjs';
import { pictures } from './pictures.mjs';
import { compare } from './compare.mjs';

const argv = process.argv.slice(2), FLAGS = ['as', 'runs', 'page', 'widths', 'quality', 'out', 'dir', 'hide'], opt = (n, d) => { const i = argv.indexOf(`--${n}`); return i < 0 ? d : argv[i + 1]; };
const [what, ...rest] = argv.filter((a, i) => !a.startsWith('--') && !FLAGS.includes((argv[i - 1] || '').replace(/^--/, ''))), dir = resolve(opt('dir', '.speed'));
const stop = (t) => { console.error(t); process.exit(2); }, sec = (ms) => `${(ms / 1000).toFixed(1)} s`, mid = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
if (!['measure', 'without', 'pictures', 'compare'].includes(what) || (what !== 'compare' && !rest.length)) stop(readFileSync(new URL(import.meta.url), 'utf8').split('*/')[0].split('\n').slice(3, 11).map((l) => l.replace(/^ \* ?/, '')).join('\n'));
const runs = Math.max(1, Math.min(9, +opt('runs', 3) || 3)), good = { fcp: 1800, lcp: 2500, cls: 0.1, busy: 200 };

const place = async (x) => {
  if (/^https?:\/\//.test(x)) return { address: x, local: /^https?:\/\/(localhost|127\.|\[::1\]|[^/]+\.(test|local)\b)/.test(x), close() {} };
  if (existsSync(x)) return { ...(await serve(x)), local: true, folder: x };
  if (/^[\w-]+(\.[\w-]+)+(\/|$)/.test(x)) return { address: `https://${x}`, local: false, close() {} };
  stop(`Not found: ${x}. Give an address or the folder with the finished site.`);
};
const several = async (v, url, n) => { const all = []; let cut = false; for (let i = 0; i < n; i++) { cut = (await v.go(url)).cut || cut; all.push(await v.read()); } const m = all.find((r) => r.lcp === mid(all.map((x) => x.lcp))); const span = (k) => [Math.min(...all.map((r) => r[k])), Math.max(...all.map((r) => r[k]))]; return { ...m, busy: mid(all.map((r) => r.busy)), cls: mid(all.map((r) => r.cls)), fcp: mid(all.map((r) => r.fcp)), range: { fcp: span('fcp'), lcp: span('lcp'), cls: span('cls'), busy: span('busy') }, cut }; };
const kBof = (net, t) => Math.round(net.filter((r) => !t || t.includes(r.type)).reduce((n, r) => n + (r.bytes || r.got || 0), 0) / 1024);

/* the picture of a whole page, with everything loaded and nothing moving */
async function portrait(b, v, url, width, file, hide) {
  await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await v.screen(width, width < 700); await b.send('Emulation.setDeviceMetricsOverride', { width, height: width < 700 ? 844 : 900, deviceScaleFactor: 1, mobile: width < 700 }); await v.go(url, { quiet: 900, max: 30000 });
  await b.run(async (h) => { const s = document.createElement('style'); s.textContent = `${h ? `${h}{display:none!important}` : ''}`; document.head.append(s); for (let y = 0; y < Math.min(document.documentElement.scrollHeight, 20000); y += innerHeight * 0.7) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 120)); } scrollTo({ top: 0, behavior: 'instant' }); await Promise.race([Promise.all([...document.images].filter((i) => !i.complete).map((i) => new Promise((r) => { i.onload = i.onerror = r; }))), new Promise((r) => setTimeout(r, 6000))]); await document.fonts.ready; document.getAnimations().forEach((a) => { try { a.finish(); } catch { a.pause(); a.currentTime = 0; } }); document.querySelectorAll('video').forEach((x) => { x.pause(); x.currentTime = 0; }); }, hide || ''); await wait(700);
  const h = Math.min(await b.run(() => document.documentElement.scrollHeight), 14000); writeFileSync(file, Buffer.from((await b.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width, height: h, scale: 1 } })).data, 'base64')); return v.words();
}
/* what is on the screen while somebody waits: one frame each half second */
async function film(b, v, url, base) {
  const shots = []; b.on['Page.screencastFrame'] = (p) => { shots.push([p.metadata.timestamp, p.data]); b.send('Page.screencastFrameAck', { sessionId: p.sessionId }).catch(() => {}); };
  let t0 = null; const was = b.on['Network.requestWillBeSent']; b.on['Network.requestWillBeSent'] = (p) => { if (t0 === null && p.type === 'Document' && p.request.url.startsWith('http')) t0 = p.wallTime; was(p); };
  await b.send('Page.startScreencast', { format: 'jpeg', quality: 60, maxWidth: 240, maxHeight: 520 }); await v.go(url); await b.send('Page.stopScreencast'); b.on['Network.requestWillBeSent'] = was;
  const frames = []; for (let s = 0; s <= 30; s += 0.5) { const f = shots.filter(([t]) => t - t0 <= s && t >= t0).at(-1); frames.push(f ? f[1] : null); } writeFileSync(base, JSON.stringify(frames)); return frames.length;
}
async function coverage(b, v, url) {
  await b.send('Profiler.enable'); await b.send('Profiler.startPreciseCoverage', { callCount: false, detailed: true }); await b.send('DOM.enable'); await b.send('CSS.enable'); const css = {}; b.on['CSS.styleSheetAdded'] = ({ header: h }) => { if (h.sourceURL && !h.isInline) css[h.styleSheetId] = { url: h.sourceURL, size: h.length, used: 0 }; }; await b.send('CSS.startRuleUsageTracking');
  const out = []; try { await v.go(url, { quiet: 900, max: 30000 }); const js = (await b.send('Profiler.takePreciseCoverage')).result, { ruleUsage } = await b.send('CSS.stopRuleUsageTracking'); for (const r of ruleUsage) if (r.used && css[r.styleSheetId]) css[r.styleSheetId].used += r.endOffset - r.startOffset; for (const c of Object.values(css)) out.push({ url: c.url, size: c.size, unused: Math.max(0, c.size - c.used) });
    for (const s of js) { if (!/^https?:/.test(s.url)) continue; const size = Math.max(0, ...s.functions.flatMap((f) => f.ranges.map((r) => r.endOffset))); if (size < 20000) continue; const flag = new Uint8Array(size).fill(1); for (const f of s.functions) for (const r of f.ranges) flag.fill(r.count ? 1 : 0, r.startOffset, r.endOffset); out.push({ url: s.url, size, unused: flag.reduce((n, x) => n + (x ? 0 : 1), 0) }); }
  } finally { await b.send('Profiler.stopPreciseCoverage'); await b.send('Profiler.disable'); await b.send('CSS.disable'); await b.send('DOM.disable'); } return out;
}
const table = (r) => { const row = (n, x, y) => `  ${n.padEnd(34)}${x.padStart(9)}   ${y}`; const say = (k, f) => (r.range[k][0] === r.range[k][1] ? '' : `(${f(r.range[k][0])} to ${f(r.range[k][1])})`), ok = (k) => (r[k] <= good[k] ? 'good ' : 'slow '); return [row('First thing to see', sec(r.fcp), `${ok('fcp')} ${say('fcp', sec)}`), row('Largest part there', sec(r.lcp), `${ok('lcp')} ${say('lcp', sec)}`), row('Jumps', String(r.cls), `${r.cls <= good.cls ? 'good ' : 'jumps'} ${say('cls', String)}`), row('Phone too busy to answer', `${r.busy} ms`, `${ok('busy')} ${say('busy', (x) => `${x} ms`)}`), row('Weight', `${r.weight.all} kB`, `pictures ${r.weight.pictures}, scripts ${r.weight.scripts}, letters ${r.weight.letters}, styles ${r.weight.styles}, video ${r.weight.video}`), row('Files', String(r.net.length), `from ${new Set(r.net.map((x) => new URL(x.url).host)).size} hosts`)].join('\n'); };

let b, at; try {
  if (what === 'compare') { b = await browser(); process.exitCode = await compare(b, dir, rest[0] || 'before', rest[1] || 'after'); }
  else if (what === 'pictures') { b = await browser(); const w = opt('widths', '').split(',').map(Number).filter((n) => n > 0); await pictures(b, rest, { widths: w, quality: Math.max(30, Math.min(100, +opt('quality', 82) || 82)), out: opt('out') }); }
  else {
    at = await place(rest[0]); b = await browser(); const v = await visitor(b), full = (p) => new URL(p, at.address).href; mkdirSync(dir, { recursive: true });
    if (what === 'measure') {
      const as = opt('as', 'before').replace(/[^\w-]/g, ''), pages = rest.slice(1).length ? rest.slice(1) : [new URL(at.address).pathname + new URL(at.address).search], out = { from: at.folder || at.address, local: at.local, date: new Date().toISOString(), runs, how: SLOW.say, pages: [] };
      for (const path of pages) {
        const url = full(path), name = `${new URL(url).pathname.replace(/^\/|\/$|\.html?$/g, '').replace(/[^\w-]+/g, '-') || 'home'}`; process.stderr.write(`${path}: slow phone, ${runs} times…\n`);
        await b.send('Emulation.setEmulatedMedia', { features: [] }); await v.screen(390, true); await v.slow(true); const r = await several(v, url, runs); await film(b, v, url, join(dir, `${as}-${name}-film.json`)); await v.slow(false);
        process.stderr.write(`${path}: what is used, and how it looks…\n`); r.unused = await coverage(b, v, url); const now = await v.read(); r.server = now.answer; r.address = url; const doc = r.net.find((x) => x.type === 'Document' && !x.moved);
        r.weight = { all: kBof(r.net), pictures: kBof(r.net, ['Image']), scripts: kBof(r.net, ['Script']), letters: kBof(r.net, ['Font']), styles: kBof(r.net, ['Stylesheet']), video: kBof(r.net, ['Media']) };
        r.words = await portrait(b, v, url, 390, join(dir, `${as}-${name}-390.png`), opt('hide')); await portrait(b, v, url, 1440, join(dir, `${as}-${name}-1440.png`), opt('hide')); r.causes = causes(r, { local: at.local }); out.pages.push({ path, name, ...r });
        console.log(`\n${r.title || path}  ${path}${r.kind ? `  (${r.kind})` : ''}\n${table(r)}`); if (doc?.status >= 400) { console.log(`\nFIX   This page answers ${doc.status}. These are the numbers of an error page.`); process.exitCode = 1; } if (r.cut) console.log('\nLOOK  The page never said it was finished within a minute. The numbers are what was there by then.');
        for (const c of r.causes) console.log(`\n${c.level === 'first' ? 'FIRST' : 'ALSO '} ${c.id}: ${c.what}${c.kB ? `, ${c.kB} kB` : ''}\n${c.where.map((w) => `        ${w}`).join('\n')}${c.more ? `\n        and ${c.more} more` : ''}`);
        const away = [...new Set(r.net.filter(kept).map((x) => new URL(x.url).host))]; if (away.length) console.log(`\nLOOK  Could not be reached from here, so what it costs is not in these numbers: ${away.join(', ')}. In a cloud session: ask the user to allow ${away.length > 1 ? 'them' : 'it'} in the network settings.`);
        if (r.errors.length) console.log(`\nLOOK  Scripts that give an error already: ${r.errors.join(' | ')}`);
      }
      writeFileSync(join(dir, `${as}.json`), JSON.stringify(out, null, 1));
      console.log(`\nOn a slow phone: ${SLOW.say}. The middle of ${runs}.${at.local ? ' From this computer: the server, compression and cache of the real host are not in it.' : ''}\nwrote ${join(dir, `${as}.json`)} and its pictures. Look at ${as}-…-390.png: is that the page, or a cookie notice or a wall?`);
    } else {
      const url = full(opt('page', new URL(at.address).pathname)), parts = rest.slice(1); if (!parts.length) stop('Name what to leave out: a host (chat.example.com) or a part of a file name (slider).');
      const times = Math.max(3, runs); await v.screen(390, true); await v.go(url, { quiet: 600 }); await v.slow(true); const w = [], o = []; let gone = [];
      for (let i = 0; i < times; i++) { process.stderr.write(`${i + 1} of ${times}…\n`); await v.block([]); await v.go(url); w.push(await v.read()); await v.block(parts.map((p) => `*${p}*`)); await v.go(url); const r = await v.read(); o.push(r); gone = r.net.filter((x) => x.stopped); } // in turns, so that a slow moment of the site hits both
      const row = (n, k, f, noise) => { const a = w.map((r) => r[k]), z = o.map((r) => r[k]), clear = (Math.max(...z) < Math.min(...a) || Math.min(...z) > Math.max(...a)) && Math.abs(mid(a) - mid(z)) >= noise; console.log(`  ${n.padEnd(28)}${f(mid(a)).padStart(9)}${f(mid(z)).padStart(11)}   ${clear ? (mid(z) < mid(a) ? `${f(Math.round((mid(a) - mid(z)) * 1000) / 1000)} less` : 'worse') : 'no clear difference'}`); };
      if (!gone.length) { console.log(`FIX   Nothing on ${url} matches ${parts.join(', ')}. See "others" in measure for the names.`); process.exitCode = 1; }
      else { console.log(`\n${url}\n  ${''.padEnd(28)}${'with'.padStart(9)}${'without'.padStart(11)}`); row('First thing to see', 'fcp', sec, 100); row('Largest part there', 'lcp', sec, 100); row('Jumps', 'cls', String, 0.01); row('Phone too busy to answer', 'busy', (x) => `${Math.round(x)} ms`, 50); const k = (l) => kBof(l.at(-1).net); console.log(`  ${'Weight'.padEnd(28)}${`${k(w)} kB`.padStart(9)}${`${k(o)} kB`.padStart(11)}\n\n${gone.length} request${gone.length > 1 ? 's' : ''} left out: ${[...new Set(gone.map((x) => x.url.slice(0, 90)))].slice(0, 6).join('\n  ')}\nThis says what it costs, not that it can go. Whoever uses it decides.`); }
    }
  }
} catch (e) { console.error(e.message); process.exitCode = 2; } finally { await b?.close(); at?.close(); }
