/* Cutout: shapes cut from coloured paper, one or two at a time, and round heavy letters. */
import { W, H, text, rect, path, pic, stack } from './kit.mjs';
const T = (t, o) => text(t, { font: 'head', bold: true, lh: 1.02, ls: -0.015, ph: 'title', name: 'Title', ...o });
/* cut by hand: never quite round, never quite straight. Drawn in a field of 100 × 100 */
const S = {
  leaf: 'M4 92 C2 50 20 12 62 6 C78 3 92 4 97 8 C99 30 96 60 74 80 C56 96 26 97 4 92 Z',
  pebble: 'M12 30 C24 4 62 -4 84 16 C104 34 100 74 78 90 C54 106 18 98 6 72 C0 58 4 44 12 30 Z',
  arch: 'M2 98 C1 60 6 22 34 7 C62 -7 92 14 97 48 C99 66 98 84 97 98 C80 99 76 98 70 97 C70 80 70 60 56 50 C44 43 34 52 32 68 C31 78 31 90 31 97 C20 99 10 98 2 98 Z',
  wave: 'M0 40 C14 12 30 10 44 28 C58 46 70 44 82 24 C90 12 96 12 100 16 L100 100 L0 100 Z',
  star: 'M50 2 C54 24 60 32 72 22 C82 14 92 10 96 14 C98 20 90 34 80 42 C72 50 78 56 97 60 C100 66 92 72 76 70 C64 70 66 78 72 94 C66 100 58 92 50 80 C42 72 38 80 28 96 C20 96 20 88 26 76 C30 66 22 66 4 68 C-2 62 6 54 20 50 C30 46 24 38 10 24 C10 16 20 16 32 26 C42 32 46 20 50 2 Z',
};
const cut = (k, x, y, w, h, fill, o) => path(x, y, w, h, S[k], fill, { vw: 100, vh: 100, deco: true, ...o });
export default {
  name: 'cutout', for: ['stage', 'workshop', 'pitch'], words: 'warm playful culture school children community museum food festival charity neighbourhood health kind creative',
  about: 'Shapes cut from coloured paper, with round heavy letters. For culture, schools, neighbourhoods and good causes.',
  colors: { paper: '#ffffff', ink: '#1a1740', paper2: '#ffd6e2', ink2: '#575280', accent: '#2444d4', on: '#ffffff', accent2: '#f0512f', accent3: '#ffc52e', rule: '#d5d3e6', mute: '#b3b0cf' },
  fonts: { head: 'Gabarito', body: 'Gabarito' }, safe: { head: 'Verdana', body: 'Verdana' }, head: { bold: true, lh: 1.05, ls: -0.015 }, bullet: false, radius: 26, low: 0.5,
  frame: (s, k) => ({ deco: [k.i % 3 === 2 ? cut('star', 1076, 34, 150, 150, 'accent2') : cut(['pebble', 'leaf'][k.i % 3], 1080, -70, 290, 270, ['accent3', 'paper2'][k.i % 3])], title: { x: 72, y: 58, w: 960, h: 146, size: s.title?.length > 46 ? 54 : 62 }, area: { x: 72, y: 254, w: 1136, h: 372 } }),
  kinds: {
    cover: (s) => ({ bg: 'accent3', boxes: [s.photo ? pic(s.photo, 700, 40, 620, 640, { d: S.pebble, vw: 100, vh: 100, name: 'Photo' }) : cut('arch', 760, 150, 560, 570, 'accent2'), cut('wave', 0, 560, W, 170, 'accent'), cut('leaf', s.photo ? 620 : 640, 40, 220, 200, 'paper2'), T(s.title, { x: 72, y: 64, w: 580, h: 400, size: 128, min: 54, anchor: 'top' }), text([s.sub, s.by].filter(Boolean), { x: 72, y: 634, w: 1100, h: 66, size: 22, lh: 1.25, gap: 2, color: 'on', anchor: 'middle', ph: 'body', name: 'Subtitle' })] }),
    section: (s, k) => { const v = (Number(s.n) || k.i) % 3, bg = ['paper2', 'accent3', 'accent'][v]; return { bg, boxes: [cut(['star', 'pebble', 'arch'][v], 690, 90, 560, 560, ['accent2', 'accent', 'accent3'][v]), text(String(s.n || ''), { font: 'head', bold: true, x: 790, y: 230, w: 360, h: 280, size: 220, lh: 1, align: 'center', anchor: 'middle', color: v === 2 ? 'ink' : v ? 'on' : 'ink', name: 'Number' }), T(s.title, { x: 72, y: 72, w: 600, h: 576, size: 116, min: 52, anchor: 'bottom', color: v === 2 ? 'on' : 'ink' })] }; },
    statement: (s, k) => { const v = s.bg === 'paper' ? 3 : k.i % 3, bg = ['accent', 'paper2', 'accent3', 'paper'][v], ink = v ? 'ink' : 'on'; return { bg, boxes: [cut(['leaf', 'wave', 'pebble', 'star'][v], v === 1 ? 0 : 960, v === 1 ? 560 : -120, v === 1 ? W : 440, v === 1 ? 170 : 400, ['accent3', 'accent2', 'accent2', 'accent3'][v]), stack(72, v === 1 ? 60 : 200, 1080, v === 1 ? 470 : 450, [T(s.title, { size: 116, min: 54, color: ink }), s.sub && text(s.sub, { size: k.body, color: ink, name: 'Below' })], { gap: 24, anchor: 'bottom' })] }; },
    photo: (s) => ({ bg: 'paper2', boxes: [pic(s.photo, 360, -40, 980, 800, { d: S.pebble, vw: 100, vh: 100, name: 'Photo' }), cut('leaf', -60, 430, 560, 400, 'accent', { name: 'Ground' }), T(s.title, { x: 60, y: 516, w: 350, h: 170, size: 48, min: 26, color: 'on', anchor: 'bottom' })] }),
    number: (s) => ({ bg: 'paper', boxes: [cut('pebble', 40, 50, 760, 620, 'accent3'), text(s.value, { font: 'head', bold: true, x: 110, y: 180, w: 620, h: 360, size: 300, min: 110, lines: 1, lh: 1, ls: -0.03, align: 'center', anchor: 'middle', name: 'Number' }), T(s.title, { x: 850, y: 72, w: 370, h: 540, size: 50, min: 28, anchor: 'middle' }), s.source && text(s.source, { x: 850, y: 640, w: 370, h: 40, size: 14, color: 'ink2', name: 'Source' })].filter(Boolean) }),
    quote: (s) => ({ bg: 'accent', boxes: [s.photo ? pic(s.photo, 40, 90, 460, 540, { d: S.pebble, vw: 100, vh: 100, name: 'Photo' }) : cut('star', 60, 160, 340, 340, 'accent3'), stack(560, 60, 650, H - 120, [T(s.title, { size: 68, min: 36, lh: 1.08, color: 'on' }), text(s.who, { size: 24, color: 'accent3', name: 'Who' })], { gap: 28, anchor: 'middle' })] }),
    pause: (s) => ({ bg: 'accent2', boxes: [cut('pebble', 640, 120, 600, 560, 'accent3'), T(s.title, { x: 72, y: 72, w: 560, h: 500, size: 130, min: 60, color: 'ink' }), text(s.until, { x: 730, y: 270, w: 420, h: 260, font: 'head', bold: true, size: 96, min: 44, lh: 1.05, align: 'center', anchor: 'middle', name: 'Until' })] }),
    closing: (s, k) => ({ bg: 'accent', boxes: [cut('wave', 0, 540, W, 190, 'accent3'), cut('leaf', 930, 50, 300, 270, 'accent2'), T(s.title, { x: 72, y: 64, w: 830, h: 330, size: 108, min: 52, color: 'on' }), text([].concat(s.sub || [], s.contact || []), { x: 72, y: 410, w: 1000, h: 130, size: k.body, gap: 6, color: 'on', ph: 'body', name: 'Next step' })] }),
  },
};
