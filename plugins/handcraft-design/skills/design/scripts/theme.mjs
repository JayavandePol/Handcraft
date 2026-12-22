#!/usr/bin/env node
/*
 * theme.mjs: deal, look at and take over a theme. Node 22, no packages.
 *
 * A theme is a complete page in designs/, with a picture and a design book.
 * A palette is only colour and type, for when you make your own theme.
 *
 *   node theme.mjs pick "natural wine bar in Ghent" [--lead photo,person] [--not a,b]
 *       three themes and two palettes. --lead: photo, person, type, drawing, tool, data, scene, 3d
 *   node theme.mjs list [palettes]
 *   node theme.mjs show <name>                               the design book, picture and code
 *   node theme.mjs add <name> <dir> [--kit motion,scene,3d,shell|none]   write tokens.css and copy the kit
 *   node theme.mjs sheet <palette,palette|family|all> out.html   compare palettes by eye
 *   node theme.mjs check <tokens.css>                        contrast of an edited token file
 *
 * `pick` skips what the last builds used. The log is ~/.handcraft/design-log.json and
 * holds names and dates only. Set HANDCRAFT_LOG=off to switch it off.
 */
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const palettes = JSON.parse(readFileSync(join(root, 'palettes/palettes.json'), 'utf8'));
const designs = readdirSync(join(root, 'designs'), { withFileTypes: true }).filter((d) => d.isDirectory()).map(({ name }) => {
  const [, head, book] = readFileSync(join(root, 'designs', name, 'design.md'), 'utf8').replace(/\r/g, '').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const d = Object.fromEntries(head.split('\n').map((l) => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()]));
  return { ...d, slug: name, for: d.for.split(',').map((s) => s.trim()), book: book.trim(), dir: join(root, 'designs', name) };
});
const [cmd, ...rest] = process.argv.slice(2);
const args = [], opt = {};
for (let i = 0; i < rest.length; i++) { if (rest[i].startsWith('--')) opt[rest[i].slice(2)] = rest[++i]; else args.push(rest[i]); }
const die = (m) => { console.error(m); process.exit(1); };
const design = (slug) => designs.find((d) => d.slug === slug);
const get = (slug) => palettes.find((t) => t.slug === slug) || die(`No theme or palette called "${slug}". Try: node theme.mjs list`);

/* ---------- log ---------- */
const logFile = process.env.HANDCRAFT_LOG === 'off' ? null : process.env.HANDCRAFT_LOG || join(homedir(), '.handcraft', 'design-log.json');
const readLog = () => { try { return JSON.parse(readFileSync(logFile, 'utf8')); } catch { return []; } };
const writeLog = (slug) => { if (!logFile) return; try { mkdirSync(dirname(logFile), { recursive: true }); writeFileSync(logFile, JSON.stringify([...readLog(), { slug, on: new Date().toISOString().slice(0, 10) }].slice(-40), null, 1)); } catch { /* a missing log only costs variety */ } };

/* ---------- colour ---------- */
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const lum = (h) => { const [r, g, b] = rgb(h).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const hex6 = (h) => (h.length === 4 ? `#${h.slice(1).replace(/./g, '$&$&')}` : h);
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

/* ---------- tokens ---------- */
const scales = { // hero, section, title
  large: ['clamp(2.5rem, 1.3rem + 5vw, 5.5rem)', 'clamp(1.85rem, 1.2rem + 2.6vw, 3.5rem)'],
  poster: ['clamp(2.75rem, 1rem + 8vw, 8.5rem)', 'clamp(2rem, 1.2rem + 3.4vw, 4.5rem)'],
  giant: ['clamp(3.25rem, .4rem + 13.5vw, 14rem)', 'clamp(2.25rem, 1.1rem + 4.8vw, 6rem)'],
};
const feels = { // enter, state, easing
  still: [240, 120, '--ease-snap'], calm: [800, 220, '--ease-out'], slow: [1200, 320, '--ease-out'], cinematic: [1100, 260, '--ease-in-out'],
  brisk: [520, 160, '--ease-out'], snappy: [340, 120, '--ease-snap'], springy: [850, 220, '--ease-spring'], mechanical: [300, 90, '--ease-snap'],
};
const fontLink = (t) => `https://fonts.googleapis.com/css2?${t.type.fonts.map((f) => `family=${f}`).join('&')}&display=swap`;
const vary = (t) => (t.type.display === 'Archivo' ? (t.slug === 'sneaker' ? '125%' : '75%') : null);
const tokens = (t) => {
  const c = t.color, y = t.type, f = feels[t.motion.feel];
  return `/* Palette: ${t.slug} (handcraft design). Change values here, nowhere else. */
:root {
  color-scheme: ${t.mode};

  --paper: ${c.paper};
  --surface: ${c.surface};
  --ink: ${c.ink};
  --muted: ${c.muted};
  --accent: ${c.accent};          /* ${t.accentText ? 'safe for text on paper' : 'fills and large type only: ' + ratio(c.accent, c.paper).toFixed(1) + ':1 on paper'} */
  --on-accent: ${c.onAccent};
  --accent-2: ${c.accent2};        /* ${ratio(c.accent2, c.paper).toFixed(1)}:1 on paper${ratio(c.accent2, c.paper) < 3 ? ', decoration only' : ''} */
  --rule: color-mix(in srgb, var(--ink) 22%, transparent);
  --focus: var(--ink);

  --font-display: "${y.display}", ${/mono|courier/i.test(y.display) ? 'monospace' : 'sans-serif'};
  --font-body: "${y.body}", system-ui, sans-serif;
  --display-weight: ${y.weight};
  --display-case: ${y.case === 'upper' ? 'uppercase' : 'none'};
  --display-tracking: ${y.tracking}em;
  --display-leading: ${y.leading};${vary(t) ? `\n  --display-stretch: ${vary(t)};` : ''}

  --text-hero: ${scales[y.scale][0]};
  --text-section: ${scales[y.scale][1]};
  --text-title: clamp(1.2rem, 1.05rem + .6vw, 1.6rem);
  --text-body: clamp(1rem, .96rem + .2vw, 1.125rem);
  --text-small: .875rem;

  --space-1: 4px; --space-2: 8px; --space-3: 12px; --space-4: 16px; --space-5: 24px;
  --space-6: 32px; --space-7: 48px; --space-8: 72px;
  --space-section: clamp(72px, 4rem + 6vw, 176px);
  --edge: clamp(18px, 4vw, 64px);
  --measure: 1320px;

  --radius: ${t.radius}px;
  --radius-control: ${t.radius >= 999 ? '999px' : Math.min(t.radius, 16) + 'px'};

  --dur-enter: ${f[0]}ms;
  --dur-state: ${f[1]}ms;
  --ease: var(${f[2]});
}
`; };

/* ---------- picking ---------- */
const stop = new Set('a an and the for of to in on at with my our your is are we want need make build design website site page landing homepage new modern nice cool app web een de het van voor met op en mijn ik wil maken'.split(' '));
const words = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !stop.has(w));
const stem = (w) => w.replace(/(ing|ers|er|ies|es|s|y)$/, '');
const same = (a, b) => a === b || (stem(a).length > 2 && stem(a) === stem(b));
const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };
const general = new Set('studio shop store club company agency service services tool tools bar house school small local online brand'.split(' ')); // say little about the subject
/** The values of a full design, on top of the standard set, so that the kit finds every token it asks for. */
const designTokens = (d) => {
  const file = ['tokens.css', 'style.css', 'index.html'].map((f) => join(d.dir, f)).find((f) => existsSync(f) && /:root\s*\{/.test(readFileSync(f, 'utf8'))), css = readFileSync(file, 'utf8'), own = css.match(/:root\s*\{([\s\S]*?)\}/)[1];
  const value = Object.fromEntries([...own.matchAll(/(--[\w-]+|color-scheme):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
  if (/^#/.test(value['--surface'] || '') && /^#/.test(value['--ink'] || '') && ratio(hex6(value['--surface']), hex6(value['--ink'])) < 4.5) { value['--ground-2'] = value['--surface']; value['--surface'] = value['--paper']; } // a second ground that carries light text
  const plain = { '--radius': '4px', '--radius-control': '4px', '--dur-enter': '600ms', '--dur-state': '180ms', '--ease': 'var(--ease-out)', 'color-scheme': 'light' };
  const base = tokens(palettes[0]).replace(/[ \t]*\/\*[\s\S]*?\*\/[ \t]*/g, '').split('\n').filter((l) => !/--display-stretch|--accent-2/.test(l)).join('\n');
  const seen = new Set(), out = base.replace(/(--[\w-]+|color-scheme):\s*[^;]+;/g, (m, k) => { seen.add(k); return k in value ? `${k}: ${value[k]};` : k in plain ? `${k}: ${plain[k]};` : m; });
  const more = Object.entries(value).filter(([k]) => !seen.has(k)).map(([k, v]) => `  ${k}: ${v};`).join('\n');
  return `/* Values of the theme ${d.slug}. Change them here, nowhere else. */${out.replace(/\}\s*$/, `${more ? '\n  /* only in this theme */\n' + more + '\n' : ''}}\n`)}`;
};
const designFonts = (d) => readFileSync(join(d.dir, 'index.html'), 'utf8').match(/https:\/\/fonts\.googleapis\.com\/css2[^"]+/)[0].replace(/&amp;/g, '&');

const score = (t, brief) => {
  let s = 0; const hits = [];
  t.for.forEach((k, i) => {
    const kw = words(k), found = kw.filter((w) => brief.some((b) => same(b, w))), own = found.filter((w) => !general.has(w));
    if (found.length && found.length === kw.length) { s += (own.length ? 4 + Math.max(0, 1.5 - i * 0.25) : 0) + own.length * 2 + (found.length - own.length); hits.push(k); } // named first counts most
    else if (found.length) s += own.length ? 1.5 : 0.5;
  });
  const mood = words(t.dir ? `${t.feel} ${t.shows}` : `${t.material} ${t.light} ${t.motion.feel} ${t.family} ${t.mode}`);
  for (const b of brief) if (mood.some((m) => same(m, b))) s += 1;
  return { s, hits };
};
const directed = new Set('premium luxury cinematic immersive awwwards flagship campaign filmisch luxe'.split(' '));
const line = (t, extra = '') => `${t.slug.padEnd(15)} ${t.family.padEnd(11)} ${t.mode.padEnd(6)} ${t.type.display.padEnd(26)} ${t.motion.enter}/${t.motion.scene}`.padEnd(88) + ` ${t.depth}${extra}`;
const card = (t) => [
  `${t.slug}  (${t.family}, ${t.mode})`,
  `  for        ${t.for.join(', ')}`,
  `  colour     paper ${t.color.paper}  ink ${t.color.ink}  surface ${t.color.surface}  accent ${t.color.accent}  second ${t.color.accent2}`,
  `  type       ${t.type.display} ${t.type.weight}${t.type.case === 'upper' ? ', capitals' : ''} (${t.type.scale}) with ${t.type.body}`,
  `  material   ${t.material}`,
  `  light      ${t.light}`,
  `  motion     ${t.motion.feel}; things enter with "${t.motion.enter}"; scroll scene "${t.motion.scene}"`,
  `  depth      ${t.depth}`,
  `  openings   ${t.open.join(', ')}`,
].join('\n');

const sheetOf = (d, extra = '') => [
  `${d.slug}${extra}`,
  `  led by     ${{ photo: 'a photo', person: 'a person in a photo', type: 'type', drawing: 'drawing', tool: 'a working tool', data: 'data', scene: 'a directed scene that scrolls', '3d': 'a 3D scene' }[d.lead]}   (motion ${d.motion}, depth ${d.depth}, ${d.build})`,
  `  feels      ${d.feel}`,
  `  opens with ${d.opens}`,
  `  needs      ${d.shows}`,
  `  for        ${d.for.join(', ')}`,
  `  picture    ${join(d.dir, 'preview.webp')}`,
].join('\n');

const commands = {
  pick() {
    const brief = words(args.join(' ')); if (!brief.length) die('Give the brief: node theme.mjs pick "what it is, for whom"');
    const recent = readLog().slice(-12).map((l) => l.slug), not = new Set((opt.not || '').split(',')), lead = opt.lead?.split(',');
    const rank = (list) => list.filter((t) => !not.has(t.slug)).map((t) => { const r = score(t, brief); return { t, hits: r.hits, s: r.s - (recent.includes(t.slug) ? 20 : 0) + (hash(brief.join('') + t.slug) % 997) * 1e-4 }; }).sort((x, y) => y.s - x.s); // equal scores: another order for every brief
    // what fits by name first; the rest is led by something else every time, so that there is a real choice, and 3D or a directed scene only comes in when it fits
    const list = rank(designs.filter((d) => !lead || lead.includes(d.lead))), out = [], led = (l) => out.some((o) => o.t.lead === l);
    if (!lead && brief.some((w) => directed.has(w))) out.push(...list.filter((x) => words(x.t.feel).includes('cinematic')).slice(0, 1)); // asked for by kind, not by subject
    for (const x of list) if (x.hits.length && out.length < 2 && !out.includes(x)) out.push(x);
    for (const strict of [true, false]) for (const x of list) if (out.length < 3 && !out.includes(x) && (!strict || (!led(x.t.lead) && !['3d', 'scene'].includes(x.t.lead)))) out.push(Object.assign(x, { other: true }));
    console.log('THEMES: open the three pictures before you choose\n');
    for (const x of out) console.log(`${sheetOf(x.t, x.other && out[0].hits.length ? '   (another way in)' : '')}${x.hits.length ? `\n  matched    ${x.hits.join(', ')}` : ''}\n`);
    if (!out.some((x) => x.hits.length)) console.log('None of these was made for this subject. Choose on what leads and how it feels, or make your own theme: references/direction.md.\n');
    console.log('PALETTES: colour and type only, for a theme of your own\n');
    for (const x of rank(palettes.filter((p) => !opt.mode || p.mode === opt.mode)).slice(0, 2)) console.log(card(x.t) + '\n');
    if (recent.length) console.log(`Skipped as recently used: ${[...new Set(recent)].join(', ')}`);
  },
  list() {
    if (args[0] === 'palettes' || palettes.some((t) => t.family === args[0])) { palettes.filter((t) => args[0] === 'palettes' || t.family === args[0]).forEach((t) => console.log(line(t))); return; }
    for (const d of designs) console.log(`${d.slug.padEnd(13)}${d.lead.padEnd(9)}${d.opens}`);
    console.log(`\n${designs.length} themes. Also ${palettes.length} palettes: node theme.mjs list palettes`);
  },
  show() {
    const d = design(args[0]);
    if (d) { console.log(`${sheetOf(d)}\n  code       ${join(d.dir, 'index.html')}\n\n${d.book}\n\nFont link:\n  ${designFonts(d)}`); return; }
    const t = get(args[0]); console.log(`${card(t)}\n\nFont link:\n  ${fontLink(t)}\n\n${tokens(t)}`);
  },
  add() {
    const d = design(args[0]), t = d || get(args[0]), dir = resolve(args[1] || '.'), kit = (opt.kit ?? 'motion').split(','), fonts = d ? designFonts(d) : fontLink(t);
    mkdirSync(dir, { recursive: true });
    const put = (from, to) => { mkdirSync(dirname(join(dir, to)), { recursive: true }); if (existsSync(join(dir, to))) { console.log(`kept    ${to} (already there)`); return; } copyFileSync(join(root, 'kit', from), join(dir, to)); console.log(`copied  ${to}`); };
    if (existsSync(join(dir, 'tokens.css'))) die(`${join(dir, 'tokens.css')} already exists. Edit it, or remove it first.`);
    writeFileSync(join(dir, 'tokens.css'), d ? designTokens(d) : tokens(t)); console.log('wrote   tokens.css');
    put('base.css', 'base.css');
    if (kit.includes('motion')) { put('motion.css', 'motion.css'); put('motion.js', 'motion.js'); }
    if (kit.includes('scene')) { put('scene.css', 'scene.css'); put('scene.js', 'scene.js'); }
    if (kit.includes('shell')) { put('shell.css', 'shell.css'); put('shell.js', 'shell.js'); }
    if (kit.includes('3d')) { for (const f of ['stage.js', 'light.js', 'objects.js']) put(f, f); for (const f of readdirSync(join(root, 'kit/scenes'))) put(`scenes/${f}`, `scenes/${f}`); }
    writeLog(t.slug);
    console.log(`\nIn <head>:\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link rel="stylesheet" href="${fonts.replace(/&/g, '&amp;')}">\n<link rel="stylesheet" href="tokens.css">\n<link rel="stylesheet" href="base.css">${kit.includes('motion') ? '\n<link rel="stylesheet" href="motion.css">' : ''}${kit.includes('scene') ? '\n<link rel="stylesheet" href="scene.css">' : ''}${kit.includes('shell') ? '\n<link rel="stylesheet" href="shell.css">\n<script type="module" src="shell.js"></script>' : ''}`);
    if (kit.includes('3d')) console.log(`<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/"}}</script>\n\nDelete the scenes the page does not import.`);
  },
  check() {
    const css = readFileSync(args[0] || die('Give a token file'), 'utf8'), v = (n) => { const h = css.match(new RegExp(`--${n}:\\s*#([0-9a-f]{6}|[0-9a-f]{3})(?![0-9a-f])`, 'i'))?.[1]; return h && `#${h.length === 3 ? h.replace(/./g, '$&$&') : h}`; };
    let bad = 0;
    for (const [a, b, min] of [['ink', 'paper', 4.5], ['ink', 'surface', 4.5], ['muted', 'paper', 4.5], ['muted', 'surface', 4.5], ['on-accent', 'accent', 4.5], ['accent', 'paper', 3]]) {
      if (!v(a) || !v(b)) { console.log(`skip  ${a} on ${b}: missing, or not a hex value`); continue; }
      const r = ratio(v(a), v(b)); if (r < min) bad++; console.log(`${r < min ? 'FAIL' : 'ok  '}  ${a} on ${b}  ${r.toFixed(2)} (needs ${min})`);
    }
    process.exit(bad ? 1 : 0);
  },
  sheet() {
    const pick = args[0] === 'all' ? palettes : palettes.some((t) => t.family === args[0]) ? palettes.filter((t) => t.family === args[0]) : (args[0] || die('Which palettes?')).split(',').map(get);
    const out = args[1] || 'palettes.html', words = JSON.parse(readFileSync(join(root, 'palettes/specimens.json'), 'utf8'));
    const links = pick.map((t) => `<link rel="stylesheet" href="${fontLink(t).replace(/&/g, '&amp;')}">`).join('\n');
    const cards = pick.map((t) => { const c = t.color, y = t.type, w = words[t.slug] || [t.slug, ''];
      const long = Math.max(...w[0].split(' ').map((x) => x.length)), size = Math.min({ large: 15, poster: 18, giant: 23 }[y.scale], 118 / Math.max(long, 4));
      return `<article class="${t.open[0]}" style="--p:${c.paper};--i:${c.ink};--s:${c.surface};--a:${c.accent};--o:${c.onAccent};--b:${c.accent2};--m:${c.muted};--r:${Math.min(t.radius, 40)}px;--d:'${y.display}';--t:'${y.body}'">
<div class="pic"><i></i><i></i><i></i></div>
<h2 style="font-weight:${y.weight};letter-spacing:${y.tracking}em;line-height:${y.leading};font-size:${size.toFixed(1)}cqw${y.case === 'upper' ? ';text-transform:uppercase' : ''}${vary(t) ? `;font-stretch:${vary(t)}` : ''}">${w[0]}</h2>
<p>${w[1]}</p><span class="b">${w[2] || 'Open'}</span><footer><b>${t.slug}</b> ${y.display}</footer></article>`; }).join('\n');
    writeFileSync(out, `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Palettes: ${args[0]}</title>
<meta name="description" content="Palettes from the handcraft design skill.">
${links}
<style>
body{margin:0;padding:16px;background:#fff;display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(min(100%,380px),1fr))}
article{container-type:inline-size;position:relative;isolation:isolate;overflow:hidden;aspect-ratio:4/3;background:var(--p);color:var(--i);font:400 14px/1.45 var(--t),sans-serif;padding:20px;box-sizing:border-box;display:flex;flex-direction:column;align-items:flex-start;gap:10px}
h2{font-family:var(--d),sans-serif;margin:0;text-wrap:balance}p{margin:0;max-width:30ch}
.b{background:var(--a);color:var(--o);padding:9px 16px;border-radius:min(var(--r),16px);font-weight:700}
footer{margin-top:auto;font-size:12px;color:var(--m);max-width:calc(100% - 100px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pic{position:absolute;right:20px;bottom:20px;display:flex}.pic i{width:30px;height:30px;background:var(--s)}.pic i:nth-child(2){background:var(--a)}.pic i:nth-child(3){background:var(--b)}
.monument,.letterform,.poster,.scale,.chapter,.horizon{justify-content:flex-end}:is(.monument,.letterform,.poster,.scale,.chapter,.horizon) footer{margin-top:0}
.pedestal,.orbit,.split-word,.door{align-items:center;text-align:center;justify-content:center}:is(.pedestal,.orbit,.split-word,.door) footer{position:absolute;left:20px;bottom:20px}
</style>
${cards}
<script>document.fonts.ready.then(()=>document.querySelectorAll('article').forEach((a)=>{const h=a.querySelector('h2'),f=a.querySelector('footer');let s=parseFloat(getComputedStyle(h).fontSize),n=0;
const over=()=>h.scrollWidth>a.clientWidth-40||h.offsetTop<16||a.scrollHeight>a.clientHeight||a.querySelector('.b').getBoundingClientRect().bottom>f.getBoundingClientRect().top-6;while(over()&&n++<60)h.style.fontSize=(s*=.96)+'px'}))</script>
</html>\n`);
    console.log(`wrote ${out} with ${pick.length} palettes`);
  },
};
(commands[cmd] || (() => die(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('*/')[0].replace(/^[^\n]*\n\/\*\n/, '').replace(/^ \* ?/gm, ''))))();
