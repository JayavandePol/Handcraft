/* Glou. One camera move past four rooms, and one rendered can that wears any label and turns. */
import { $, $$, calm, clamp, hold, menu, ramp } from '../../kit/scene.js';

const KINDS = ['orange', 'cherry', 'lemon', 'plum'], NAME = { orange: 'blood orange', cherry: 'sour cherry', lemon: 'lemon', plum: 'damson plum' };
const top = $('.top'), view = $('.walk .hold__view'), set = $('.set'), rooms = $$('.room'), stops = $$('.stops button');

/* ---------- the walk ---------- */
const IN = 0.17, FROM = 0.23;                          // zooming in is done at IN, the walk starts at FROM
const START = () => (innerWidth < 900 ? 0.44 : 0.47);
let here = 0, inside = false, rushing = false;
/** Waits in each room and hurries through the wall. */
const stride = (t) => { const i = Math.min(2, Math.floor(t)), f = t - i; return i + ramp(f, 0.3, 0.9); };
const walk = hold($('.walk'), (p) => {
  if (!walk || !walk.held()) return;
  const z = ramp(p, 0.01, IN), s = START() + (1 - START()) * z, t = clamp((p - FROM) / (0.96 - FROM)) * 3, x = stride(Math.min(t, 2.9999));
  set.style.transform = `translate3d(${(-x * innerWidth).toFixed(1)}px,0,0) scale(${s.toFixed(4)})`;
  $('.open').style.translate = `0 ${(-z * 70).toFixed(1)}svh`; $('.open').style.opacity = clamp(1.15 - z * 3);
  here = Math.round(x); inside = z > 0.96; rushing = inside && Math.abs(x - here) > 0.02;
  rooms.forEach((r, i) => { const on = inside && i === here && Math.abs(x - i) < 0.12; r.classList.toggle('is-on', on); $('.room__text', r).inert = !on; });
  view.classList.toggle('is-inside', inside); view.dataset.flavour = KINDS[here];
  stops.forEach((b, i) => { b.style.setProperty('--done', clamp(t - i + 0.35)); b.toggleAttribute('aria-current', i === here); });
  tint();
}, { smooth: 0.13 });
const goTo = (i) => { if (walk.held()) walk.to(FROM + (0.96 - FROM) * Math.min(i + 0.08, 2.96) / 3); else rooms[i].scrollIntoView(); };
for (const b of $$('[data-room]')) b.addEventListener('click', (e) => { e.preventDefault(); goTo(+b.dataset.room); });

/* the menu takes the colour of what is behind it */
const bands = [...$$('.band'), $('.box')];
function tint() {
  const y = 34, w = $('.walk').getBoundingClientRect(), under = bands.find((b) => { const r = b.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
  const still = !walk?.held(), at = still ? rooms.find((r) => { const q = r.getBoundingClientRect(); return q.top <= y && q.bottom > y; }) : inside && w.bottom > y && rooms[here], f = (under || at)?.dataset?.flavour || '';
  top.classList.toggle('on-room', !!f || under === bands.at(-1)); f ? (top.dataset.flavour = f) : delete top.dataset.flavour;
  const leaving = w.bottom < innerHeight - 30;
  top.classList.toggle('is-solid', leaving || rushing); view.classList.toggle('is-leaving', leaving);
  top.style.setProperty('--band', under || at ? getComputedStyle(under || at).backgroundColor : '');
}
addEventListener('scroll', tint, { passive: true });

/* ---------- a can that turns: columns of the label, then its shadow, then its shine ---------- */
const picture = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; };
const parts = Promise.all([picture('img/can-white.webp'), picture('img/can-black.webp'), ...KINDS.map((k) => picture(`img/label-${k}.webp`))]);
const CAN = { w: 420, h: 1050, r: 202, top: 109, low: 964 };   // in pixels of the render, from scene.py
function paintCan(canvas, [white, black, ...labels], kind, turn) {
  const c = canvas.getContext('2d'), k = canvas.width / CAN.w, label = labels[KINDS.indexOf(kind)], r = CAN.r * k, mid = canvas.width / 2, y = CAN.top * k, h = (CAN.low - CAN.top) * k;
  c.globalCompositeOperation = 'source-over'; c.fillStyle = '#fff'; c.fillRect(0, 0, canvas.width, canvas.height);
  for (let x = -Math.floor(r); x < r; x++) {
    const u = 0.75 + turn + Math.asin(clamp((x + 0.5) / r, -1, 1)) / (2 * Math.PI), wide = Math.max(1, label.width / (2 * Math.PI * Math.sqrt(Math.max(0.02, 1 - (x / r) ** 2)) * r));
    c.drawImage(label, Math.min((((u % 1) + 1) % 1) * label.width, label.width - wide), 0, wide, label.height, mid + x, y, 1.6, h);
  }
  c.globalCompositeOperation = 'multiply'; c.drawImage(white, 0, 0, canvas.width, canvas.height);
  c.save(); c.beginPath(); c.rect(0, y, canvas.width, h); c.clip(); c.globalCompositeOperation = 'lighter'; c.drawImage(black, 0, 0, canvas.width, canvas.height); c.restore();
  c.globalCompositeOperation = 'destination-in'; c.drawImage(white, 0, 0, canvas.width, canvas.height);
}
async function spin(canvas, kind, from, to, ms = 900) {
  const p = await parts, t0 = performance.now(); if (calm.matches) return paintCan(canvas, p, kind, to);
  const step = (now) => { const t = clamp((now - t0) / ms), e = 1 - (1 - t) ** 3; paintCan(canvas, p, kind, from + (to - from) * e); if (t < 1 && canvas.isConnected) requestAnimationFrame(step); };
  paintCan(canvas, p, kind, from); requestAnimationFrame(step);
}

/* ---------- the box ---------- */
const crate = $('.crate'), say = $('[data-say]'), buy = $('[data-buy]'), box = $('.box');
let cans = []; const FULL = 12;
crate.append(...Array.from({ length: FULL }, () => document.createElement('li')));
const few = (n, k) => `${n} ${NAME[k]}`;
function show(text) {
  const n = cans.length, left = FULL - n;
  [...crate.children].forEach((li, i) => {
    const k = cans[i]; if (li.dataset.kind === (k || '')) return;
    li.dataset.kind = k || ''; li.replaceChildren(); if (!k) return;
    const c = Object.assign(document.createElement('canvas'), { width: 210, height: 525 }), b = Object.assign(document.createElement('button'), { type: 'button', title: `Take this ${NAME[k]} out` });
    b.setAttribute('aria-label', b.title); b.addEventListener('click', () => { cans.splice(i, 1); show(`One ${NAME[k]} out.`); });
    li.append(c, b); spin(c, k, -0.9, 0.03 * ((i % 3) - 1));
  });
  for (const f of $$('[data-mix]')) { const k = f.dataset.mix, m = cans.filter((c) => c === k).length; $('output', f).textContent = m; $('[data-less]', f).disabled = !m; }
  for (const b of $$('.mix [data-add]')) b.disabled = !left;
  for (const c of $$('[data-count]')) c.textContent = `${n} of ${FULL}`;
  buy.setAttribute('aria-disabled', left > 0); buy.textContent = left ? `${left} to go` : '12 cans, € 27.60';
  say.textContent = text || (n ? `${KINDS.map((k) => [cans.filter((c) => c === k).length, k]).filter(([m]) => m).map(([m, k]) => few(m, k)).join(', ')}. ${left ? `Room for ${left} more.` : 'The box is full.'}` : 'Your box is empty. Start with the one you looked at longest.');
  const last = cans.at(-1); last ? (box.dataset.flavour = last) : delete box.dataset.flavour; setTimeout(tint, 550);
}
document.addEventListener('click', (e) => {
  const add = e.target.closest('[data-add]'), less = e.target.closest('[data-less]');
  if (add) {
    if (cans.length >= FULL) { if (add.matches('.add')) { add.textContent = 'The box is full'; } return; }
    cans.push(add.dataset.add); show();
    if (add.matches('.add')) add.textContent = `${cans.filter((c) => c === add.dataset.add).length} in the box, one more?`;
  }
  if (less) { const i = cans.lastIndexOf(less.dataset.less); if (i >= 0) { cans.splice(i, 1); show(); } }
  if (e.target.closest('[data-fill]')) { while (cans.length < FULL) cans.push(KINDS.map((k) => [cans.filter((c) => c === k).length, k]).sort((a, b) => a[0] - b[0])[0][1]); show(); }
  if (e.target.closest('[data-buy]')) say.textContent = cans.length < FULL ? `A box holds twelve. ${FULL - cans.length} to go.` : 'This is where the checkout starts. In this design it stops here.';
});
show();

/* ---------- rolling, seen from above: how far a can travels is how far its label turns ---------- */
parts.then((p) => {
  const roll = () => {
    if (innerWidth < 1100) return;
    for (const b of $$('.band')) {
      const r = b.getBoundingClientRect(); if (r.bottom < -50 || r.top > innerHeight + 50) continue;
      const c = $('.band__can', b), t = clamp((innerHeight - r.top) / (innerHeight + r.height)), H = c.offsetHeight, across = (H * 2 * CAN.r) / CAN.h, e = calm.matches ? 0.5 : t;
      const x = innerWidth * (0.62 - 0.17 * e); b.style.setProperty('--x', `${x}px`);
      const turn = -x / (Math.PI * across); if (Math.abs(turn - (c.turn ?? 99)) > 0.0015) { c.turn = turn; paintCan(c, p, b.dataset.flavour, turn); }
    }
  };
  addEventListener('scroll', () => requestAnimationFrame(roll), { passive: true }); addEventListener('resize', roll); roll();
});
menu(); tint();
