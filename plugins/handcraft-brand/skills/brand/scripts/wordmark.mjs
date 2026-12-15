#!/usr/bin/env node
/*
 * wordmark.mjs: sets a name in a font and writes it as SVG outlines, so the logo needs
 * no font to show. Every letter is its own <path id="…">, ready to be redrawn by hand.
 * Node 22, no packages. Google Fonts are fetched by name and cached in ~/.handcraft/fonts.
 *
 *   node wordmark.mjs "<name>" --font "Fraunces:wght@600" [--out logo.svg]
 *        [--font-file my.ttf]     a local TrueType font instead
 *        [--tracking -20]         space between all letters, in thousandths of an em
 *        [--kern "Ta:-40,ak:15"]  extra space for pairs, in thousandths of an em
 *        [--size 200]             font size in px (the em)
 *        [--case upper|lower]     change the case first
 *        [--fill "#1d1d1b"]       colour; default currentColor
 *        [--no-kern]              ignore the font's own kerning
 *        [--sheet 8]              instead: the name in 8 fonts from --font "A|B|C…", one SVG to compare
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { googleFont, readFont, pathOf } from './font.mjs';

const argv = process.argv.slice(2);
const opt = (k, d) => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : d);
const name0 = argv.find((a, i) => !a.startsWith('--') && !(argv[i - 1] || '').startsWith('--'));
if (!name0 || (!opt('--font') && !opt('--font-file'))) { console.error('Usage: node wordmark.mjs "<name>" --font "Family:wght@600" [--out logo.svg] [--tracking -20] [--kern "Ta:-40"] [--size 200]'); process.exit(2); }
const casing = opt('--case'), name = casing === 'upper' ? name0.toUpperCase() : casing === 'lower' ? name0.toLowerCase() : name0;
const size = +opt('--size', 200), tracking = +opt('--tracking', 0), fill = opt('--fill', 'currentColor');
const pairs = Object.fromEntries((opt('--kern', '') || '').split(',').filter(Boolean).map((p) => { const [k, v] = p.split(':'); return [k, +v]; }));
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

async function set(spec, file) {
  const font = readFont(file || await googleFont(spec));
  const scale = size / font.upm, chars = [...name], paths = [];
  let x = 0, minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, prev = null;
  chars.forEach((ch, i) => {
    const g = font.glyphOf(ch.codePointAt(0));
    if (prev != null) {
      if (!argv.includes('--no-kern')) x += font.kern(prev, g) * scale;
      x += ((pairs[chars[i - 1] + ch] || 0) + tracking) * size / 1000;
    }
    const cs = font.contours(g);
    for (const c of cs) for (const q of c) { const px = x + q.x * scale, py = -q.y * scale; minX = Math.min(minX, px); maxX = Math.max(maxX, px); minY = Math.min(minY, py); maxY = Math.max(maxY, py); }
    if (cs.length) paths.push({ id: `l${i + 1}-${/[\w]/.test(ch) ? ch : 'x' + ch.codePointAt(0).toString(16)}`, cs, x });
    if (!g && ch.trim()) console.error(`warning: "${ch}" is not in this font`);
    x += font.advance(g) * scale; prev = g;
  });
  return { font, scale, paths, box: { minX, minY, w: maxX - minX, h: maxY - minY } };
}

if (argv.includes('--sheet')) {
  const specs = opt('--font').split('|').map((s) => s.trim()).filter(Boolean).slice(0, +opt('--sheet') || 12);
  let y = 0, body = '', width = 0;
  for (const spec of specs) {
    try {
      const r = await set(spec);
      body += `<g transform="translate(${-r.box.minX + 40} ${y + 60 - r.box.minY})">${r.paths.map((p) => `<path d="${pathOf(p.cs, r.scale, p.x, 0)}"/>`).join('')}</g><text x="40" y="${y + 40}" font-family="system-ui, sans-serif" font-size="18" fill="#666">${esc(spec)}</text>`;
      y += r.box.h + 110; width = Math.max(width, r.box.w + 80);
    } catch (e) { console.error(`${spec}: ${e.message}`); }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Math.ceil(width)} ${Math.ceil(y)}" width="${Math.ceil(width)}" height="${Math.ceil(y)}"><rect width="100%" height="100%" fill="#fff"/><g fill="#111">${body}</g></svg>\n`;
  const out = opt('--out', 'wordmarks.svg'); mkdirSync(dirname(out) || '.', { recursive: true }); writeFileSync(out, svg); console.log(`wrote ${out}: "${name}" in ${specs.length} fonts`);
} else {
  const r = await set(opt('--font'), opt('--font-file'));
  const { minX, minY, w, h } = r.box;
  const paths = r.paths.map((p) => `    <path id="${p.id}" d="${pathOf(p.cs, r.scale, p.x - minX, -minY)}"/>`).join('\n');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Math.ceil(w)} ${Math.ceil(h)}" width="${Math.ceil(w)}" height="${Math.ceil(h)}" role="img" aria-label="${esc(name0)}">\n  <title>${esc(name0)}</title>\n  <g fill="${esc(fill)}">\n${paths}\n  </g>\n</svg>\n`;
  const out = opt('--out');
  if (out) { mkdirSync(dirname(out) || '.', { recursive: true }); writeFileSync(out, svg); console.log(`wrote ${out}: ${Math.ceil(w)} × ${Math.ceil(h)}, ${r.paths.length} letters, cap height ${Math.round(r.font.capHeight * r.scale)}px at size ${size}`); }
  else process.stdout.write(svg);
}
