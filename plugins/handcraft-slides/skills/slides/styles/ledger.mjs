/* Ledger: the columns of an account book. Tall numbers, thin lines, everything adds up. */
import { W, H, text, rect, line, pic, stack } from './kit.mjs';
const C = [64, 352, 640, 928, 1216], T = (t, o) => text(t, { font: 'head', lh: 1.04, ls: -0.015, ph: 'title', name: 'Title', ...o });
/* the four columns are only ticked off at the edges: a line never runs through a word */
const rules = (c = 'ink') => C.slice(0, 4).flatMap((x) => [line(x, 0, x, 26, c, 1.5, { deco: true }), line(x, H - 26, x, H, c, 1.5, { deco: true })]);
export default {
  name: 'ledger', for: ['pitch', 'report'], words: 'finance consulting investor proposal quote legal advice property wine craft calm trust numbers growth',
  about: 'Four thin columns and tall book numbers in deep green. For proposals and investors who read the figures.',
  colors: { paper: '#f2f6f1', ink: '#0f2a1f', paper2: '#dfe9de', ink2: '#48604f', accent: '#0c6b45', on: '#ffffff', accent2: '#b7791a', accent3: '#a9c9b4', rule: '#c2d1c3', mute: '#a4b8a8' },
  fonts: { head: 'Libre Caslon Display', body: 'Libre Franklin' }, safe: { head: 'Georgia', body: 'Arial' }, head: { bold: false, lh: 1.06, ls: -0.01 }, bullet: false, steptitle: 'body', low: 1,
  frame: (s) => ({ deco: rules(), title: { x: C[0], y: 52, w: 840, h: 150, size: s.title?.length > 60 ? 52 : 62 }, area: { x: C[0], y: 262, w: 1152, h: 360 } }),
  kinds: {
    cover: (s) => ({ bg: 'paper', boxes: [...rules(), s.photo ? pic(s.photo, C[3] - 12, 0, W - C[3] + 12, H, { name: 'Photo' }) : rect(C[3] - 12, 0, W - C[3] + 12, H, 'accent', { deco: true }), T(s.title, { x: C[0], y: 60, w: 820, h: 430, size: 150, min: 64 }), text([s.sub, s.by].filter(Boolean), { x: C[0], y: 540, w: 540, h: 120, size: 24, gap: 8, anchor: 'bottom', ph: 'body', name: 'Subtitle' })] }),
    section: (s) => ({ bg: 'accent', boxes: [...rules('on'), text(String(s.n || ''), { font: 'head', x: C[0], y: 40, w: 270, h: 260, size: 230, lh: 1.1, color: 'on', name: 'Number' }), T(s.title, { x: C[1], y: 330, w: 850, h: 330, size: 116, min: 56, color: 'on', anchor: 'bottom' })] }),
    statement: (s, k) => ({ bg: s.bg === 'accent' ? 'accent' : 'paper', boxes: [...rules(s.bg === 'accent' ? 'on' : 'ink'), stack(C[0], 60, 1090, H - 120, [T(s.title, { size: 112, min: 54, color: s.bg === 'accent' ? 'on' : 'ink' }), s.sub && text(s.sub, { size: k.body, lh: 1.4, color: s.bg === 'accent' ? 'on' : 'ink2', name: 'Below' })], { gap: 34, anchor: 'bottom' })] }),
    photo: (s) => ({ bg: 'paper', boxes: [pic(s.photo, C[1] - 12, 0, W - C[1] + 12, H, { name: 'Photo' }), T(s.title, { x: C[0] - 20, y: 60, w: C[1] - C[0] - 14, h: 600, size: 48, min: 28, anchor: 'bottom' })] }),
    number: (s, k) => ({ bg: 'paper', boxes: [...rules(), text(s.value, { font: 'head', x: C[0], y: 20, w: 1152, h: 460, size: 440, min: 150, lines: 1, lh: 1.02, ls: -0.03, align: 'right', color: 'accent', anchor: 'middle', name: 'Number' }), line(C[0], 500, W - 64, 500, 'ink', 1.5, { deco: true }), T(s.title, { x: C[0], y: 524, w: 840, h: 130, size: 44, min: 28, lh: 1.12 }), s.source && text(s.source, { x: C[3], y: 530, w: 288, h: 80, size: 14, lh: 1.4, color: 'ink2', name: 'Source' })].filter(Boolean) }),
    quote: (s) => ({ bg: 'paper2', boxes: [s.photo && pic(s.photo, C[3] - 12, 0, W - C[3] + 12, H, { name: 'Photo' }), stack(C[0], 60, s.photo ? 800 : 1060, H - 120, [T(s.title, { size: 78, min: 40, lh: 1.12 }), text(s.who, { size: 22, color: 'ink2', name: 'Who' })], { gap: 34, anchor: 'middle' })].filter(Boolean) }),
    pause: (s) => ({ bg: 'accent', boxes: [T(s.title, { x: C[0], y: 60, w: 800, h: 300, size: 130, min: 70, color: 'on' }), text(s.until, { x: C[2], y: 380, w: 576, h: 280, font: 'head', size: 120, min: 50, align: 'right', anchor: 'bottom', lh: 1.05, color: 'on', name: 'Until' })] }),
    closing: (s, k) => ({ bg: 'paper', boxes: [...rules(), rect(C[3] - 12, 0, W - C[3] + 12, H, 'accent', { deco: true }), T(s.title, { x: C[0], y: 60, w: 820, h: 330, size: 104, min: 52 }), text([].concat(s.sub || [], s.contact || []), { x: C[0], y: 440, w: 780, h: 220, size: k.body, gap: 10, anchor: 'bottom', ph: 'body', name: 'Next step' })] }),
  },
};
