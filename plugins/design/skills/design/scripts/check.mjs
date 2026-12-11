#!/usr/bin/env node
/*
 * check.mjs: reads the code of a page and reports what makes it look generated,
 * or what breaks it. Node 18+, no packages.
 *
 *   node check.mjs <file or folder> [more...] [--json] [--allow id,id]
 *
 * Exit code 1 when there is a FIX. A LOOK is a question, not a verdict.
 * To keep something on purpose, put  handcraft-allow: <id> <reason>  in a comment
 * in the file. Every id is explained in references/slop.md.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname, relative } from 'node:path';

const argv = process.argv.slice(2), json = argv.includes('--json');
const allowArg = argv.includes('--allow') ? argv[argv.indexOf('--allow') + 1].split(',') : [];
const roots = argv.filter((a, i) => !a.startsWith('--') && argv[i - 1] !== '--allow');
if (!roots.length) { console.error('Usage: node check.mjs <file or folder> [--json] [--allow id,id]'); process.exit(2); }

const exts = new Set(['.html', '.htm', '.css', '.scss', '.js', '.mjs', '.jsx', '.ts', '.tsx', '.vue', '.svelte', '.astro', '.php', '.liquid', '.twig', '.tpl', '.blade']);
const skipDir = /^(node_modules|\.git|dist|build|vendor|\.next|out|coverage|\.svelte-kit|public\/build)$/;
const kitFile = /(^|[\\/])(stage|light|objects|motion)\.(js|css)$|[\\/]scenes[\\/]\w+\.js$|\.min\.(js|css)$/;
const files = [];
const walk = (p) => { const s = statSync(p); if (s.isDirectory()) { for (const f of readdirSync(p)) if (!skipDir.test(f)) walk(join(p, f)); } else if (exts.has(extname(p)) && !kitFile.test(p) && s.size < 900_000) files.push(p); };
roots.forEach(walk);

const found = [];
const hit = (level, id, file, at, msg) => found.push({ level, id, file, line: at, msg });
const lineOf = (s, i) => s.slice(0, i).split('\n').length;
const blank = (s, re) => s.replace(re, (m) => m.replace(/[^\n]/g, ' '));
const entity = (s) => s.replace(/&mdash;/g, '\u2014').replace(/&ndash;/g, '\u2013').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&(rsquo|apos|#39);/g, "'").replace(/&hellip;/g, '\u2026');
const hue = (h) => { const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); const mx = Math.max(r, g, b), d = mx - Math.min(r, g, b); if (!d) return [0, 0, mx]; const x = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [x * 60, d / mx, mx]; };
const hexes = (s) => [...s.matchAll(/#([0-9a-f]{6})\b/gi)].map((m) => m[1].toLowerCase());

// page-wide facts, filled while reading
const all = { css: '', html: '', js: '', markup: false };

for (const file of files) {
  const raw = readFileSync(file, 'utf8'), ext = extname(file);
  const allow = new Set([...allowArg, ...[...raw.matchAll(/handcraft-allow:\s*([\w-]+)/g)].map((m) => m[1])]);
  const say = (level, id, i, msg) => { if (!allow.has(id)) hit(level, id, file, lineOf(raw, i), msg); };
  const each = (src, re, fn) => { for (const m of src.matchAll(re)) fn(m); };

  const isCss = /\.s?css$/.test(ext), isJs = /\.(m?js|ts)$/.test(ext), isMarkup = !isCss && !isJs;
  const noCom = blank(blank(raw, /<!--[\s\S]*?-->/g), /\/\*[\s\S]*?\*\//g);
  const scripts = isJs ? noCom : [...noCom.matchAll(/<script\b(?![^>]*(?:ld\+json|importmap))[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]).join('\n');
  // keep positions: style blocks only, everything else blanked
  let css = isCss ? noCom : '';
  if (isMarkup) { let last = 0, out = ''; each(noCom, /<style\b[^>]*>([\s\S]*?)<\/style>/gi, (m) => { const s = m.index + m[0].indexOf('>') + 1; out += noCom.slice(last, s).replace(/[^\n]/g, ' ') + m[1]; last = s + m[1].length; }); css = out; }
  const body = isMarkup ? blank(blank(noCom, /<style\b[\s\S]*?<\/style>/gi), /<script\b[\s\S]*?<\/script>/gi) : '';
  all.css += css + '\n'; all.js += scripts + '\n'; if (isMarkup) { all.html += body + '\n'; all.markup = true; }
  const style = css + (isMarkup ? body : '');

  /* ---- colour and surface ---- */
  each(style, /background-clip\s*:\s*text|\bbg-clip-text\b/gi, (m) => { const near = style.slice(Math.max(0, m.index - 300), m.index + 300); if (/gradient/.test(near)) say('FIX', 'gradient-text', m.index, 'Gradient-filled text. Use one colour, or a photo or texture that belongs to the subject.'); });
  each(style, /(?:linear|radial|conic)-gradient\(([^;{}]*)/gi, (m) => {
    const hs = hexes(m[1]).map(hue).filter(([, s, v]) => s > 0.35 && v > 0.35);
    if (hs.some(([h]) => h >= 238 && h <= 290) && hs.length > 1) say('FIX', 'purple-gradient', m.index, 'Indigo to purple gradient, the best-known generated look.');
    else if (hs.length >= 3 && !/repeating/.test(m[0]) && hs.some(([a]) => hs.some(([b]) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b)) > 50))) say('LOOK', 'rainbow-gradient', m.index, 'Gradient through three or more bright colours. Does light or ink do this in your theme?');
  });
  each(body, /\b(?:from|via)-(?:indigo|purple|violet|fuchsia)-\d+/g, (m) => say('FIX', 'purple-gradient', m.index, 'Indigo to purple gradient, the best-known generated look.'));
  each(css, /([^{}]*)\{([^{}]*)\}/g, (m) => {
    const [, sel, d] = m, i = m.index + sel.length - sel.trimStart().length;
    if (/backdrop-filter\s*:[^;]*blur/.test(d) && !/header|nav|bar|dialog|modal|sheet|drawer/i.test(sel)) say('LOOK', 'glass', i, `Frosted glass on "${sel.trim().slice(0, 40)}". Fine over moving content in a bar, decoration elsewhere.`);
    if (/filter\s*:[^;]*blur\((?:[4-9]\d|\d{3,})px/.test(d) && !/backdrop/.test(d)) say('FIX', 'glow-blob', i, 'A blurred colour blob behind content. Use light on something real instead.');
    const bs = d.match(/box-shadow\s*:\s*([^;]+)/)?.[1];
    if (bs && /\b0(?:px)?\s+0(?:px)?\s+(?:[2-9]\d|\d{3})px/.test(bs) && !/rgba?\(\s*0|#0{3,6}|black/.test(bs)) say('FIX', 'neon-glow', i, 'Coloured glow around a box.');
    if (/border-(?:left|inline-start)\s*:\s*[3-9]px\s+solid/.test(d) && !/blockquote|quote|\bnav\b|line|steps?\b|current|active|tree/i.test(sel)) say('FIX', 'side-stripe', i, 'A thick coloured stripe down one side of a box.');
    if (/border-radius\s*:\s*(?:1[6-9]|[2-9]\d)px/.test(d) && /box-shadow/.test(d) && /border\s*:\s*1px/.test(d)) say('LOOK', 'default-card', i, 'Rounded corner, hairline border and soft shadow together: the default card. Two of the three can go.');
    if (/transition\s*:\s*all\b|transition-property\s*:\s*all\b/.test(d)) say('FIX', 'transition-all', i, 'Name the properties that change; "all" also animates layout.');
    if (/transition[^;]*\b(?:width|height|top|left|right|bottom|margin|padding)\b/.test(d)) say('LOOK', 'layout-motion', i, 'Animating layout is slow. Use transform, clip-path or a grid row.');
    if (/outline\s*:\s*(?:0|none)/.test(d) && !/focus-visible/.test(css)) say('FIX', 'no-focus', i, 'Focus ring removed and nothing put back.');
    if (/height\s*:\s*100vh/.test(d)) say('LOOK', 'vh', i, '100vh jumps on phones. Use 100svh.');
    if (/z-index\s*:\s*\d{4,}/.test(d)) say('LOOK', 'z-war', i, 'A four-digit z-index. Give the layer its own stacking context.');
    if (/text-transform\s*:\s*uppercase/.test(d) && /letter-spacing\s*:\s*(?:0?\.(?:0[89]|[1-9])\d*em|[1-9]\d*(?:\.\d+)?px)/.test(d) && /eyebrow|kicker|overline|label|tag|pre-?title|subtitle/i.test(sel)) say('FIX', 'eyebrow', i, `"${sel.trim().slice(0, 40)}": small spaced capitals above a heading. Put the fact in the heading or leave it out.`);
    if (/user-select\s*:\s*none/.test(d) && /\b(body|html|p|main)\b/.test(sel)) say('FIX', 'no-select', i, 'People copy text from pages.');
  });
  each(css, /@keyframes\s+([\w-]*(?:float|blob|glow|shimmer|gradient|aurora)[\w-]*)/gi, (m) => say('LOOK', 'idle-motion', m.index, `Looping decoration "${m[1]}". What does it tell the visitor?`));

  /* ---- type ---- */
  each(style, /(?:font-family|--font[\w-]*)\s*:\s*["']?(Inter|Roboto|Poppins|Montserrat|Open Sans|Lato|Plus Jakarta Sans|Manrope|Space Grotesk|Instrument Serif|Playfair Display|DM Serif Display|Geist)["']?\s*[,;]/g, (m) => { if (/body/.test(m[0]) && /Space Grotesk|Geist/.test(m[1])) return; say(/display|head|title/i.test(m[0]) ? 'FIX' : 'LOOK', 'default-font', m.index, `${m[1]} is what you get without choosing. Keep it only if the brand already owns it.`); });
  each(body, /<h[1-3]\b[^>]*>([\s\S]*?)<\/h[1-3]>/gi, (m) => {
    const inner = m[1], t = entity(inner.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
    if (/<(em|i)\b/i.test(inner) && !/<(cite)\b/i.test(inner) && t.split(' ').length > 2) say('FIX', 'accent-word', m.index, `One word set in italics inside a heading: "${t.slice(0, 60)}".`);
    else if (/<(span|mark|strong)\b[^>]*(class|style)=[^>]*(accent|highlight|gradient|color|italic|text-)/i.test(inner)) say('FIX', 'accent-word', m.index, `One word coloured inside a heading: "${t.slice(0, 60)}".`);
    if (/^(0?\d|[IVX]+)[.\s/\u2014-]+\s*[A-Z]/.test(t) && !/step|chapter|day|week/i.test(t)) say('LOOK', 'numbered-heading', m.index, `Numbered heading "${t.slice(0, 40)}". Only when order matters.`);
    if (/[\u{1F300}-\u{1FAFF}\u2728]/u.test(t)) say('FIX', 'emoji-icon', m.index, 'Emoji in a heading.');
    if (/^[^.]{2,34}\. [^.]{2,34}\.( [^.]{2,34}\.)?$/.test(t)) say('LOOK', 'clipped-pair', m.index, `"${t}" is the two-beat slogan. One full sentence says more.`);
  });

  /* ---- words ---- */
  const text = blank(body, /<(code|pre|kbd|samp)\b[\s\S]*?<\/\1>/gi).replace(/<[^>]+>/g, (m) => m.replace(/[^\n]/g, ' '));
  const phrases = [
    ['slop-word', /\b(elevate|unleash|unlock|supercharge|seamless(?:ly)?|effortless(?:ly)?|cutting[- ]edge|game[- ]chang\w+|next[- ]gen(?:eration)?|revolutioni[sz]\w+|empower\w*|leverag\w+|delve|tapestry|testament to|in today's|ever[- ]evolving|state[- ]of[- ]the[- ]art|best[- ]in[- ]class|world[- ]class|bespoke|curated|meticulously|crafted with|look no further|take (?:your|it) .{0,20}to the next level|reimagin\w+|transform your)\b/gi, 'FIX'],
    ['not-but', /\b(?:it's|this is|we're|not)\b(?: not)? (?:just|only|merely|simply) [^.!?]{2,60}(?:[,;:\u2014-]| it's| but)/gi, 'FIX'],
    ['empty-cta', /(?:^|\s)(learn more|get started|discover more|read more|explore now|start your journey|meer informatie|lees meer|ontdek meer)(?=\s*(?:$|[\u2192\u203a>]))/gim, 'LOOK'],
    ['filler-section', /\b(how it works|why choose us|trusted by|loved by|join (?:thousands|\d[\d,.]*\+?)|what our (?:customers|clients) say|everything you need|waarom kiezen voor|alles wat je nodig hebt)\b/gi, 'LOOK'],
    ['vague-number', /\b(?:\d{1,3}(?:[.,]\d{3})*\+|\d+k\+|99\.9+%|\d{2,3}%|\d+x|24\/7)(?=\s)/gi, 'LOOK'],
    ['placeholder', /\b(lorem ipsum|john doe|jane doe|acme(?: inc| corp)?|your (?:company|logo|text) here|sarah (?:chen|johnson)|marcus (?:chen|johnson))\b/gi, 'FIX'],
  ];
  const tips = { 'slop-word': 'Say what it does in plain words', 'not-but': 'The "not just X, but Y" turn. Say Y', 'empty-cta': 'Button that could sit on any site. Name what happens', 'filler-section': 'Stock section title. Say the thing itself', 'vague-number': 'Is this number real and can you show the source? Otherwise remove it', placeholder: 'Placeholder text' };
  for (const [id, re, lvl] of phrases) each(text, re, (m) => say(lvl, id, m.index, `${tips[id]}: "${m[0].trim().replace(/\s+/g, ' ').slice(0, 60)}"`));
  const dashes = (entity(text).match(/\u2014| \u2013 /g) || []).length;
  if (dashes) say(dashes > 2 ? 'FIX' : 'LOOK', 'dash', Math.max(0, text.search(/\u2014|&mdash;| \u2013 /)), `${dashes} dash${dashes > 1 ? 'es' : ''} in running text. Use a full stop, a comma or a colon.`);
  each(text, /[\u{1F300}-\u{1FAFF}\u2728\u26A1\u2705]/gu, (m) => say('FIX', 'emoji-icon', m.index, `Emoji as an icon: ${m[0]}`));

  /* ---- structure ---- */
  each(body, /<(?:p|span|div)\b[^>]*class="[^"]*\b(eyebrow|kicker|overline|pre-?title)\b[^"]*"/gi, (m) => say('FIX', 'eyebrow', m.index, 'A small label above a heading. Put the fact in the heading or leave it out.'));
  each(body, /<(span|div|p)\b[^>]*class="[^"]*\b(badge|pill|chip)\b[^"]*"[^>]*>[\s\S]{0,120}?<\/\1>\s*<h1/gi, (m) => say('FIX', 'hero-pill', m.index, 'A pill above the headline.'));
  each(body, /<img\b(?![^>]*\balt=)[^>]*>/gi, (m) => say('FIX', 'no-alt', m.index, 'Picture without alt. Write what it shows, or alt="" when it is decoration.'));
  each(body, /<img\b(?=[^>]*\bsrc=)(?![^>]*\b(?:width|style)=)[^>]*>/gi, (m) => say('LOOK', 'no-size', m.index, 'Picture without width and height: the page jumps while it loads.'));
  each(body, /<(?:div|span)\b[^>]*\bonclick=/gi, (m) => say('FIX', 'fake-button', m.index, 'A clickable div. Use <button> or <a>.'));
  each(body, /<a\b[^>]*href="#"[^>]*>/gi, (m) => say('LOOK', 'dead-link', m.index, 'Link to nowhere.'));
  each(body, /<(?:button|a)\b(?![^>]*aria-label)[^>]*>\s*(?:<svg[\s\S]*?<\/svg>|<i\b[^>]*><\/i>)\s*<\/(?:button|a)>/gi, (m) => { if (!/<title>|sr-only/.test(m[0])) say('FIX', 'nameless-control', m.index, 'Icon button without a name for screen readers.'); });
  each(body, /<(?:img|source)\b[^>]*src(?:set)?="https?:\/\/(?:via\.placeholder|placehold|picsum|source\.unsplash|dummyimage)[^"]*"/gi, (m) => say('FIX', 'placeholder', m.index, 'Random placeholder picture.'));
  each(body, /<iframe\b(?![^>]*\btitle=)/gi, (m) => say('FIX', 'nameless-frame', m.index, 'Frame without a title.'));
  each(body, /user-scalable\s*=\s*no|maximum-scale\s*=\s*1\b/gi, (m) => say('FIX', 'no-zoom', m.index, 'Zoom is switched off.'));
  if (isMarkup && /<html\b/i.test(body)) {
    const h1 = (body.match(/<h1\b/gi) || []).length; if (h1 !== 1) say('FIX', 'one-h1', 0, `${h1} h1 elements; a page needs exactly one.`);
    if (!/<html\b[^>]*\blang=/i.test(body)) say('FIX', 'no-lang', 0, 'No lang on <html>.');
    if (!/<meta\b[^>]*name=["']viewport/i.test(body)) say('FIX', 'no-viewport', 0, 'No viewport meta tag.');
    if (!/<title>[^<]{4,}/i.test(body)) say('FIX', 'no-title', 0, 'No title.'); if (!/name=["']description/i.test(body)) say('LOOK', 'no-description', 0, 'No meta description.');
    if (!/<main\b/i.test(body)) say('LOOK', 'no-main', 0, 'No <main>.');
  }
  // the three identical cards: the same tag and class three times in a row, each with icon + heading + sentence
  each(body, /<(div|article|li)\b[^>]*class="([^"]+)"[^>]*>\s*(?:<(?:div|span)[^>]*>\s*)?<(?:svg|i|img)\b[\s\S]{0,900}?<h[2-4]\b[\s\S]{0,400}?<\/h[2-4]>\s*<p\b[\s\S]{0,400}?<\/p>[\s\S]{0,120}?<\/\1>/gi, (() => { const n = {}; return (m) => { n[m[2]] = (n[m[2]] || 0) + 1; if (n[m[2]] === 3) say('FIX', 'icon-cards', m.index, `Three or more "${m[2].split(' ')[0]}" blocks of icon, heading and sentence. Use a table, a picture with notes, or one strong example.`); }; })());

  /* ---- 3D and motion in script ---- */
  if (scripts) {
    const sAt = (s) => Math.max(0, raw.indexOf(s));
    each(scripts, /new (?:THREE\.)?(Icosahedron|TorusKnot|Octahedron|Dodecahedron)Geometry/g, (m) => { if (!/handcraft-allow/.test(raw)) say('LOOK', 'demo-shape', sAt(m[0]), `A ${m[1].toLowerCase()} from the three.js examples. Is it something this subject has?`); });
    each(scripts, /wireframe\s*:\s*true/g, (m) => say('FIX', 'wireframe', sAt(m[0]), 'Wireframe object, the stock "tech" 3D.'));
    if (/new THREE\.WebGLRenderer|new WebGLRenderer/.test(scripts)) {
      if (!/prefers-reduced-motion/.test(scripts)) say('FIX', '3d-no-calm', sAt('WebGLRenderer'), 'Own renderer without a reduced-motion version. kit/stage.js has it built in.');
      if (!/setPixelRatio\(\s*Math\.min/.test(scripts)) say('FIX', '3d-dpr', sAt('WebGLRenderer'), 'Pixel ratio without a cap: a phone draws nine times the pixels.');
      if (!/IntersectionObserver|visibilitychange/.test(scripts)) say('FIX', '3d-always-on', sAt('WebGLRenderer'), 'Keeps drawing when off screen.');
    }
    each(scripts, /addEventListener\(\s*['"](?:wheel|touchmove)['"][\s\S]{0,300}?preventDefault/g, (m) => say('FIX', 'scroll-jack', sAt('wheel'), 'Scroll is taken over from the visitor.'));
    each(scripts, /createStage\(/g, () => {});
    each(scripts, /cursor\s*=\s*['"]none|custom-?cursor/gi, (m) => say('LOOK', 'cursor', sAt(m[0]), 'Replaced cursor. Only where dragging or aiming is the point, never page-wide.'));
  }
  if (isMarkup && /createStage|model-viewer/.test(noCom) && !/<noscript|stage__still|poster=/.test(noCom)) say('FIX', '3d-no-still', Math.max(0, raw.search(/createStage|model-viewer/)), '3D without a still picture underneath.');
}

/* ---- facts about the whole set ---- */
const say = (l, id, m) => { if (!allowArg.includes(id) && !files.some((f) => new RegExp(`handcraft-allow:\\s*${id}\\b`).test(readFileSync(f, 'utf8')))) hit(l, id, '(page)', 0, m); };
const anim = /@keyframes|animation-timeline|transition\s*:/.test(all.css);
if (anim && !/prefers-reduced-motion/.test(all.css + all.js) && !/kit\/(motion|base)\.css|["'/]motion\.css/.test(all.html)) say('FIX', 'no-calm', 'There is motion but no prefers-reduced-motion rule.');
const imported = [...all.html.matchAll(/class="[^"]*\benter\b\s+(\w+)/g)].map((m) => m[1]);
if (imported.length > 6 && new Set(imported).size === 1) say('LOOK', 'same-entrance', `All ${imported.length} elements enter with "${imported[0]}". Keep it for the ones that matter.`);
const sizes = new Set([...all.css.matchAll(/font-size\s*:\s*([\d.]+(?:px|rem))/g)].map((m) => m[1])); if (sizes.size > 8) say('LOOK', 'size-drift', `${sizes.size} loose font sizes. Use the type tokens.`);
const colors = new Set(hexes(all.css)); if (colors.size > 16) say('LOOK', 'colour-drift', `${colors.size} different hex colours. Use the theme's tokens.`);
const darkBg = all.css.match(/--(?:paper|bg|background)\s*:\s*#([0-9a-f]{6})/i)?.[1], acc = all.css.match(/--accent\s*:\s*#([0-9a-f]{6})/i)?.[1];
if (darkBg && acc) { const [, s, v] = hue(darkBg), a = hue(acc);
  if (v < 0.09 && a[1] > 0.75 && a[2] > 0.85 && a[0] > 60 && a[0] < 190) say('LOOK', 'black-and-neon', 'Near-black page with one neon green accent. It is everywhere; give the dark a colour of its own.');
  if (v > 0.93 && s > 0.03 && s < 0.12 && hue(darkBg)[0] > 25 && hue(darkBg)[0] < 55 && a[0] > 8 && a[0] < 28 && a[1] > 0.5) say('FIX', 'cream-terracotta', 'Cream page with a terracotta accent, the second best-known generated look.'); }
if (all.markup) { const sec = (all.html.match(/<section\b/gi) || []).length, cen = (all.css.match(/text-align\s*:\s*center/g) || []).length; if (sec > 3 && cen >= sec) say('LOOK', 'all-centred', 'Nearly every section is centred.'); }

found.sort((a, b) => (a.level === b.level ? 0 : a.level === 'FIX' ? -1 : 1));
const fix = found.filter((f) => f.level === 'FIX').length, look = found.length - fix;
if (json) console.log(JSON.stringify({ files: files.length, fix, look, found }, null, 1));
else {
  for (const f of found) console.log(`${f.level.padEnd(5)} ${f.id.padEnd(17)} ${f.line ? `${relative(process.cwd(), f.file) || f.file}:${f.line}` : f.file}\n      ${f.msg}`);
  console.log(`${found.length ? '\n' : ''}${files.length} files read. ${fix} to fix, ${look} to look at.`);
}
process.exit(fix ? 1 : 0);
