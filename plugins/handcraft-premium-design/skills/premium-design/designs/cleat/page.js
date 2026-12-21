/* Cleat. A plan that works: metres in, pixels only at the end. The numbers are the ones of scene.py. */
import { $, $$, calm, clamp, hold, menu, only, ramp } from '../../kit/scene.js';

const SIZE = { yacht: [11.4, 3.5], sloop: [7.2, 2.3], cruiser: [13.2, 4.3], fisher: [9.4, 3.4], barge: [12.6, 4.0], launch: [6, 2.15] };
const PIERS = [{ id: 'A', x: 50, wide: 3.9, max: 9.6, beam: 3.5 }, { id: 'B', x: 76, wide: 5.2, max: 13.5, beam: 4.4 }], TOP = 47.5, LOW = 8, RATE = 2.4;
const m = (n) => `${n.toFixed(1)} m`, euro = (n) => `€ ${Math.round(n)}`;

/* ---------- the berths, and who lives there ---------- */
const berths = PIERS.flatMap((p) => { const n = Math.floor((TOP - LOW) / p.wide); return [-1, 1].flatMap((side, k) => Array.from({ length: n }, (_, i) => ({ id: `${p.id}${k * n + i + 1}`, pier: p, side, y: TOP - (i + 0.5) * p.wide, max: p.max, beam: p.beam }))); });
const berth = (id) => berths.find((b) => b.id === id);
const HOME = { A1: 'sloop', A2: 'launch', A3: 'fisher', A5: 'sloop', A7: 'fisher', A8: 'launch', A10: 'sloop', A11: 'launch', A13: 'sloop', A14: 'sloop', A16: 'launch', A17: 'sloop', A19: 'launch', B1: 'yacht', B4: 'yacht', B5: 'barge', B6: 'cruiser', B8: 'barge', B9: 'yacht', B12: 'yacht', B13: 'cruiser' };
const AWAY = { A4: 1, A6: 4, A9: 2, A15: 3, B2: 2, B3: 1, B7: 5, B10: 3, B11: 2, B14: 1 };               // berth holder is back after so many nights
const DAY = ['', 'tomorrow', 'Saturday', 'Sunday', 'Monday', 'Tuesday'];
const VISITORS = [
  { name: 'Zwaluw', kind: 'yacht', nights: 2, at: [9.5, 21.6], up: [31.6, 25] }, { name: 'Tante Bep', kind: 'fisher', nights: 3, at: [26.5, 21.6], up: [32.6, 33] },
  { name: 'Halcyon', kind: 'cruiser', nights: 3, at: [10.4, 12.6], up: [31, 48.4] }, { name: 'Roza', kind: 'launch', nights: 1, at: [26.5, 12.6], up: [33.8, 40.6] },
];
const middle = (b, len) => b.pier.x + b.side * (1.1 + 0.5 + len / 2);
function boat(kind, x, y, tag = 'div') {
  const e = document.createElement(tag), [l, b] = SIZE[kind], i = new Image(); i.src = `img/${kind}.webp`; i.alt = ''; i.width = 960; i.height = 480; i.draggable = false; e.className = 'boat'; e.append(i);
  for (const [k, v] of Object.entries({ x, y, l, b })) e.style.setProperty(`--${k}`, v); return e;
}
const residents = (map) => Object.entries(HOME).forEach(([id, kind]) => { const b = berth(id); map.append(boat(kind, middle(b, SIZE[kind][0]), b.y)); });

/* ---------- the plan ---------- */
const plan = $('.plan'), map = $('[data-map]'), say = $('[data-say]');
const upright = matchMedia('(max-aspect-ratio: 1/1)');
const taken = {}; let picked = null;
residents(map);

function why(v, b) {
  const [l, w] = SIZE[v.kind], back = AWAY[b.id];
  if (l > b.max) return `${v.name} is ${m(l)} long. ${b.id} takes ${m(b.max)}.`;
  if (w > b.beam) return `${v.name} is ${m(w)} wide. ${b.id} takes ${m(b.beam)}.`;
  if (back && back < v.nights) return `The owner of ${b.id} is back ${DAY[back]}. ${v.name} stays ${v.nights} nights.`;
  return '';
}
const free = (b) => !HOME[b.id] && !taken[b.id];
for (const b of berths) {
  const e = document.createElement('button'); e.type = 'button'; e.className = 'berth'; e.tabIndex = -1; b.el = e; e.append(Object.assign(document.createElement('span'), { textContent: b.id }));
  for (const [k, v] of Object.entries({ x: middle(b, b.max - 1), y: b.y, l: b.max - 0.4, b: b.pier.wide - 0.9 })) e.style.setProperty(`--${k}`, v);
  e.addEventListener('click', () => { const v = picked; if (v) { drop(v, b); v.el.focus({ preventScroll: true }); } }); map.append(e);
}
for (const v of VISITORS) {
  const [l, w] = SIZE[v.kind], e = boat(v.kind, 0, 0, 'button'); e.type = 'button'; e.classList.add('is-visitor'); v.el = e; v.pos = [0, 0];
  const n = document.createElement('span'); n.className = 'boat__name'; n.innerHTML = `<b>${v.name}</b> <span>${m(l)}, ${v.nights} night${v.nights > 1 ? 's' : ''}</span>`; e.append(n);
  e.setAttribute('aria-label', `${v.name} ${m(l)}, ${v.nights} night${v.nights > 1 ? 's' : ''}, ${m(w)} wide`); e.setAttribute('aria-pressed', 'false');
  map.append(e); drag(v);
}
const put = (v, x, y) => { v.pos = [x, y]; v.el.style.setProperty('--x', x.toFixed(3)); v.el.style.setProperty('--y', y.toFixed(3)); };
const wait = (v) => (upright.matches ? v.up : v.at);

function pick(v) {
  picked = v; plan.classList.toggle('is-choosing', !!v);
  for (const o of VISITORS) { o.el.classList.toggle('is-picked', o === v); o.el.setAttribute('aria-pressed', o === v); }
  for (const b of berths) { const f = free(b), no = v && f ? why(v, b) : ''; b.el.classList.toggle('is-free', f); b.el.classList.toggle('fits', !!v && f && !no); b.el.classList.toggle('no', !!no); b.el.tabIndex = v && f && !no ? 0 : -1; if (v && f) b.el.setAttribute('aria-label', no || `Berth ${b.id}, fits${AWAY[b.id] ? `, owner back ${DAY[AWAY[b.id]]}` : ''}`); }
  if (v) { const n = berths.filter((b) => free(b) && !why(v, b)).length; say.textContent = `${v.name}, ${m(SIZE[v.kind][0])}, ${v.nights} night${v.nights > 1 ? 's' : ''}. ${n} berth${n === 1 ? ' fits' : 's fit'}.`; }
}
function drop(v, b) {
  const no = b && (!free(b) && v.berth !== b ? `${b.id} is taken.` : why(v, b));
  if (!b || no) { say.textContent = no || `${v.name} is still waiting.`; pick(null); if (no) say.textContent = no; sail(v, v.berth ? [middle(v.berth, SIZE[v.kind][0]), v.berth.y] : wait(v)); return false; }
  if (v.berth) delete taken[v.berth.id];
  v.berth = b; taken[b.id] = v; v.el.classList.add('is-moored'); pick(null); sail(v, [middle(b, SIZE[v.kind][0]), b.y]);
  const back = AWAY[b.id]; say.textContent = `${v.name} is in ${b.id}${back ? `, whose owner is back ${DAY[back]}` : ''}. ${v.nights} night${v.nights > 1 ? 's' : ''}, ${m(SIZE[v.kind][0])} at € ${RATE.toFixed(2)}: ${euro(v.nights * SIZE[v.kind][0] * RATE)}.`;
  sums(); return true;
}
function sums() {
  const left = VISITORS.filter((v) => !v.berth).length;
  $('[data-free]').textContent = berths.filter(free).length; $('[data-fee]').textContent = euro(VISITORS.reduce((s, v) => s + (v.berth ? SIZE[v.kind][0] * RATE : 0), 0));
  $('[data-auto]').disabled = !left; $('[data-auto]').textContent = left ? 'Let Cleat do it' : 'All moored';
}
/** Sails there, through the open water when it comes from the waiting place. */
function sail(v, [x, y], via) {
  cancelAnimationFrame(v.raf); const pts = [v.pos, ...(via || []), [x, y]]; if (calm.matches) return put(v, x, y);
  const leg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), all = leg.reduce((a, b) => a + b, 0) || 1, ms = Math.min(2600, 260 + all * 38), t0 = performance.now();
  const step = (now) => { const t = clamp((now - t0) / ms); let d = all * (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2), i = 0; while (i < leg.length - 1 && d > leg[i]) d -= leg[i++]; const f = leg[i] ? d / leg[i] : 1; put(v, pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f); if (t < 1) v.raf = requestAnimationFrame(step); };
  v.raf = requestAnimationFrame(step);
}

/* with a mouse you drag, with a finger or the keyboard you pick a boat and then a berth */
function metres(e) {
  const r = map.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
  return upright.matches ? [fy * 96, fx * 60] : [fx * 96, (1 - fy) * 60];
}
function drag(v) {
  let from = null, moved = false, over = null;
  const at = ([x, y]) => berths.find((b) => Math.abs(y - b.y) < b.pier.wide / 2 && Math.abs(x - middle(b, b.max - 1)) < b.max / 2 + 1);
  v.el.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch' || e.button) return; from = metres(e); moved = false; v.el.setPointerCapture(e.pointerId); cancelAnimationFrame(v.raf); });
  v.el.addEventListener('pointermove', (e) => {
    if (!from) return; const p = metres(e); if (!moved && Math.hypot(p[0] - from[0], p[1] - from[1]) < 0.5) return;
    if (!moved) { moved = true; v.grip = [v.pos[0] - from[0], v.pos[1] - from[1]]; if (v.berth) { delete taken[v.berth.id]; sums(); } pick(v); v.el.classList.add('is-held'); }
    put(v, p[0] + v.grip[0], p[1] + v.grip[1]); const b = at(v.pos);
    if (b !== over) { over?.el.classList.remove('is-over'); over = b; b?.el.classList.add('is-over'); if (b) say.textContent = !free(b) ? `${b.id} is taken.` : why(v, b) || `${b.id} fits.${AWAY[b.id] ? ` The owner is back ${DAY[AWAY[b.id]]}.` : ''}`; }
  });
  const up = () => { if (!from) return; from = null; v.el.classList.remove('is-held'); over?.el.classList.remove('is-over'); if (moved) { if (v.berth) taken[v.berth.id] = v; drop(v, over); over = null; } };
  v.el.addEventListener('pointerup', up); v.el.addEventListener('pointercancel', up);
  v.el.addEventListener('click', (e) => {
    if (moved) { moved = false; return; } pick(picked === v ? null : v); if (!picked) say.textContent = 'Pick a boat that is waiting.';
    else if (e.detail === 0) berths.find((b) => b.el.classList.contains('fits'))?.el.focus({ preventScroll: true });   // by keyboard: on to the berths that fit
  });
}
addEventListener('keydown', (e) => { if (e.key === 'Escape' && picked) { const v = picked; pick(null); v.el.focus(); } });

$('[data-auto]').addEventListener('click', async () => {
  // the longest first; each gets the smallest berth that still fits, so the big ones stay free
  const todo = VISITORS.filter((v) => !v.berth).sort((a, b) => SIZE[b.kind][0] - SIZE[a.kind][0]); pick(null); let sum = 0;
  for (const v of todo) {
    const b = berths.filter((o) => free(o) && !why(v, o)).sort((p, q) => p.max - q.max || (AWAY[p.id] || 9) - (AWAY[q.id] || 9) || q.y - p.y)[0]; if (!b) continue;
    const from = [...v.pos]; drop(v, b); put(v, ...from); const x = middle(b, SIZE[v.kind][0]);
    const lane = b.side < 0 ? (b.pier.id === 'A' ? 32 : 61.5) : b.pier.id === 'A' ? 61.5 : 90;
    sail(v, [x, b.y], b.pier.id === 'A' && b.side < 0 ? [[lane, b.y]] : [[34, 3.6], [lane, 3.6], [lane, b.y]]); sum += v.nights * SIZE[v.kind][0] * RATE;
    await new Promise((r) => setTimeout(r, calm.matches ? 0 : 650));
  }
  say.textContent = `Four boats, four berths. The bills add up to ${euro(sum)}.`; if (todo.length < 4) say.textContent = `The last ${todo.length === 1 ? 'one is' : `${todo.length} are`} in. Everybody has a berth.`;
});
$('[data-reset]').addEventListener('click', () => { for (const v of VISITORS) { if (v.berth) delete taken[v.berth.id]; v.berth = null; v.el.classList.remove('is-moored'); sail(v, wait(v)); } pick(null); sums(); say.textContent = 'Four boats are waiting. Pick one up.'; });
const settle = () => VISITORS.forEach((v) => put(v, ...(v.berth ? [middle(v.berth, SIZE[v.kind][0]), v.berth.y] : wait(v)))); settle(); upright.addEventListener('change', settle); sums();

/* ---------- the tour ---------- */
const tour = $('[data-tour]'), stops = $$('.stop'); residents(tour);
const guest = (kind, id) => { const b = berth(id); tour.append(boat(kind, middle(b, SIZE[kind][0]), b.y)); }; guest('yacht', 'B2'); guest('fisher', 'A6'); guest('cruiser', 'B10');
const note = (i, x, y, html) => { const e = document.createElement('div'); e.className = 'note'; e.dataset.at = i; e.style.setProperty('--x', x); e.style.setProperty('--y', y); e.innerHTML = `<span>${html}</span>`; tour.append(e); };
const rule = (i, x, y, l) => { const e = document.createElement('div'); e.className = 'rule'; e.dataset.at = i; for (const [k, v] of Object.entries({ x, y, l })) e.style.setProperty(`--${k}`, v); tour.append(e); };
note(0, 45, berth('A4').y, 'A4, free tonight<small>Owner back tomorrow</small>'); note(0, 45, berth('A9').y, 'A9, free<small>Owner back Saturday</small>'); tour.lastChild.classList.add('only-wide');
rule(1, middle(berth('B2'), 11.4), berth('B2').y - 2.55, 11.4); note(1, middle(berth('B2'), 11.4), berth('B3').y - 0.5, '11.4 m long<small>B2 takes 13.5</small>');
note(2, middle(berth('B10'), 13.2), berth('B11').y, 'Halcyon, B10<small>3 nights × 13.2 m, € 95, paid</small>');
const VIEW = [{ x: 47, y: 25, z: 1.55 }, { x: 69, y: 36.5, z: 2.4 }, { x: 82, y: 31.5, z: 2.1 }];
const fly = (p) => {
  const t = p * 2, i = Math.min(1, Math.floor(t)), f = ramp(t - i, 0.3, 0.8), a = VIEW[i], b = VIEW[i + 1], mix = (k) => a[k] + (b[k] - a[k]) * f;
  const win = tour.parentElement, up = upright.matches, u = tour.offsetWidth / 96, z = mix('z') * (up ? 0.9 : 1), cx = mix('x'), cy = 60 - mix('y'), sx = win.clientWidth / 2, sy = win.clientHeight / 2;
  tour.style.setProperty('--zoom', z);
  const keep = (v, size, room) => clamp(v, Math.min(0, room - size), 0);      // never past the edge of the model
  tour.style.transform = up ? `translate(${keep(sx + cy * u * z - 60 * u * z, 60 * u * z, win.clientWidth) + 60 * u * z}px, ${keep(sy - cx * u * z, 96 * u * z, win.clientHeight)}px) rotate(90deg) scale(${z})` : `translate(${keep(sx - cx * u * z, 96 * u * z, win.clientWidth)}px, ${keep(sy - cy * u * z, 60 * u * z, win.clientHeight)}px) scale(${z})`;
  const n = p < 0.32 ? 0 : p < 0.76 ? 1 : 2; if (!calm.matches) only(stops, n); for (const e of $$('[data-at]', tour)) e.classList.toggle('is-on', +e.dataset.at === n);
};
hold($('.tour'), fly);

/* ---------- price, call, top ---------- */
const range = $('#berths'), cost = () => { const n = +range.value; $('[data-price]').textContent = euro(89 + n * 1.1); $('[data-berths]').textContent = `${n} berths`; range.setAttribute('aria-valuetext', `${n} berths, ${euro(89 + n * 1.1)} a month`); range.style.setProperty('--at', `${((n - 40) / 560) * 100}%`); };
range.addEventListener('input', cost); cost();
$('.form').addEventListener('submit', (e) => {
  e.preventDefault(); const f = e.target, bad = [...f.elements].filter((i) => i.willValidate && !i.checkValidity()); for (const i of f.querySelectorAll('input')) i.toggleAttribute('aria-invalid', false);
  const out = $('.form__say'); if (bad[0]) { bad.forEach((i) => i.setAttribute('aria-invalid', 'true')); bad[0].focus(); out.textContent = bad[0].name === 'email' ? 'We need an email address to answer you.' : 'Which harbour is it?'; return; }
  out.textContent = `This is a design, so nothing was sent. For ${f.harbour.value} we would call ${{ early: 'before nine', noon: 'over lunch', late: 'after five' }[f.when.value]}.`;
});
const top = $('.top'), light = () => { const y = 34, on = (s) => { const r = $(s).getBoundingClientRect(); return r.top <= y && r.bottom > y; }, sea = on('.plan'), call = on('.call'); top.classList.toggle('on-sea', sea); top.classList.toggle('is-solid', !sea); top.classList.toggle('on-roof', call); };
addEventListener('scroll', light, { passive: true }); light(); menu();
