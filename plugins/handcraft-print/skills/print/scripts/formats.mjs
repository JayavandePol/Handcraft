/* formats.mjs: sizes in millimetres as they are after cutting, still open when it folds. folds: per side, from the left.
   safe: how far text stays from the edge. dpi: [good, least] for pictures. */
const card = { sides: ['front', 'back'], safe: 4, dpi: [300, 200] }, sheet = { sides: ['front', 'back'], safe: 5, dpi: [300, 180] }, wall = { sides: ['front'], safe: 10, dpi: [200, 120], from: 'far' };
export const FORMATS = {
  card: { w: 85, h: 55, ...card, what: 'business card' }, 'card-us': { w: 88.9, h: 50.8, ...card, what: 'business card, US' }, 'card-square': { w: 55, h: 55, ...card, what: 'square card' },
  postcard: { w: 148, h: 105, ...sheet, what: 'postcard A6' }, voucher: { w: 210, h: 99, ...sheet, what: 'gift voucher, DL' }, sticker: { w: 60, h: 60, sides: ['front'], safe: 4, dpi: [300, 200], round: true, what: 'round sticker' },
  'flyer-a6': { w: 105, h: 148, ...sheet, what: 'flyer A6' }, 'flyer-a5': { w: 148, h: 210, ...sheet, what: 'flyer A5' }, 'flyer-a4': { w: 210, h: 297, ...sheet, what: 'flyer A4' }, 'flyer-dl': { w: 99, h: 210, ...sheet, what: 'flyer DL, tall' },
  'folder-a5': { w: 297, h: 210, sides: ['outside', 'inside'], safe: 7, dpi: [300, 180], folds: [[148.5], [148.5]], panels: [['back', 'cover'], ['left', 'right']], what: 'A4 folded once to A5' }, 'folder-a4': { w: 420, h: 297, sides: ['outside', 'inside'], safe: 10, dpi: [300, 180], folds: [[210], [210]], panels: [['back', 'cover'], ['left', 'right']], what: 'A3 folded once to A4' },
  trifold: { w: 297, h: 210, sides: ['outside', 'inside'], safe: 6, dpi: [300, 180], folds: [[97, 197], [100, 200]], panels: [['flap', 'back', 'cover'], ['one', 'two', 'three']], what: 'A4 in three, the flap folds in' }, zigzag: { w: 297, h: 210, sides: ['outside', 'inside'], safe: 6, dpi: [300, 180], folds: [[99, 198], [99, 198]], panels: [['end', 'back', 'cover'], ['one', 'two', 'three']], what: 'A4 in three, as a harmonica' },
  'booklet-a5': { w: 148, h: 210, sides: null, times: 4, safe: 9, dpi: [300, 180], booklet: true, what: 'booklet A5, pages in fours' }, 'booklet-a4': { w: 210, h: 297, sides: null, times: 4, safe: 11, dpi: [300, 180], booklet: true, what: 'booklet A4, pages in fours' },
  menu: { w: 210, h: 297, ...sheet, safe: 9, what: 'menu A4' }, 'poster-a4': { w: 210, h: 297, ...wall, dpi: [250, 150], what: 'poster A4' }, 'poster-a3': { w: 297, h: 420, ...wall, what: 'poster A3' }, 'poster-a2': { w: 420, h: 594, ...wall, dpi: [150, 100], what: 'poster A2' }, 'poster-a1': { w: 594, h: 841, ...wall, safe: 15, dpi: [150, 80], what: 'poster A1' }, 'poster-a0': { w: 841, h: 1189, ...wall, safe: 20, dpi: [120, 70], what: 'poster A0' }, 'poster-50x70': { w: 500, h: 700, ...wall, safe: 12, dpi: [150, 90], what: 'poster 50 × 70 cm' },
  rollup: { w: 850, h: 2000, ...wall, safe: 40, dpi: [100, 60], what: 'roll-up banner: the lowest 150 mm can disappear in the foot, ask' }, sign: { w: 1000, h: 500, ...wall, safe: 40, dpi: [100, 60], what: 'sign, set your own size' },
  letterhead: { w: 210, h: 297, sides: ['front'], safe: 10, dpi: [300, 200], what: 'letterhead A4' }, 'envelope-dl': { w: 220, h: 110, sides: ['front'], safe: 8, dpi: [300, 200], what: 'envelope DL' }, 'envelope-c5': { w: 229, h: 162, sides: ['front'], safe: 8, dpi: [300, 200], what: 'envelope C5' },
  'doc-a4': { w: 210, h: 297, sides: null, safe: 12, bleed: 0, doc: true, dpi: [200, 120], what: 'quote, price list, report, manual' }, 'doc-a4-wide': { w: 297, h: 210, sides: null, safe: 12, bleed: 0, doc: true, dpi: [200, 120], what: 'the same, lying' },
};
/* settings of a job: a known format, with what the job says itself */
export function job(cfg) {
  let f = FORMATS[cfg.format]; if (!f && !(cfg.w && cfg.h)) throw new Error(`"format": ${cfg.format} is not known. One of: ${Object.keys(FORMATS).join(', ')}; or your own size with "w" and "h" in mm.`); f = { sides: ['front'], safe: 5, dpi: [300, 180], what: 'own size', ...f, ...Object.fromEntries(Object.entries(cfg).filter(([, v]) => v !== undefined)) };
  f.bleed ??= f.doc ? 0 : 3; f.folds ||= []; f.for ??= f.doc ? 'mail' : 'printer'; f.paper ??= 'coated'; f.colour ??= 'cmyk'; f.marks ??= false; for (const l of f.folds) for (const x of l) if (!(x > 0 && x < f.w)) throw new Error(`A fold at ${x} mm does not fit on ${f.w} mm.`); return f;
}
export function css(f) {
  const n = (x) => `${+x.toFixed(3)}mm`, cols = (at) => [0, ...at, f.w].slice(1).map((x, i, a) => n(x - (i ? a[i - 1] : 0))).join(' ');
  return `/* made by print.mjs from the settings above; change those, not this */
@page { size: ${n(f.w + 2 * f.bleed)} ${n(f.h + 2 * f.bleed)}; margin: 0; }
:root { --w: ${n(f.w)}; --h: ${n(f.h)}; --b: ${n(f.bleed)}; --safe: ${n(f.safe)}; }
* { box-sizing: border-box; margin: 0; padding: 0; } html { -webkit-print-color-adjust: exact; print-color-adjust: exact; } img, svg { display: block; }
.sheet { position: relative; width: calc(var(--w) + 2 * var(--b)); height: calc(var(--h) + 2 * var(--b)); overflow: hidden; break-after: page; break-inside: avoid; background: #fff; } .sheet:last-of-type { break-after: auto; }
.in { position: absolute; inset: var(--b); container-type: size; } .bleed { position: absolute; inset: 0; } img.bleed { width: 100%; height: 100%; object-fit: cover; }
${f.folds.length ? `.panels { position: absolute; inset: var(--b); display: grid; grid-template-rows: 100%; } .panels > * { position: relative; padding: var(--safe); min-width: 0; }\n${f.folds.map((a, i) => `.sheet:nth-of-type(${f.folds.length}n + ${i + 1}) > .panels { grid-template-columns: ${cols(a)}; }`).join('\n')}\n` : ''}@media screen { html { background: #8b8f94; } .sheet { margin: 8mm auto; } }`;
}
