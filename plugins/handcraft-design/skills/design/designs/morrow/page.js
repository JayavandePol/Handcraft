/* Morrow. The room is six renders, one per light source. A shader adds them up as light, so any lamp can be on, off or halfway. */
import { $, $$, calm, clamp, hold, menu, only, ramp, seen } from '../../kit/scene.js';

const PEAK = { day: 2.2, gold: 2.2, dusk: 0.5, cap: 5, moon: 5, brim: 5 };    // the brightest value in each file, from scene.py
const NAMES = Object.keys(PEAK), LAMPS = ['moon', 'cap', 'brim'];
const SPOT = { w: { moon: [0.195, 0.407, 0.09], cap: [0.437, 0.595, 0.07], brim: [0.751, 0.335, 0.11] }, t: { moon: [0.148, 0.571, 0.18], cap: [0.38, 0.662, 0.14], brim: [0.715, 0.507, 0.3] } };
const CUT = { w: 0.35, t: 1 };      // where a window that is too wide cuts the picture: 1 is all from the top
const SIZE = { w: [2000, 1125], t: [900, 1800] };

const box = $('.evening'), view = $('.evening .hold__view'), canvas = $('.room'), top = $('.top');
const hour = $('#hour'), clock = $('.clock__time'), dims = Object.fromEntries(LAMPS.map((n) => [n, $(`[data-dim=${n}]`)]));
const lines = $$('.line');
const state = { h: 16, lamp: { moon: 0, cap: 0, brim: 0 }, show: { moon: 0, cap: 0, brim: 0 }, own: {} };
let kind = '', draw = () => {}, raf = 0;

/* ---- what the sky does at a given hour ---- */
const sky = (h) => ({ day: 1 - ramp(h, 16.8, 18.6), gold: ramp(h, 16.9, 18.4) * (1 - ramp(h, 19.1, 20.6)) * 0.72, dusk: ramp(h, 19, 20.6) * (1 - 0.72 * ramp(h, 21.4, 23.4)) });
/* ---- when each lamp goes on by itself ---- */
const own = (h) => ({ moon: ramp(h, 19, 19.35) * 0.62, cap: ramp(h, 20.6, 20.9) * 0.85, brim: ramp(h, 22, 22.3) * 0.75 });

function paint() {
  raf = 0; let busy = false;
  for (const n of LAMPS) { const d = state.lamp[n] - state.show[n]; if (Math.abs(d) > 0.004 && !calm.matches) { state.show[n] += d * 0.2; busy = true; } else state.show[n] = state.lamp[n]; }
  draw({ ...sky(state.h), ...state.show });
  if (busy) raf = requestAnimationFrame(paint);
}
const refresh = () => { raf ||= requestAnimationFrame(paint); };

function set(name, v, mine) {
  if (mine) state.own[name] = true;
  state.lamp[name] = v; dims[name].value = Math.round(v * 100);
  const b = $(`[data-tap=${name}]`); b?.setAttribute('aria-pressed', v > 0.04);
  refresh();
}
function time(h) {
  state.h = h; const m = Math.round(h * 60 / 5) * 5, t = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
  clock.textContent = t; hour.setAttribute('aria-valuetext', t);
  view.classList.toggle('is-late', h > 17.3); light();
  const o = own(h); for (const n of LAMPS) if (!state.own[n]) set(n, o[n]);
  refresh();
}

/* ---- scroll is time ---- */
const at = (p) => 16 + 7.5 * clamp((p - 0.03) / 0.84);
const scene = hold(box, (p) => {
  if (!scene || !scene.held()) return;
  if (p < 0.8) state.own = {};
  hour.value = at(p); time(at(p));
  only(lines, p < 0.2 ? 0 : p < 0.45 ? 1 : p < 0.62 ? 2 : p < 0.84 ? 3 : 4);
  view.classList.toggle('is-yours', p >= 0.84);
});
hour.addEventListener('input', () => {
  const h = +hour.value;
  if (scene.held() && !view.classList.contains('is-yours')) scene.to(0.03 + 0.84 * (h - 16) / 7.5, true); else time(h);
});
for (const n of LAMPS) dims[n].addEventListener('input', () => set(n, dims[n].value / 100, true));

/* ---- the lamps in the picture are buttons ---- */
$('.taps').append(...LAMPS.map((n) => {
  const b = Object.assign(document.createElement('button'), { type: 'button', className: 'tap' }); b.dataset.tap = n; b.setAttribute('aria-pressed', 'false');
  b.append(Object.assign(document.createElement('span'), { textContent: n[0].toUpperCase() + n.slice(1) }));
  b.addEventListener('click', () => set(n, state.lamp[n] > 0.04 ? 0 : 0.95, true)); return b;
}));
function place() {
  const w = view.clientWidth, h = view.clientHeight, k = w / h > 1 ? 'w' : 't', [iw, ih] = SIZE[k], s = Math.max(w / iw, h / ih), dw = iw * s, dh = ih * s;
  for (const n of LAMPS) { const [x, y, d] = SPOT[k][n], b = $(`[data-tap=${n}]`); b.style.left = `${(w - dw) / 2 + x * dw}px`; b.style.top = `${(h - dh) * CUT[k] + y * dh}px`; b.style.setProperty('--s', `${Math.max(48, d * dw)}px`); }
  if (k !== kind) { kind = k; load(k); }
  const r = Math.min(devicePixelRatio || 1, 2); canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); refresh();
}

/* ---- the light table ---- */
const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
const program = gl && (() => {
  const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const p = gl.createProgram();
  gl.attachShader(p, make(gl.VERTEX_SHADER, 'attribute vec2 a; uniform vec3 s; varying vec2 v; varying float y; void main(){ y = .5 - a.y * .5; v = vec2(.5 + a.x * .5 * s.x, s.z * (1. - s.y) + y * s.y); gl_Position = vec4(a, 0., 1.); }'));
  gl.attachShader(p, make(gl.FRAGMENT_SHADER, `precision highp float; varying vec2 v; varying float y; uniform float late; ${NAMES.map((n) => `uniform sampler2D t_${n}; uniform float k_${n};`).join('')}
    vec3 film(vec3 c) { // AgX, after Troy Sobotka and Benjamin Wrensch: bright light goes pale instead of yellow
      c = mat3(.842479, .0423282, .0423757, .0784336, .8784686, .0784336, .0792237, .0791661, .879143) * c;
      c = clamp((log2(max(c, 1e-10)) + 12.47393) / 16.5, 0., 1.); vec3 a = c * c, b = a * a;
      c = 15.5 * b * a - 40.14 * b * c + 31.96 * b - 6.868 * a * c + .4298 * a + .1191 * c - .00232;
      float l = dot(c, vec3(.2126, .7152, .0722)); c = pow(max(c, 0.), vec3(1.32)); c = l + 1.28 * (c - l);
      return mat3(1.196879, -.0528969, -.0529716, -.0980209, 1.151903, -.0980434, -.0990297, -.0989612, 1.151074) * c; }
    void main() { vec3 c = vec3(0.), x; ${NAMES.map((n) => `x = texture2D(t_${n}, v).rgb; c += x * x * x * k_${n};`).join(' ')} 
      c *= 1. - late * (.66 * smoothstep(.8, 1., y) + .66 * (1. - smoothstep(.02, .22, y))); // the edges of the lens, so the menu and the sliders stay readable
      c *= 1. + (1. - late) * .5 * (1. - smoothstep(0., .3, y)); // by day the ceiling throws light back, which lifts the wall behind the menu
      float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5; // hides the steps in dark walls
      gl_FragColor = vec4(clamp(film(c * 1.5) + grain / 160., 0., 1.), 1.); }`));
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); gl.useProgram(p); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  return p;
})();
async function load(k) {
  if (!gl) return;
  const pics = await Promise.all(NAMES.map(async (n) => { const i = new Image(); i.src = `img/${n}-${k}.webp`; await i.decode(); return i; })).catch(() => null);
  if (!pics || k !== kind) return;
  pics.forEach((im, i) => {
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.uniform1i(gl.getUniformLocation(program, `t_${NAMES[i]}`), i);
  });
  const where = Object.fromEntries(NAMES.map((n) => [n, gl.getUniformLocation(program, `k_${n}`)])), s = gl.getUniformLocation(program, 's'), late = gl.getUniformLocation(program, 'late'), [iw, ih] = SIZE[k];
  draw = (v) => {
    const w = canvas.width, h = canvas.height, f = Math.max(w / iw, h / ih);
    gl.viewport(0, 0, w, h); gl.uniform3f(s, w / f / iw, h / f / ih, CUT[k]); gl.uniform1f(late, ramp(state.h, 16.9, 17.6));
    for (const n of NAMES) gl.uniform1f(where[n], PEAK[n] * v[n]);
    gl.drawArrays(gl.TRIANGLES, 0, 3); canvas.classList.add('is-live');
  };
  refresh();
}
canvas.addEventListener('webglcontextlost', () => canvas.classList.remove('is-live'));

/* ---- the name and the menu follow the light behind them ---- */
function light() {
  const y = scrollY + 36, room = box.offsetTop + box.offsetHeight, foot = $('.morning').offsetTop;
  top.classList.toggle('on-day', y < room ? state.h <= 17.3 : y > foot);
  top.classList.toggle('is-solid', scrollY + innerHeight > room + 30 && y < foot);
}
addEventListener('scroll', light, { passive: true });

/* ---- lamps from close by ---- */
for (const b of $$('.lamp__switch')) b.addEventListener('click', () => {
  const lamp = b.closest('.lamp'), on = lamp.classList.toggle('is-off') === false;
  b.setAttribute('aria-pressed', on); $('[data-say]', b).textContent = on ? 'Switch off' : 'Switch on';
});

/* ---- sunset in Rotterdam, so the opening hour is always right ---- */
function sunset(date, lat = 51.905, lon = 4.46) {
  const rad = Math.PI / 180, d = Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - Date.UTC(2000, 0, 1)) / 864e5) + 1;
  const n = d - lon / 360, M = (357.5291 + 0.98560028 * n) % 360, C = 1.9148 * Math.sin(M * rad) + 0.02 * Math.sin(2 * M * rad), L = (M + C + 282.9372) % 360;
  const noon = 2451545 + n + 0.0053 * Math.sin(M * rad) - 0.0069 * Math.sin(2 * L * rad), sin = Math.sin(L * rad) * Math.sin(23.44 * rad);
  const w = Math.acos((Math.sin(-0.833 * rad) - Math.sin(lat * rad) * sin) / (Math.cos(lat * rad) * Math.cos(Math.asin(sin)))) / rad;
  return new Date((noon + w / 360 - 2440587.5) * 864e5);
}
const clockIn = (d) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Amsterdam', hour: '2-digit', minute: '2-digit' }).format(d);
const hours = (d) => { const [h, m] = clockIn(d).split(':'); return +h + m / 60; };
{
  const now = new Date();
  const next = new Date(now), shut = (d) => d.getDay() < 3 || hours(sunset(d)) >= 21.5; let days = 0; while (shut(next)) { next.setDate(next.getDate() + 1); days++; }
  const when = days ? `On ${next.toLocaleDateString('en-GB', { weekday: 'long', ...(days > 6 ? { day: 'numeric', month: 'long' } : {}) })}` : 'Tonight';
  $('[data-tonight]').textContent = `You cannot judge a lamp at noon. ${when} the sun sets at ${clockIn(sunset(next))}, and that is when we open. We close at 22:00, from Wednesday to Saturday.`;
  const small = matchMedia('(max-width: 759px)').matches, wide = small ? 480 : 1200;
  const svg = $('.year svg'), X = (i) => (i / 364) * wide, Y = (h) => 20 + (h - 16) * (350 / 6.2), year = now.getFullYear(), today = Math.min(364, Math.floor((now - new Date(year, 0, 1)) / 864e5));
  const pts = Array.from({ length: 365 }, (_, i) => `${X(i).toFixed(1)},${Y(Math.min(22, hours(sunset(new Date(year, 0, 1 + i))))).toFixed(1)}`);
  const months = small ? [0, 3, 6, 9] : [...Array(12).keys()], fs = small ? 19 : 15;
  const right = X(today) > wide * 0.7;
  svg.setAttribute('viewBox', `0 0 ${wide} 420`);
  svg.innerHTML = `<path class="open" d="M${pts.join('L')}L${wide},${Y(22)}L0,${Y(22)}Z"/>`
    + months.map((m) => { const x = X(Math.floor((new Date(year, m, 1) - new Date(year, 0, 1)) / 864e5)); return `<text x="${x}" y="${Y(22) + fs * 1.6}" style="font-size:${fs}px">${new Date(year, m, 1).toLocaleString('en', { month: 'short' })}</text>`; }).join('')
    + `<line class="now" x1="${X(today)}" x2="${X(today)}" y1="0" y2="${Y(22)}"/><text class="now-t" x="${X(today) + (right ? -12 : 12)}" y="${fs}" text-anchor="${right ? 'end' : 'start'}" style="font-size:${fs}px">Today, ${clockIn(sunset(now))}</text>`;
}

menu(); seen();
new ResizeObserver(place).observe(view); place();
time(16);
if (!scene.held()) { hour.value = 21.5; time(21.5); lines.forEach((l) => { l.inert = false; l.classList.add('is-on'); }); only(lines, 0); view.classList.add('is-yours'); }
