/*
 * kit.mjs: what every style shares. A style gives a frame (where the title and the content go)
 * and draws its own signature slides; the kinds below fill the rest. Pixels on 1280 × 720.
 *
 * Boxes: text, rect, oval, path, line, pic, chart, table, and stack (texts that push each other
 * down). `min` lets a text shrink to that size to fit. `deco: true` goes to the layout.
 * `ph: 'title' | 'body'` makes a real placeholder.
 */
export const W = 1280, H = 720;
export const text = (t, o) => ({ t: 'text', text: t, size: 24, lh: 1.3, ...o });
export const rect = (x, y, w, h, fill, o) => ({ t: 'rect', x, y, w, h, fill, ...o });
export const oval = (x, y, w, h, fill, o) => ({ t: 'oval', x, y, w, h, fill, ...o });
export const line = (x, y, x2, y2, stroke = 'rule', sw = 1, o) => ({ t: 'line', x, y, x2, y2, stroke, sw, ...o });
export const path = (x, y, w, h, d, fill, o) => ({ t: 'path', x, y, w, h, d, fill, ...o });
export const pic = (p, x, y, w, h, o) => ({ t: 'pic', src: typeof p === 'string' ? p : p?.src, alt: typeof p === 'string' ? undefined : p?.alt, focus: p?.focus || [50, 50], x, y, w, h, ...o });
export const stack = (x, y, w, h, items, o) => ({ t: 'stack', x, y, w, h, items: items.filter(Boolean), ...o });
const some = (v) => v != null && v !== '' && (!Array.isArray(v) || v.length);
export const src = (p) => (typeof p === 'string' ? p : p?.src);

/* style: { head: {size,lh,ls,bold}, frame(s, k) -> { bg, deco, title, area, ink, soft, rule, over }, kinds } */
export function compose(style, s, k) {
  const own = style.kinds?.[s.kind]; if (own) { const r = own(s, k); if (r) return { bg: 'paper', ...r }; }
  if (!kinds[s.kind]) throw new Error(`Unknown kind of slide "${s.kind}". There are: ${Object.keys(kinds).join(', ')}`);
  return kinds[s.kind](s, k, style);
}

/* the title as the frame wants it */
const title = (s, k, f, st) => text(s.title, { font: 'head', bold: st.head.bold, lh: st.head.lh, ls: st.head.ls, color: f.ink || 'ink', min: Math.round(f.title.size * 0.66), ph: 'title', name: 'Title', ...f.title });
const start = (s, k, st) => { const f = st.frame(s, k), out = [...(f.deco || []).map((d) => ({ ...d, deco: true })), ...(f.over || [])]; if (some(s.title)) out.push(title(s, k, f, st)); if (some(s.source)) out.push(text(s.source, { x: f.area.x, y: f.area.y + f.area.h + 12, w: f.area.w, h: 22, size: 14, color: f.soft || 'ink2', name: 'Source', ...f.source })); return { f, out, a: f.area, ink: f.ink || 'ink', soft: f.soft || 'ink2', rule: f.rule || 'rule' }; };
const done = (c, st, from) => { if (from != null) c.out.slice(from).forEach((b) => { b.flow = true; }); return { bg: c.f.bg || 'paper', boxes: c.out, low: from != null && st.low ? { at: st.low, end: c.a.y + c.a.h } : null }; }; // short content sits low, middle or high, as the style wants
const cols = (a, n, gap) => Array.from({ length: n }, (_, i) => ({ x: a.x + (i * (a.w + gap)) / n, w: (a.w + gap) / n - gap }));

export const kinds = {
  points(s, k, st) {
    const c = start(s, k, st), { a } = c, from = c.out.length, B = k.body, plain = (s.points || []).map((p) => (typeof p === 'string' ? p : `**${p.head}**\n${p.text}`));
    c.out.push(text(plain, { x: st.centre ? a.x + (a.w - 760) / 2 : a.x, y: a.y, w: st.centre ? 760 : Math.min(a.w, st.measure || 980), h: a.h, size: B * (plain.length < 4 ? 1.4 : plain.length < 5 ? 1.2 : 1), min: B * 0.8, lh: st.lh || 1.3, gap: B * (plain.length < 4 ? 0.95 : 0.7), color: c.ink, bullet: s.numbered ? 'num' : st.bullet === false ? false : st.bullet || '–', bulletColor: st.bulletColor, ph: 'body', name: 'Points' }));
    return done(c, st, from);
  },
  text(s, k, st) {
    const c = start(s, k, st), { a } = c, from = c.out.length, list = s.columns || [s.text], n = JSON.stringify(list).split(' ').length, big = n < 50 ? 1.3 : n < 85 ? 1.12 : 1, one = list.length < 2, g = one ? [{ w: Math.min(a.w, 40 * k.body * big), x: a.x + (st.centre ? (a.w - Math.min(a.w, 40 * k.body * big)) / 2 : 0) }] : cols(a, list.length, 44);
    list.forEach((t, i) => c.out.push(text([].concat(t).flatMap((p) => (typeof p === 'string' ? [p] : [{ text: p.head, bold: true }, ...[].concat(p.text)])), { ...g[i], y: a.y, h: a.h, size: k.body * big, min: k.body * 0.85, lh: 1.42, gap: k.body * 0.6, same: 'text', color: c.ink, ph: 'body', name: `Text ${i + 1}` })));
    return done(c, st, from);
  },
  split(s, k, st) {
    const right = s.side !== 'left', w = s.wide ? 720 : 560, f = st.frame({ ...s, narrow: true }, k), x = right ? W - w : 0, left = f.splitX ?? f.title.x, tx = right ? left : w + 56, tw = W - w - (right ? left : 56) - 56, out = [pic(s.photo, x, 0, w, H, { name: 'Photo' })];
    const body = s.points ? text(s.points, { size: k.body, bullet: st.bullet === false ? false : st.bullet || '–', bulletColor: st.bulletColor, gap: k.body * 0.6, lh: 1.35, min: k.body * 0.8, color: f.ink || 'ink', ph: 'body', name: 'Points' }) : some(s.text) && text([].concat(s.text), { size: k.body, gap: k.body * 0.6, lh: 1.4, min: k.body * 0.8, color: f.ink || 'ink', ph: 'body', name: 'Text' });
    out.push(stack(tx, 72, tw, H - 144, [title(s, k, { ...f, title: { size: f.title.size, align: 'left' } }, st), body], { gap: 30, anchor: s.anchor || 'middle' }));
    return { bg: f.bg || 'paper', boxes: out };
  },
  numbers(s, k, st) {
    const c = start(s, k, st), { a } = c, from = c.out.length, g = cols(a, s.items.length, 40), big = s.items.length < 3 ? 190 : s.items.length < 4 ? 140 : 104;
    s.items.forEach((n, i) => { if (st.rules !== false) c.out.push(line(g[i].x, a.y, g[i].x + g[i].w, a.y, c.ink, 3)); c.out.push(stack(g[i].x, a.y + (st.rules === false ? 0 : 24), g[i].w, a.h - 24, [text(n.value, { font: 'head', bold: st.head.bold, size: big, min: 48, lh: 1, ls: st.head.ls, lines: 1, color: n.accent || (i === s.pick) ? st.hot || 'accent' : c.ink, align: st.centre ? 'center' : 'left', same: 'n', name: 'Number' }), text(n.label, { size: k.body * (s.items.length < 4 ? 1.15 : 1), lh: 1.3, color: c.ink, align: st.centre ? 'center' : 'left', same: 'l', name: 'Label' })], { gap: 14 })); });
    return done(c, st, from);
  },
  compare(s, k, st) {
    const c = start(s, k, st), { a } = c, from = c.out.length, g = cols(a, 2, 56);
    [s.left, s.right].forEach((h, i) => { c.out.push(line(g[i].x, a.y, g[i].x + g[i].w, a.y, i ? st.hot || 'accent' : c.rule, i ? 5 : 2)); c.out.push(stack(g[i].x, a.y + 26, g[i].w, a.h - 26, [text(h.head, { font: 'head', bold: st.head.bold, size: k.body * 1.8, lh: 1.1, color: i ? c.ink : c.soft, same: 'h', name: 'Head' }), text([].concat(h.points || h.text), { size: k.body * 1.12, lh: 1.35, gap: k.body * 0.6, color: i ? c.ink : c.soft, min: k.body * 0.8, same: 'p', name: 'Points' })], { gap: 20 })); });
    return done(c, st, from);
  },
  steps(s, k, st) {
    const c = start(s, k, st), { a } = c, from = c.out.length, n = s.steps.length, g = cols(a, n, 34);
    s.steps.forEach((p, i) => { const on = s.now == null || s.now === i + 1; c.out.push(stack(g[i].x, a.y, g[i].w, a.h, [text(String(i + 1), { font: 'head', bold: st.head.bold, size: n < 4 ? 150 : 112, lh: 1, color: on ? st.hot || 'accent' : c.soft, name: 'Step' }), text(p.head, { font: st.steptitle || 'head', bold: st.steptitle ? true : st.head.bold, size: k.body * (n < 4 ? 1.5 : 1.2), lh: 1.15, color: on ? c.ink : c.soft, min: 18, same: 'h', name: 'Head' }), some(p.text) && text(p.text, { size: k.body * (n > 4 ? 0.85 : n > 3 ? 0.92 : 1.08), lh: 1.35, color: on ? c.ink : c.soft, min: 16, same: 't', name: 'Text' })], { gap: 14 })); });
    return done(c, st, from);
  },
  chart(s, k, st) {
    const c = start(s, k, st), { a } = c, side = some(s.say) ? 280 : 0, d = s.chart, series = d.series || [{ name: d.name || '', values: d.values }];
    c.out.push({ t: 'chart', name: 'Chart', alt: d.alt || s.title, type: d.type || 'col', hot: st.chart, labels: d.labels, series, highlight: d.highlight, format: d.format, legend: d.legend ?? (series.length > 1), top: d.top, floor: d.floor, size: Math.max(14, k.body * 0.72), x: a.x, y: a.y, w: a.w - (side ? side + 48 : 0), h: a.h });
    if (side) c.out.push(text([].concat(s.say), { x: a.x + a.w - side, y: a.y, w: side, h: a.h, size: k.body * 0.92, lh: 1.4, gap: k.body * 0.6, anchor: st.say || 'middle', color: c.ink, min: 15, ph: 'body', name: 'What it says' }));
    return done(c);
  },
  table(s, k, st) {
    const c = start(s, k, st), { a } = c, rows = [...(s.head ? [s.head] : []), ...s.rows], n = rows.length, size = Math.min(k.body, (a.h / n) * 0.42), h = Math.min(a.h, n * Math.max(size * 2.4, 34));
    c.out.push({ t: 'table', name: 'Table', head: !!s.head, rows, cols: s.widths || rows[0].map((_, i) => (i ? 1 : 1.8)), highlight: s.highlight, right: s.right, boldFirst: s.boldFirst, headColor: c.ink, size, headSize: size * 0.86, x: a.x, y: a.y, w: a.w, h });
    return done(c);
  },
  people(s, k, st) {
    const c = start(s, k, st), { a } = c, n = s.people.length, g = cols(a, Math.max(n, 3), 28), ph = Math.min(a.h - 92, g[0].w * 1.2);
    s.people.forEach((p, i) => { if (p.photo) c.out.push(pic(p.photo, g[i].x, a.y, g[i].w, ph, { name: p.name, alt: src(p.photo) && (p.photo.alt || p.name) })); c.out.push(stack(g[i].x, a.y + (p.photo ? ph + 16 : 0), g[i].w, 76, [text(p.name, { size: k.body, bold: true, lh: 1.2, color: c.ink, min: 16, same: 'n', name: 'Name' }), text(p.role, { size: k.body * 0.8, lh: 1.3, color: c.soft, min: 13, same: 'r', name: 'Role' })], { gap: 2 })); });
    return done(c);
  },
  price(s, k, st) {
    const c = start(s, k, st), a = { ...c.a, h: Math.min(c.a.h, 390) }, n = s.items.length, g = cols(a, n, 24);
    s.items.forEach((p, i) => { const on = p.pick; c.out.push(rect(g[i].x, a.y, g[i].w, a.h, on ? st.pick || 'accent' : 'paper2', { r: st.radius || 0, name: 'Offer' })); const ink = on ? st.pickInk || 'on' : 'ink'; c.out.push(stack(g[i].x + 26, a.y + 26, g[i].w - 52, a.h - 52, [text(p.name, { size: k.body, bold: true, lh: 1.2, color: ink, name: 'Name' }), text(p.price, { font: 'head', bold: st.head.bold, size: 72, min: 34, lines: 1, lh: 1, ls: st.head.ls, color: ink, same: 'n', name: 'Price' }), text([].concat(p.what), { same: 'w', size: k.body * 0.95, lh: 1.35, gap: k.body * 0.4, color: ink, min: 15, name: 'What' })], { gap: 16 })); });
    return done(c);
  },
  exercise(s, k, st) {
    const c = start(s, k, st), { a } = c, from = c.out.length;
    c.out.push(stack(a.x, a.y, 230, a.h, [text(s.time, { font: 'head', bold: st.head.bold, size: 120, min: 60, lines: 1, lh: 1, ls: st.head.ls, color: st.hot || 'accent', name: 'Time' }), text(s.unit || 'minutes', { size: k.body, bold: true, color: c.ink, name: 'Unit' }), some(s.with) && text(s.with, { size: k.body * 0.88, color: c.soft, lh: 1.3, name: 'With' })], { gap: 6 }));
    c.out.push(stack(a.x + 290, a.y, a.w - 290, a.h, [text(s.steps, { size: k.body, lh: 1.35, gap: k.body * 0.6, bullet: 'num', color: c.ink, min: k.body * 0.8, ph: 'body', name: 'Steps' }), some(s.out) && text(s.out, { size: k.body, bold: true, lh: 1.35, color: c.ink, name: 'Result' })], { gap: 28 }));
    return done(c, st, from);
  },
};
/* the kinds a style has to draw itself, because they give it its face */
export const SIGNATURE = ['cover', 'section', 'statement', 'photo', 'number', 'quote', 'pause', 'closing'];
export const KINDS = [...SIGNATURE, ...Object.keys(kinds)];
