#!/usr/bin/env node
/*
 * palette.mjs: tests a brand's colours against each other and writes them as tokens.
 * Node 22, no packages.
 *
 *   node palette.mjs paper=#f4efe6 ink=#1f2a1d accent=#b8452c [accent-2=#…] [more=#…]
 *        [--display "Fraunces:wght@600"] [--body "Source Sans 3"] [--name "Bakkerij Mol"]
 *        [--out brand/tokens.css] [--json brand/brand.json]
 *
 * paper, ink and accent are needed. The tokens use the names handcraft-design reads.
 * Exit code 1 when ink on paper fails, or when a palette is one of the generated looks.
 */
import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const argv = process.argv.slice(2), opt = (k) => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : null);
const C = Object.fromEntries(argv.filter((a) => /^[\w-]+=#?[0-9a-f]{3,6}$/i.test(a)).map((a) => { let [k, v] = a.split('='); v = v.replace('#', '').toLowerCase(); if (v.length === 3) v = [...v].map((c) => c + c).join(''); return [k, '#' + v]; }));
if (!C.paper || !C.ink || !C.accent) { console.error('Usage: node palette.mjs paper=#hex ink=#hex accent=#hex [accent-2=#hex] [--display "Font"] [--body "Font"] [--out tokens.css] [--json brand.json]'); process.exit(2); }

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = (h) => { const [r, g, b] = rgb(h).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const hex = (r, g, b) => '#' + [r, g, b].map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const [x, y] = [rgb(a), rgb(b)]; return hex(...x.map((v, i) => v + (y[i] - v) * t)); };
const hsv = (h) => { const [r, g, b] = rgb(h), mx = Math.max(r, g, b), d = mx - Math.min(r, g, b); if (!d) return [0, 0, mx]; const x = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [x * 60, d / mx, mx]; };

let fail = 0;
const out = [];
const say = (level, msg) => { out.push(`${level.padEnd(5)} ${msg}`); if (level === 'FIX') fail++; };

// contrast of every pair
const names = Object.keys(C);
const grade = (r) => (r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? 'large' : '—');
console.log(`${''.padEnd(10)}${names.map((n) => n.padStart(11)).join('')}`);
for (const a of names) console.log(`${a.padEnd(10)}${names.map((b) => (a === b ? '' : `${ratio(C[a], C[b]).toFixed(1)} ${grade(ratio(C[a], C[b]))}`).padStart(11)).join('')}`);
console.log('\nAA: 4.5:1 for text. large: 3:1, only for text of 24px and up, bold 19px and up, and for icons and borders.\n');

const ip = ratio(C.ink, C.paper), ap = ratio(C.accent, C.paper);
if (ip < 4.5) say('FIX', `ink on paper is ${ip.toFixed(1)}:1. Text needs 4.5:1; body text reads best at 7:1 or more.`);
else if (ip < 7) say('LOOK', `ink on paper is ${ip.toFixed(1)}:1. Fine, but long text reads easier at 7:1.`);
if (ap < 3) say('LOOK', `accent on paper is ${ap.toFixed(1)}:1: decoration and fills only, never text or a button edge alone.`);
else if (ap < 4.5) say('LOOK', `accent on paper is ${ap.toFixed(1)}:1: large type and fills only, not body text or links.`);
const onAccent = ratio('#ffffff', C.accent) >= ratio(C.ink, C.accent) ? (ratio(C.paper, C.accent) >= 4.5 ? C.paper : '#ffffff') : C.ink;
if (ratio(onAccent, C.accent) < 4.5) say('LOOK', `nothing reads on the accent at 4.5:1 (best is ${ratio(onAccent, C.accent).toFixed(1)}:1). Buttons on the accent need large bold text, or use ink buttons.`);

// the generated looks
const [ah, as, av] = hsv(C.accent), [, ps, pv] = hsv(C.paper), [ph] = hsv(C.paper), [, is, iv] = hsv(C.ink);
const accents = names.filter((n) => /^accent/.test(n)).map((n) => hsv(C[n]));
if (accents.some(([h, s, v]) => h >= 238 && h <= 290 && s > 0.35 && v > 0.35) && accents.some(([h, s]) => (h >= 170 && h < 238 || h > 290 && h < 330) && s > 0.35)) say('FIX', 'indigo with purple or cyan: the best-known generated palette. Take the colour from the subject.');
else if (ah >= 238 && ah <= 290 && as > 0.4) say('LOOK', 'a violet accent is the default of generated brands. Keep it only if the subject owns it.');
if (pv > 0.92 && ps > 0.03 && ps < 0.14 && ph > 25 && ph < 55 && ah > 5 && ah < 30 && as > 0.45) say('FIX', 'cream paper with a terracotta accent: the second best-known generated palette. Warm does not have to mean beige and rust.');
if (pv < 0.1 && as > 0.7 && av > 0.85 && ah > 60 && ah < 190) say('LOOK', 'near-black with one neon green or cyan: everywhere. Give the dark a colour of its own.');
if (is < 0.04 && iv < 0.08 && ps < 0.02 && pv > 0.98) say('LOOK', 'pure black on pure white. Fine for a newspaper; most brands look better with an ink and a paper that have a colour.');

// derived tokens
const paper2 = mix(C.paper, C.ink, 0.05);
let ink2 = C.ink; for (let t = 0.5; t > 0; t -= 0.02) { const m = mix(C.ink, C.paper, t); if (ratio(m, C.paper) >= 4.6) { ink2 = m; break; } }
const display = opt('--display'), body = opt('--body');
const fam = (s) => s && s.split(':')[0];
const weight = (s) => (s && /wght@(\d+)/.exec(s)?.[1]) || '400';
const fallback = (f) => (/mono|courier|code/i.test(f) ? 'ui-monospace, monospace' : /serif|fraunces|garamond|caslon|baskerville|lora|merriweather|playfair|petrona|literata|newsreader|young|spectral|crimson|bodoni|dm serif|prata|gloock/i.test(f) && !/sans/i.test(f) ? 'Georgia, serif' : 'system-ui, sans-serif');
const families = [display, body].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i);
const link = families.length ? `https://fonts.googleapis.com/css2?${families.map((f) => 'family=' + f.replace(/ /g, '+')).join('&')}&display=swap` : null;

const extra = names.filter((n) => !['paper', 'ink', 'accent', 'accent-2'].includes(n));
const css = `/* ${opt('--name') ? `${opt('--name')}: ` : ''}brand tokens, written by handcraft-brand. handcraft-design reads these names.${link ? `\n   Fonts: <link rel="stylesheet" href="${link}">` : ''} */
:root {
  --paper: ${C.paper};
  --paper-2: ${paper2};          /* a second ground for panels and bands */
  --ink: ${C.ink};               /* ${ip.toFixed(1)}:1 on paper */
  --ink-2: ${ink2};             /* quieter text, still ${ratio(ink2, C.paper).toFixed(1)}:1 on paper */
  --accent: ${C.accent};          /* ${ap >= 4.5 ? 'safe for text on paper' : `fills and large type only: ${ap.toFixed(1)}:1 on paper`} */
  --on-accent: ${onAccent};       /* ${ratio(onAccent, C.accent).toFixed(1)}:1 on the accent */${C['accent-2'] ? `\n  --accent-2: ${C['accent-2']};        /* ${ratio(C['accent-2'], C.paper).toFixed(1)}:1 on paper */` : ''}${extra.map((n) => `\n  --${n}: ${C[n]};`).join('')}
  --rule: color-mix(in srgb, var(--ink) 22%, transparent);
  --focus: var(--ink);${display ? `\n  --font-display: "${fam(display)}", ${fallback(fam(display))};\n  --display-weight: ${weight(display)};` : ''}${body ? `\n  --font-body: "${fam(body)}", ${fallback(fam(body))};\n  --body-weight: ${weight(body)};` : ''}
}
`;
for (const l of out) console.log(l);
if (opt('--out')) { mkdirSync(dirname(opt('--out')) || '.', { recursive: true }); writeFileSync(opt('--out'), css); console.log(`\nwrote ${opt('--out')}`); } else console.log('\n' + css);
if (opt('--json')) {
  const f = opt('--json'), j = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {};
  if (opt('--name')) j.name = opt('--name');
  j.colours = { ...C, 'paper-2': paper2, 'ink-2': ink2, 'on-accent': onAccent };
  if (families.length) j.fonts = { display: display || null, body: body || null, link };
  mkdirSync(dirname(f) || '.', { recursive: true }); writeFileSync(f, JSON.stringify(j, null, 2) + '\n'); console.log(`wrote ${f}`);
}
process.exit(fail ? 1 : 0);
