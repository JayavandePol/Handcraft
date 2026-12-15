const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], calm = matchMedia('(prefers-reduced-motion: reduce)');

/* piano: the white keys are the paper, the black ones and the coloured ones are drawn */
$('#keys').innerHTML = Array.from({ length: 7 }, (_, i) => `<rect class="key ${i % 3 === 1 ? 'b' : ''} k${i}" x="${i * 75 - 2}" y="-60" width="72" height="900" ${i % 3 === 1 ? '' : 'fill="none"'} style="stroke:var(--shape);stroke-width:5"/>`).join('')
  + [0, 1, 3, 4, 5].map((i) => `<rect class="key a k${(i + 2) % 7}" x="${i * 75 + 48}" y="-60" width="48" height="560"/>`).join('');

/* The band. Every sound is made on the spot with oscillators and noise; there is no recording. */
let ctx, out, hiss, timer = 0, beatNo = 0, next = 0;
const on = { bass: true, drums: true, keys: true, horn: true }, beat = 60 / 132, hz = (n) => 440 * 2 ** ((n - 69) / 12);
const walk = [38, 41, 45, 47, 43, 47, 50, 49, 48, 52, 55, 52, 48, 47, 45, 40];
const chords = [[53, 57, 60, 64], [53, 57, 59, 64], [52, 55, 59, 62], [52, 55, 59, 62]];
const line = [[0, 69, .6], [1.66, 72, .3], [2, 74, 1.4], [4.66, 71, .3], [5, 67, .9], [7.66, 69, .3], [8, 67, 1.6], [10.66, 64, .3], [11, 62, .6], [12, 64, 2.6]];
const env = (g, t, peak, a, d) => { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
const voice = (type, f, t, peak, a, d, cut, q = 1) => {
  const o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createBiquadFilter(); o.type = type; o.frequency.value = f; l.type = 'lowpass'; l.Q.value = q;
  l.frequency.setValueAtTime(cut, t); l.frequency.exponentialRampToValueAtTime(Math.max(120, cut * .35), t + a + d); o.connect(l).connect(g).connect(out); env(g, t, peak, a, d); o.start(t); o.stop(t + a + d + .05); return o;
};
const noise = (t, peak, d, f, type = 'highpass') => { const s = ctx.createBufferSource(), g = ctx.createGain(), l = ctx.createBiquadFilter(); s.buffer = hiss; l.type = type; l.frequency.value = f; s.connect(l).connect(g).connect(out); env(g, t, peak, .002, d); s.start(t, Math.random()); s.stop(t + d + .05); };

/* the paper moves on the same clock as the sound */
const pose = { bass: ['translateX(9px)', 'none', 380], drums: ['scale(1.16)', 'none', 380], keys: ['translateY(46px)', 'none', 420], horn: ['scale(1.3)', 'scale(.55)', 800] };
const bump = (p, t, sel) => { if (calm.matches) return; setTimeout(() => $$(`.${p} ${sel}`).forEach((e) => e.animate([{ transform: pose[p][0] }, { transform: pose[p][1] }], { duration: pose[p][2], easing: 'cubic-bezier(.2,.8,.2,1)' })), Math.max(0, (t - ctx.currentTime) * 1000)); };

const play = (s, t) => {
  const b = s % 16, late = beat * .66;
  if (on.bass) { const f = hz(walk[b]); voice('triangle', f, t, .5, .008, beat * .9, 700, 4); voice('sine', f, t, .35, .01, beat, 400); bump('bass', t, '.string'); }
  if (on.drums) { noise(t, .09, .22, 7000); if (b % 2) { noise(t, .05, .05, 9000); noise(t + late, .06, .14, 7500); } if (b % 4 === 3 && s % 3) noise(t + late, .12, .09, 1600, 'bandpass'); bump('drums', t, '.hit'); }
  if (on.keys && [0, 1, 3].includes(b % 4) && (s * 7) % 5 < 4) { const at = b % 4 === 1 ? t + late : t; for (const n of chords[b >> 2]) { voice('triangle', hz(n), at, .075, .005, .5, 2600); voice('sine', hz(n + 12), at, .02, .004, .35, 4000); } for (const k of [0, 2, 4]) bump('keys', at, `.k${(s * 3 + k) % 7}`); }
  if (on.horn) for (const [w, n, len] of line) if (Math.floor(w) === b) { const at = t + (w % 1) * beat, o = voice('sawtooth', hz(n), at, .1, .05, len * beat, 1900, 3), v = ctx.createOscillator(), g = ctx.createGain(); v.frequency.value = 5.4; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(5, at + .5); v.connect(g).connect(o.frequency); v.start(at); v.stop(at + len * beat + .1); bump('horn', at, '.ray'); }
};
const state = () => { const p = $('#play'); p.textContent = timer ? 'Stop the band' : 'Start the band'; p.setAttribute('aria-pressed', String(!!timer)); $$('.part').forEach((b) => b.setAttribute('aria-pressed', String(on[b.dataset.p]))); };
const stop = () => { clearInterval(timer); timer = 0; ctx?.suspend(); state(); };
const start = async () => {
  if (timer) return; timer = -1;
  if (!ctx) {
    ctx = new AudioContext(); const c = ctx.createDynamicsCompressor(), d = ctx.createDelay(), f = ctx.createGain(), w = ctx.createGain(); out = ctx.createGain(); out.gain.value = .8; out.connect(c).connect(ctx.destination);
    d.delayTime.value = .09; f.gain.value = .32; w.gain.value = .22; out.connect(d); d.connect(f).connect(d); d.connect(w).connect(c); // a small stone room
    hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const h = hiss.getChannelData(0); for (let i = 0; i < h.length; i++) h[i] = Math.random() * 2 - 1;
  }
  await ctx.resume(); if (!Object.values(on).some(Boolean)) on.bass = true; next = ctx.currentTime + .06;
  timer = setInterval(() => { while (next < ctx.currentTime + .14) { play(beatNo++, next); next += beat; } }, 40); state();
};
$('#play').onclick = () => timer ? stop() : start();
$('#band').onclick = (e) => { const b = e.target.closest('.part'); if (!b) return; const p = b.dataset.p; if (!timer) { on[p] = true; state(); return start(); } on[p] = !on[p]; state(); if (!Object.values(on).some(Boolean)) stop(); };
document.addEventListener('visibilitychange', () => { if (document.hidden && timer) stop(); }); state();

/* the room */
const tables = [[220, 250, 1], [400, 270, 1], [600, 270, 1], [780, 250, 1], [175, 390, 2], [345, 410, 2], [515, 420, 2], [685, 410, 2], [855, 390, 2], [210, 530, 3], [400, 540, 3], [600, 540, 3], [790, 530, 3]];
const gone = { 'Thu 12': [2, 7], 'Fri 13': [1, 2, 5, 8], 'Sat 14': [0, 1, 2, 3, 6, 9], 'Sun 15': [4] }, price = { 1: 74, 2: 58, 3: 44 }, word = { 1: 'You can read the sheet music from here.', 2: 'Best sound in the room, says the bar.', 3: 'Near the coats. Nobody sees you leave.' };
let night = 'Fri 13', table = 6; const free = (i) => !gone[night].includes(i);
const draw = () => {
  if (!free(table)) table = tables.findIndex((_, i) => free(i));
  $('#plan').innerHTML = '<path d="M0 0H1000V690H0Z" fill="#f1e7d3"/><path d="M300 0A200 160 0 0 0 700 0Z" fill="#10131a"/><text x="500" y="80" text-anchor="middle" fill="#f1e7d3" style="font-size:52px">Stage</text><path d="M0 660H1000V690H0Z" fill="#f2571d"/><text class="bar" x="500" y="646" text-anchor="middle">Bar at the back</text>' + [[1, 262], [2, 404], [3, 538]].map(([r, y]) => `<text class="rowp" x="24" y="${y}">€${price[r]}</text>`).join('') + tables.map(([x, y, r], i) => `<g class="table" role="radio" tabindex="${i === table ? 0 : -1}" data-i="${i}" aria-checked="${i === table}" ${free(i) ? '' : 'aria-disabled="true"'} aria-label="Table ${i + 1}, row ${r}${free(i) ? `, €${price[r]}` : ', taken'}"><rect class="ch" x="${x - 66}" y="${y - 16}" width="16" height="32"/><rect class="ch" x="${x + 50}" y="${y - 16}" width="16" height="32"/><circle class="t" cx="${x}" cy="${y}" r="40"/><text x="${x}" y="${y + 12}" text-anchor="middle">${i + 1}</text></g>`).join('');
  const b = $(`[data-n="${night}"]`), r = tables[table][2]; $('#night').textContent = night; $('#who').textContent = b.dataset.who; $('#seat').textContent = `Table ${table + 1}. ${word[r]}`; $('#cost').textContent = `€${price[r]}`; $('#held').textContent = ''; $$('.bill').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
};
const take = (g) => { if (!g || g.getAttribute('aria-disabled')) return; table = +g.dataset.i; draw(); $(`.table[data-i="${table}"]`).focus({ preventScroll: true }); };
$('#plan').onclick = (e) => take(e.target.closest('.table'));
$('#plan').onkeydown = (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); let i = table; do i = (i + d + tables.length) % tables.length; while (!free(i)); take($(`.table[data-i="${i}"]`)); };
$('#wall').onclick = (e) => { const b = e.target.closest('.bill'); if (!b) return; night = b.dataset.n; draw(); $('#room').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); };
$('#book').onclick = () => { $('#held').textContent = 'Held. This is a sample, so nobody is expecting you.'; }; draw();
const floor = $('.floor'); floor.scrollLeft = (floor.scrollWidth - floor.clientWidth) / 2;
