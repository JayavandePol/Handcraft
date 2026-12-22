#!/usr/bin/env node
/*
 * collect.mjs: visits every site in compare.json the way a stranger does, and lays them side by side.
 * Node 22 and an installed Chrome, Edge or Chromium, no packages. It clicks nothing, accepts no cookies,
 * sends no form and opens a handful of pages per site, one after the other, like a person would.
 *
 *   node collect.mjs [compare.json] [--out .compare] [--only id,id] [--again] [--pages n]
 *
 * compare.json needs "us" (or null) and "others": { id, name, address, pages? }. "depth" decides how much:
 *   quick      3 pages per site, no slow-phone measurement
 *   thorough   6 pages per site, slow phone, sitemap, domain and mail
 * A site that was visited is not visited again, unless --again.
 *
 * Writes <out>/<id>/…       what visit.mjs and domain.mjs bring back
 *        <out>/sides.json   per site: first words, buttons, prices with their line, colours, letters, weight
 *                           and what they have in common: the same words, the same colours, the same letters
 *        <out>/wall-1440.jpg, wall-390.jpg   every first screen in one picture. Look at these first.
 */
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { browser } from './browser.mjs';

const argv = process.argv.slice(2), opt = (n, d) => { const i = argv.indexOf(`--${n}`); return i < 0 ? d : argv[i + 1]; };
const file = argv.find((a, i) => !a.startsWith('--') && !/^--(out|only|pages)$/.test(argv[i - 1] || '')) || 'compare.json';
if (!existsSync(file)) { console.error(`Not found: ${file}. Write it first: "us", "others" and "depth", see references/report.md.`); process.exit(2); }
const C = JSON.parse(readFileSync(file, 'utf8')), out = resolve(opt('out', '.compare')), here = dirname(fileURLToPath(import.meta.url)), thorough = C.depth !== 'quick';
const sites = [...(C.us?.address ? [{ ...C.us, id: 'us' }] : []), ...(C.others || [])];
if (!(C.others || []).length) { console.error('No "others" in compare.json. Find them first, and let the user approve the list.'); process.exit(2); }
for (const s of sites) if (!/^[a-z0-9-]+$/.test(s.id || '') || !s.address) { console.error(`Each site needs an "id" of small letters and an "address": ${JSON.stringify(s).slice(0, 120)}`); process.exit(2); }
if (new Set(sites.map((s) => s.id)).size < sites.length) { console.error('Two sites have the same id.'); process.exit(2); }
mkdirSync(out, { recursive: true });
const node = (args) => new Promise((r) => { const p = spawn(process.execPath, args, { stdio: ['ignore', 'pipe', 'pipe'] }); let t = ''; p.stdout.on('data', (d) => (t += d)); p.stderr.on('data', (d) => (t += d)); const k = setTimeout(() => p.kill(), 420000); p.on('close', (code) => { clearTimeout(k); r({ code, t }); }); });
const json = (f) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null);
const only = opt('only')?.split(','), again = argv.includes('--again'), pages = opt('pages', thorough ? '6' : '3');

/* ---- visit, three at a time ---- */
const queue = sites.filter((s) => (!only || only.includes(s.id)) && (again || !existsSync(join(out, s.id, 'site.json')))), failed = {};
if (queue.length) console.log(`Visiting ${queue.length} site${queue.length > 1 ? 's' : ''}, ${pages} pages each. This takes a minute or two per site.`);
await Promise.all(Array.from({ length: 3 }, async () => {
  while (queue.length) {
    const s = queue.shift(), dir = join(out, s.id), r = await node([join(here, 'visit.mjs'), s.address, ...(s.pages || []), '--out', dir, '--pages', pages, '--clean', ...(thorough ? ['--links', '30'] : ['--fast']), ...(s.hide ? ['--hide', s.hide] : [])]);
    if (!existsSync(join(dir, 'site.json'))) { failed[s.id] = r.t.trim().split('\n').at(-1)?.slice(0, 200) || 'no answer'; console.log(`  ?     ${s.id}: ${failed[s.id]}`); continue; }
    writeFileSync(join(dir, 'visit.txt'), r.t); if (thorough) await node([join(here, 'domain.mjs'), ...(existsSync(resolve(s.address)) ? [s.address] : []), '--site', join(dir, 'site.json'), '--sample', '12']);
    console.log(`  done  ${s.id}`);
  }
}));

/* ---- side by side ---- */
const flat = (s) => String(s || '').toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim();
let b; try { b = await browser(); } catch (e) { console.error(e.message); process.exit(2); }
const img = (f) => `data:image/jpeg;base64,${readFileSync(f).toString('base64')}`, seen = sites.filter((s) => existsSync(join(out, s.id, 'site.json'))), sides = {};
try {
  await b.goto('about:blank', 50);
  for (const s of seen) {
    const S = json(join(out, s.id, 'site.json')), D = json(join(out, s.id, 'domain.json')), h = S.pages[0], m = h.views[390], d = h.views[1440];
    if (h.status >= 400) { failed[s.id] = `the site answers with ${h.status}`; continue; }
    /* which colours fill the first screen: near ones together, in order of surface */
    const colours = await b.run(async (src) => { const i = new Image(); i.src = src; await i.decode(); const c = document.createElement('canvas'); c.width = 160; c.height = 100; const g = c.getContext('2d'); g.drawImage(i, 0, 0, 160, 100); const p = g.getImageData(0, 0, 160, 100).data, box = new Map(); for (let k = 0; k < p.length; k += 4) { const q = [p[k], p[k + 1], p[k + 2]], id = q.map((v) => v >> 4).join(); const e = box.get(id) || [0, 0, 0, 0]; e[0]++; q.forEach((v, j) => (e[j + 1] += v)); box.set(id, e); } const list = []; for (const e of [...box.values()].sort((x, y) => y[0] - x[0])) { const q = e.slice(1).map((v) => v / e[0]), near = list.find((l) => Math.hypot(...l.c.map((v, j) => v - q[j])) < 46); if (near) near.n += e[0]; else list.push({ n: e[0], c: q }); } return list.sort((x, y) => y.n - x.n).slice(0, 5).map((l) => ({ hex: '#' + l.c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join(''), part: Math.round((l.n / 16000) * 100) })).filter((l) => l.part); }, img(join(out, s.id, d.first_shot)));
    const text = S.pages.map((p) => `${p.views[390].text}\n${p.views[1440].text}`).join('\n'), lines = [...new Set(text.split('\n').map((l) => l.trim()).filter(Boolean))];
    const heads = d.items.filter((x) => x.size && x.text.length > 3).sort((x, y) => y.size - x.size), bodyFont = Object.entries(d.items.filter((x) => x.size && x.size < 21).reduce((a, x) => ((a[x.font] = (a[x.font] || 0) + x.text.length), a), {})).sort((x, y) => y[1] - x[1])[0]?.[0];
    const state = (id) => D?.checks.find((c) => c.id === id)?.state || 'unknown';
    sides[s.id] = {
      name: s.name, address: s.address, date: S.date, pages: S.pages.map((p) => ({ name: p.name, url: p.final })), title: m.title, description: m.description, lang: m.lang,
      h1: d.headings.filter((x) => x.startsWith('h1')).map((x) => x.slice(3)), largest: heads[0]?.text.slice(0, 120) || '', headings: [...new Set(S.pages.flatMap((p) => p.views[1440].headings))].slice(0, 40), first: d.first.words.slice(0, 500), buttons: d.first.actions.slice(0, 12), contact: m.contact,
      prices: lines.map((l, i) => [l, lines[i - 1]]).filter(([l]) => /(?:[€$£]\s?\d|\d[\d.,]*\s?(?:€|EUR\b|USD\b)|\b\d+,-)/.test(l)).map(([l, p]) => (l.length < 14 && p ? `${p} | ${l}` : l).slice(0, 160)).slice(0, 40),
      colours, letters: { titles: heads[0]?.font || '', text: bodyFont || '', largest: heads[0]?.size || 0 }, words: m.words,
      technique: { kB: m.load.kB, slow: S.slow?.lcp || null, jumps: m.cls, hard: m.items.filter((x) => x.contrast && x.contrast < x.needs && x.text.length > 1).length, wide: m.wide > 1, description: !!m.description, share: !!m.share, broken: S.links ? S.links.broken.length : null, https: state('https'), sitemap: state('sitemap'), dmarc: state('dmarc'), spf: state('spf') },
      blocked: S.blocked || [], text: text.slice(0, 120000),
    };
  }
  /* the walls */
  for (const w of [1440, 390]) {
    const list = seen.filter((s) => sides[s.id]), cols = w === 390 ? Math.min(list.length, 6) : Math.min(list.length, 3), cw = w === 390 ? 260 : 560, ih = Math.round(cw * (w === 390 ? 844 / 390 : 900 / 1440)); if (!list.length) break;
    await b.send('Emulation.setDeviceMetricsOverride', { width: cols * (cw + 16) + 16, height: Math.ceil(list.length / cols) * (ih + 46) + 16, deviceScaleFactor: 1, mobile: false }); await b.goto('about:blank', 50);
    await b.run(async (L, c, cw2) => { document.body.style.cssText = `margin:16px;background:#fff;display:grid;gap:16px;grid-template-columns:repeat(${c},${cw2}px);font:600 15px Arial`; for (const x of L) { const e = document.createElement('div'), i = new Image(), t = document.createElement('p'); i.src = x.src; i.style.cssText = 'width:100%;display:block;outline:1px solid #999'; t.textContent = x.name; t.style.margin = '7px 0 0'; e.append(i, t); document.body.append(e); await i.decode(); } return new Promise((r) => setTimeout(r, 150)); }, list.map((s) => ({ name: s.name, src: img(join(out, s.id, json(join(out, s.id, 'site.json')).pages[0].views[w].first_shot)) })), cols, cw);
    writeFileSync(join(out, `wall-${w}.jpg`), Buffer.from((await b.send('Page.captureScreenshot', { format: 'jpeg', quality: 86 })).data, 'base64'));
  }
} finally { await b.close(); }

/* ---- what they have in common: groups of words on two sites or more, longest first ---- */
const LEGAL = /cookie|privacy|javascript|copyright|©|all rights|alle rechten|voorwaarden|newsletter|nieuwsbrief|inloggen|log in|winkelwagen|warenkorb|@|https?:|\d{4}\s?[a-z]{2}\b/i, SMALL = new Set('de het een en of in op aan van voor met bij is zijn wordt te om dat die dit er je jij jouw wij we ons onze u uw ik als ook niet naar uit over tot door maar dan nog the a an and or in on at of for with by is are be to that this it you your we our us as not from out over up but der die das ein eine einen und oder im am auf für mit bei ist sind wird zu dass es sie ihr ihre wir uns unser unsere als auch nicht nach aus über bis durch aber'.split(' '));
const ids = Object.keys(sides), grams = new Map();
for (const id of ids) for (const line of new Set(sides[id].text.split(/[\n.!?:;•|]+/).map(flat))) { if (LEGAL.test(line)) continue; const w = line.match(/[\p{L}\p{N}'’-]+/gu) || []; for (let n = 2; n <= 7; n++) for (let i = 0; i + n <= w.length; i++) { const g = w.slice(i, i + n), real = g.filter((x) => !SMALL.has(x) && x.length > 3 && !/^\d/.test(x)); if (real.length < 2 || SMALL.has(g[0]) && n < 4 || SMALL.has(g.at(-1))) continue; const k = g.join(' '); if (!grams.has(k)) grams.set(k, new Map()); if (!grams.get(k).has(id)) grams.get(k).set(id, line.slice(0, 160)); } }
const place = new Set((C.place || '').toLowerCase().split(/[\s,]+/).filter(Boolean)); let same = [...grams].filter(([k, v]) => v.size > 1 && !k.split(' ').some((w) => place.has(w))).sort((x, y) => y[1].size - x[1].size || y[0].length - x[0].length); const kept = []; for (const g of same) if (!kept.some((k) => k[1].size >= g[1].size && (` ${k[0]} `.includes(` ${g[0]} `)))) kept.push(g);
const lone = new Map(); for (const id of ids) for (const w of new Set(flat(`${sides[id].first} ${sides[id].headings.join(' ')} ${sides[id].description}`).match(/\p{L}{5,}/gu) || [])) if (!SMALL.has(w) && !place.has(w)) lone.set(w, [...(lone.get(w) || []), id]);
const hue = (h) => { const [r, g, l] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), M = Math.max(r, g, l), m = Math.min(r, g, l), c = M - m; if (c < 0.12) return M > 0.86 ? 'white' : M < 0.25 ? 'black' : 'grey'; const a = (60 * (M === r ? ((g - l) / c + 6) % 6 : M === g ? (l - r) / c + 2 : (r - g) / c + 4)); return a < 18 || a >= 340 ? 'red' : a < 45 ? (M < 0.6 ? 'brown' : 'orange') : a < 70 ? 'yellow' : a < 165 ? 'green' : a < 200 ? 'teal' : a < 255 ? 'blue' : a < 290 ? 'purple' : 'pink'; };
const by = (f) => { const m = {}; for (const id of ids) for (const k of new Set(f(sides[id]))) if (k) (m[k] ||= []).push(id); return Object.fromEntries(Object.entries(m).sort((x, y) => y[1].length - x[1].length)); };
const common = { phrases: kept.slice(0, 40).map(([k, v]) => ({ words: k, who: Object.fromEntries(v) })), words: Object.fromEntries([...lone].filter(([, v]) => v.length > Math.max(1, ids.length / 2)).sort((x, y) => y[1].length - x[1].length).slice(0, 30)), colours: by((x) => x.colours.filter((c) => c.part >= 4).map((c) => hue(c.hex))), letters: by((x) => [x.letters.titles]) };
writeFileSync(join(out, 'sides.json'), JSON.stringify({ date: new Date().toISOString().slice(0, 10), depth: thorough ? 'thorough' : 'quick', sides, common, failed }, null, 1));

/* ---- in short ---- */
for (const id of ids) { const x = sides[id]; console.log(`\n== ${id}  ${x.name}  ${x.pages.map((p) => p.name).join(', ')}`); console.log(`  says     "${(x.h1[0] || x.largest).slice(0, 110)}"${x.h1[0] && x.largest && flat(x.h1[0]) !== flat(x.largest) ? `, largest text "${x.largest.slice(0, 70)}"` : ''}`); console.log(`  buttons  ${x.buttons.slice(0, 8).join(' | ') || 'none on the first screen'}`); console.log(`  prices   ${x.prices.slice(0, 6).join('  ·  ') || 'none on these pages'}`); console.log(`  looks    ${x.colours.map((c) => `${c.hex} ${c.part}%`).join(', ')}; ${x.letters.titles} ${x.letters.largest}px, text ${x.letters.text}`); console.log(`  weighs   ${x.technique.kB} kB${x.technique.slow ? `, slow phone ${(x.technique.slow / 1000).toFixed(1)} s` : ''}, ${x.technique.hard} texts hard to read${x.blocked.length ? `. Not reached: ${x.blocked.slice(0, 5).join(', ')}` : ''}`); }
console.log(`\nThe same words on more than one site:`); for (const p of common.phrases.slice(0, 14)) console.log(`  ${Object.keys(p.who).length}×  ${p.words}   (${Object.keys(p.who).join(', ')})`); if (!common.phrases.length) console.log('  none');
console.log(`Colours: ${Object.entries(common.colours).filter(([, v]) => v.length > 1).map(([k, v]) => `${k} ${v.length}×`).join(', ') || 'all different'}. Letters in titles: ${Object.entries(common.letters).map(([k, v]) => `${k} ${v.length}×`).join(', ')}.`);
for (const [id, why] of Object.entries(failed)) console.log(`\n?  ${id} could not be seen: ${why}. Do not write anything about this site from memory. Leave it out, or ask the user for screenshots.`);
console.log(`\nNow look at: ${join(out, 'wall-1440.jpg')}  ${join(out, 'wall-390.jpg')}\nEverything, with all texts: ${join(out, 'sides.json')}`);
process.exitCode = ids.filter((i) => i !== 'us').length ? 0 : 1;
