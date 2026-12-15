/* Moth: eat the light, stay off the threads. Drawn on a small canvas and blown up, so every pixel is a real one. */
const $ = (s) => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion: reduce)');
const C = { d: '#24123a', k: '#160a26', p: '#4a2d6b', h: '#ff5d5d', m: '#58e0b0', i: '#ffe9c7', o: '#d3a97b', q: '#8a5fb0' };
const sprite = (rows) => { const c = document.createElement('canvas'); c.width = rows[0].length; c.height = rows.length; const g = c.getContext('2d'); rows.forEach((r, y) => [...r].forEach((k, x) => { if (C[k]) { g.fillStyle = C[k]; g.fillRect(x, y, 1, 1); } })); return c; };
const MOTH = [
  sprite(['i....o...o....i', 'ioi...o.o...ioi', 'iooi..kkk..iooi', 'ioooi.iki.ioooi', 'iohooiioiioohoi', '.ioooiikiioooi.', '..iooiioiiooi..', '...ioiikiioi...', '..iohi.o.ihoi..', '..iooi.k.iooi..', '...ii..o..ii...']),
  sprite(['.....o...o.....', '......o.o......', '....i.kkk.i....', '...ioiikiioi...', '...ioiioiioi...', '...ohiikiiho...', '...ioiioiioi...', '...ioiikiioi...', '...ihi.o.ihi...', '...ioi.k.ioi...', '....i..o..i....']),
];
const SPIDER = sprite(['h....h....h', '.h..hhh..h.', '..hhhhhhh..', '.h.hkhkh.h.', 'h.hhhhhhh.h', '..h.hhh.h..', '.h.h...h.h.', 'h..h...h..h']);
const LIGHT = [sprite(['..m..', '.mim.', 'miiim', '.mim.', '..m..']), sprite(['.....', '..m..', '.mim.', '..m..', '.....'])];

const cv = $('#c'), g = cv.getContext('2d'), S = { on: false, t: 0, pts: 0 }, rnd = (a, b) => a + Math.random() * (b - a);
let W = 0, H = 0, moth, lights, spiders, bits = [], keys = {}, aim = null, last = 0, clock = 0, seen = true, best = 0, au;
try { best = +localStorage.getItem('coin-hall-best') || 0; } catch { /* private window: the score lasts until you leave */ }
const stars = Array.from({ length: 70 }, (_, i) => [(i * 73 % 101) / 101, (i * 37 % 89) / 89, i % 7]);
const size = () => { const r = cv.getBoundingClientRect(), k = r.width < 700 ? 3 : 5; W = cv.width = Math.ceil(r.width / k); H = cv.height = Math.ceil(r.height / k); if (moth) { moth.x = Math.min(moth.x, W - 8); moth.y = Math.min(moth.y, H - 8); } };
const light = () => ({ x: rnd(10, W - 10), y: rnd(26, H - 14), o: Math.random() * 9 });
const spider = (i, n) => ({ u: (i + .5) / n, len: rnd(.3, .75), sp: rnd(.5, 1.1), o: Math.random() * 6 });
const reset = () => { moth = { x: W * .68, y: H * .46, vx: 0, vy: 0 }; lights = Array.from({ length: 6 }, light); const n = Math.max(3, Math.round(W / 62)); spiders = Array.from({ length: n }, (_, i) => spider(i, n)); bits = []; aim = null; keys = {}; };
const pop = (x, y, c, n) => { for (let i = 0; i < n; i++) bits.push({ x, y, vx: rnd(-60, 60), vy: rnd(-70, 40), l: rnd(.2, .7), c }); };
const beep = (f, to, d, type = 'square') => { if (!au) return; const o = au.createOscillator(), a = au.createGain(), t = au.currentTime; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + d); a.gain.setValueAtTime(.05, t); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a).connect(au.destination); o.start(); o.stop(t + d); };
const board = () => { const list = [['Mrs. Pool', 61], ['Otto, 11', 44], ['The plumber', 27], ['The cat', 9]]; if (best) list.push(['You', best]); $('#table').innerHTML = list.sort((a, b) => b[1] - a[1]).map(([n, s], i) => `<li class="${n === 'You' ? 'you' : ''}"><span>${i + 1}</span><span>${n}</span><span>${s}</span></li>`).join(''); $('#best').textContent = best; };

const begin = () => { au ||= new AudioContext(); au.resume(); size(); reset(); S.on = true; S.t = 0; S.pts = 0; $('#pts').textContent = 0; $('#screen').classList.add('playing'); cv.focus({ preventScroll: true }); beep(440, 880, .12); };
const end = () => {
  S.on = false; pop(moth.x, moth.y, C.i, 30); beep(300, 60, .5, 'sawtooth'); const record = S.pts > best; if (record) { best = S.pts; try { localStorage.setItem('coin-hall-best', best); } catch { /* see above */ } }
  $('#title').textContent = record ? 'Record' : 'Ouch'; $('#go').textContent = 'One more'; $('#hint').textContent = `${S.pts} light${S.pts === 1 ? '' : 's'} in ${Math.round(S.t)} seconds. ${S.pts < 9 ? 'The cat has nine.' : S.pts < 27 ? 'Better than the cat.' : 'You have done this before.'}`;
  $('#screen').classList.remove('playing'); board(); $('#go').focus({ preventScroll: true });
};
const thread = (s) => { const L = (S.on ? Math.min(1, .55 + S.t / 60) : .5) * s.len * H, t = S.on ? S.t : clock; return L * (.62 + .38 * Math.sin(t * s.sp * (S.on ? 1 + S.t / 90 : .6) + s.o)); };

function step(dt) {
  if (S.on) {
    S.t += dt; let ax = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0), ay = (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0);
    if (aim && !ax && !ay) { const dx = aim[0] - moth.x, dy = aim[1] - moth.y, d = Math.hypot(dx, dy); if (d > 3) { ax = dx / Math.max(d, 22); ay = dy / Math.max(d, 22); } }
    const k = Math.min(1, dt * 7); moth.vx += (ax * 150 - moth.vx) * k; moth.vy += (ay * 150 + Math.sin(S.t * 9) * 14 - moth.vy) * k; moth.x = Math.max(8, Math.min(W - 8, moth.x + moth.vx * dt)); moth.y = Math.max(8, Math.min(H - 7, moth.y + moth.vy * dt));
    for (const l of lights) if (Math.hypot(l.x - moth.x, l.y - moth.y) < 10) { pop(l.x, l.y, C.m, 9); Object.assign(l, light()); $('#pts').textContent = ++S.pts; beep(620 + S.pts % 8 * 70, 1240 + S.pts % 8 * 70, .09); if (S.pts % 10 === 0) spiders.push(spider(Math.floor(rnd(0, 12)), 12)); }
    for (const s of spiders) { const x = s.u * W, y = thread(s); if (S.t > 1.2 && (Math.hypot(x - moth.x, y - moth.y) < 9 || (Math.abs(x - moth.x) < 4 && moth.y < y))) return end(); }
  } else if (!calm.matches) { moth.x = W * .7 + Math.sin(clock * .9) * W * .16; moth.y = H * .4 + Math.sin(clock * 1.7) * H * .13; }
  bits = bits.filter((b) => (b.l -= dt) > 0); for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 120 * dt; }
}
function draw() {
  g.fillStyle = C.k; g.fillRect(0, 0, W, H); for (const [x, y, k] of stars) { g.fillStyle = k ? C.p : C.q; g.fillRect(x * W | 0, y * H | 0, 1, 1); }
  const mx = W * .86 | 0, my = H * .2 | 0, r = Math.min(W, H) * .13 | 0; for (let y = -r; y <= r; y++) { const w = Math.sqrt(r * r - y * y) | 0, w2 = Math.sqrt(Math.max(0, r * r * .82 - (y + r * .1) ** 2)) | 0; g.fillStyle = C.i; g.fillRect(mx - w, my + y, w * 2, 1); g.fillStyle = C.k; g.fillRect(mx - w2 - (r * .34 | 0), my + y, w2 * 2, 1); }
  for (let x = 0; x < W; x += 3) { const h = (Math.sin(x * .11) * 4 + Math.sin(x * .037) * 9 + 23) | 0; g.fillStyle = C.d; g.fillRect(x, H - h, 3, h); if (x % 9 === 0) { g.fillStyle = C.p; g.fillRect(x, H - (h * .6 | 0), 1, 5); } }
  const f = clock * 9 | 0; for (const l of lights) g.drawImage(LIGHT[(f + (l.o | 0)) % 3 ? 0 : 1], (l.x | 0) - 2, (l.y | 0) - 2);
  for (const s of spiders) { const x = s.u * W | 0, y = thread(s) | 0; g.fillStyle = C.q; g.fillRect(x, 0, 1, y); g.drawImage(SPIDER, x - 5, y - 3); }
  for (const b of bits) { g.fillStyle = b.c; g.fillRect(b.x | 0, b.y | 0, 2, 2); } if (S.on || !bits.length) g.drawImage(MOTH[f % 2], (moth.x | 0) - 7, (moth.y | 0) - 5);
}
const tick = (now) => { const dt = Math.min(.04, (now - last) / 1000 || 0); last = now; if (seen && !document.hidden) { if (!calm.matches || S.on) clock += dt; step(dt); draw(); } requestAnimationFrame(tick); };
const at = (e) => { const r = cv.getBoundingClientRect(); aim = [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
cv.onpointermove = at; cv.onpointerdown = (e) => { if (S.on) at(e); }; cv.onclick = (e) => { if (!S.on) { begin(); at(e); } };
cv.onkeydown = (e) => { if (e.key.startsWith('Arrow') && S.on) { keys[e.key] = true; aim = null; e.preventDefault(); } if ((e.key === 'Enter' || e.key === ' ') && !S.on) { e.preventDefault(); begin(); } if (e.key === 'Escape' && S.on) end(); };
addEventListener('keyup', (e) => { keys[e.key] = false; }); $('#go').onclick = begin; addEventListener('resize', size); new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (!seen && S.on) end(); }).observe(cv);

/* the other machines, on a grid of 40 by 60 */
const looks = ['hm', 'mh', 'iq', 'qi', 'hi', 'pp', 'mi', 'ih'];
document.querySelectorAll('.game canvas').forEach((c, i) => {
  const q = c.getContext('2d'), [a, b] = looks[i], R = (k, x, y, w, h) => { q.fillStyle = C[k]; q.fillRect(x, y, w, h); };
  R('k', 3, 56, 36, 4); R(a, 4, 2, 30, 55); R('k', 34, 4, 3, 53); R('d', 6, 4, 26, 8); for (let x = 0; x < 11; x++) if ((x * 7 + i * 3) % 5) R(b, 8 + x * 2, 6 + (x * i) % 2, 2, 3); R('k', 6, 14, 26, 20);
  if (i !== 5) { for (let k = 0; k < 9; k++) R('mhiq'[(k + i) % 4], 8 + (k * 11 + i * 5) % 21, 16 + (k * 7 + i * 3) % 15, 2 + (k + i) % 3, 2); R('i', 12 + i, 29, 4, 3); } else { R('i', 11, 20, 16, 7); R('h', 13, 22, 12, 1); R('h', 13, 24, 8, 1); }
  R('o', 4, 36, 30, 2); R('i', 4, 38, 30, 5); R('k', 10, 35, 1, 5); R('h', 9, 33, 3, 3); R('h', 20, 39, 3, 2); R('m', 25, 39, 3, 2); R('k', 14, 48, 10, 6); R('i', 18, 50, 2, 3);
});
size(); reset(); board(); requestAnimationFrame(tick);
