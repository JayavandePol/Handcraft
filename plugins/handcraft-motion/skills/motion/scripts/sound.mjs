#!/usr/bin/env node
/*
 * sound.mjs: finds the beat in somebody's own music, and makes simple sounds without any recording.
 *
 *   node sound.mjs beats song.mp3 [--from 32]      writes song.beats.json: tempo, every beat, the strong ones, the loud parts
 *   node sound.mjs try out.wav                     every sound one after the other, to hear them
 *
 * film.mjs uses make() for the cues of a film: hit, tick, pop, whoosh, rise, chime, type, and a bed under it.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const R = 48000, TAU = Math.PI * 2;

/* ---------- sounds from nothing ---------- */
const chance = (seed) => { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2147483648 - 1; }; };
/* a filter that can move: state variable, low / band / high */
const filter = () => { let l = 0, b = 0; return (x, hz, q = 0.7) => { const f = 2 * Math.sin((Math.PI * Math.min(hz, R / 6.5)) / R); l += f * b; const h = x - l - b / q; b += f * h; return { l, b, h }; }; };
const note = (n) => 440 * 2 ** ((n - 69) / 12);
const SOUNDS = {
  /* a felt mallet on a wooden box: a falling low tone and a short knock */
  hit: (o) => { const n = chance(7), F = filter(), len = 0.55; let p = 0; return { len, at: 0, f: (t) => { p += (TAU * (52 + 95 * Math.exp(-t * 38))) / R; return Math.sin(p) * Math.exp(-t * 8.5) * 0.95 + F(n(), 1800, 0.8).b * Math.exp(-t * 95) * 0.7; } }; },
  tick: () => { const n = chance(3), F = filter(); return { len: 0.06, at: 0, f: (t) => (F(n(), 5200, 3).b * 0.8 + Math.sin(TAU * 2300 * t) * 0.25) * Math.exp(-t * 130) }; },
  type: () => { const n = chance(11), F = filter(); return { len: 0.07, at: 0, f: (t) => F(n(), 2600, 2).b * (Math.exp(-t * 160) + 0.35 * Math.exp(-Math.max(0, t - 0.022) * 200) * (t > 0.022)) * 0.9 }; },
  pop: (o) => { let p = 0; const base = note(o.note ?? 72); return { len: 0.16, at: 0, f: (t) => { p += (TAU * base * (0.55 + 0.6 * (1 - Math.exp(-t * 60)))) / R; return Math.sin(p) * Math.min(1, t * 900) * Math.exp(-t * 34) * 0.7; } }; },
  /* air past the ear; the moment itself is where it is loudest */
  whoosh: (o) => { const n = chance(23), F = filter(), len = o.dur ?? 0.6, top = 0.55; return { len, at: len * top, f: (t) => { const x = t / len, e = x < top ? (x / top) ** 2.4 : ((1 - x) / (1 - top)) ** 1.7; return F(n(), 320 + 2600 * e, 1.3).b * e * 0.75; } }; },
  rise: (o) => { const n = chance(31), F = filter(), len = o.dur ?? 1.4; let p = 0; return { len, at: len, f: (t) => { const x = t / len, e = x ** 2.2 * Math.min(1, (len - t) * 60); p += (TAU * 180 * 2 ** (x * 1.6)) / R; return (F(n(), 500 + 4200 * x * x, 1.6).b * 0.6 + Math.sin(p) * 0.12) * e; } }; },
  /* a small bar of metal: partials that are not whole numbers, high ones die first */
  chime: (o) => { const f0 = note(o.note ?? 79), P = [[1, 1, 2.2], [2.756, 0.45, 4], [5.404, 0.2, 8], [8.93, 0.08, 14]]; return { len: 2.2, at: 0, f: (t) => P.reduce((s, [m, a, d]) => s + Math.sin(TAU * f0 * m * t) * a * Math.exp(-t * d), 0) * 0.32 * Math.min(1, t * 600) }; },
};
/* a bed: bass and a plucked figure in one key, quiet enough to talk over */
const KEYS = { warm: [[45, [57, 60, 64, 69]], [41, [57, 60, 65, 69]], [48, [55, 60, 64, 67]], [43, [55, 59, 62, 67]]], light: [[48, [60, 64, 67, 71]], [45, [60, 64, 69, 72]], [41, [60, 65, 69, 72]], [43, [59, 62, 67, 74]]], dark: [[38, [50, 53, 57, 62]], [34, [50, 53, 58, 62]], [41, [48, 53, 57, 60]], [36, [48, 52, 55, 60]]] };
export function make(cues, length, info = {}) {
  const n = Math.ceil(length * R), L = new Float32Array(n), S = new Float32Array(n), put = (at, snd, gain = 1, pan = 0) => { const s0 = Math.round((at - snd.at) * R), len = Math.round(snd.len * R), a = Math.cos(((pan + 1) * Math.PI) / 4) * 1.414, b = Math.sin(((pan + 1) * Math.PI) / 4) * 1.414; for (let i = 0; i < len; i++) { const k = s0 + i, v = snd.f(i / R) * gain * Math.min(1, (len - i) / 200); if (k >= 0 && k < n) { L[k] += v * a; S[k] += v * b; } } };
  if (info.bed) { const bed = typeof info.bed === 'string' ? { mood: info.bed } : info.bed, K = KEYS[bed.mood] || KEYS.warm, step = 60 / (info.bpm || 100), g = bed.gain ?? 0.3; for (let b = 0; b * step < length; b++) { const [bass, up] = K[Math.floor(b / 4) % K.length], t = b * step; if (b % 2 === 0) { const f0 = note(bass - (bass > 43 ? 12 : 0)); put(t, { len: step * 1.9, at: 0, f: (x) => (Math.sin(TAU * f0 * x) + 0.3 * Math.sin(TAU * 2 * f0 * x)) * Math.min(1, x * 80) * Math.exp(-x * 2.2) }, g * 0.9); } for (const h of [0, 0.5]) { const f0 = note(up[(b * 2 + (h ? 1 : 0)) * 3 % up.length]); put(t + h * step, { len: 0.9, at: 0, f: (x) => (Math.sin(TAU * f0 * x) * Math.exp(-x * 5) + 0.35 * Math.sin(TAU * 2.01 * f0 * x) * Math.exp(-x * 9) + 0.12 * Math.sin(TAU * 4.02 * f0 * x) * Math.exp(-x * 18)) * Math.min(1, x * 400) }, g * (h ? 0.32 : 0.45), h ? 0.35 : -0.35); } } }
  for (const c of cues) { const s = SOUNDS[c.name]; if (!s) throw new Error(`There is no sound "${c.name}". There are: ${Object.keys(SOUNDS).join(', ')}.`); put(c.at, s(c), c.gain ?? 0.8, c.pan ?? 0); }
  /* a small room, so that nothing sounds glued on */
  const room = [[0.0297, 0.16], [0.0371, 0.14], [0.0411, 0.12], [0.0533, 0.1]]; for (const [d, g] of room) { const k = Math.round(d * R); for (let i = k; i < n; i++) { L[i] += S[i - k] * g * 0.5; S[i] += L[i - k] * g * 0.5; } }
  let max = 0; for (let i = 0; i < n; i++) max = Math.max(max, Math.abs(L[i]), Math.abs(S[i])); const g = max > 0 ? 0.7 / max : 1; for (let i = 0; i < n; i++) { L[i] = Math.tanh(L[i] * g * 1.15) * 0.92; S[i] = Math.tanh(S[i] * g * 1.15) * 0.92; }
  return [L, S];
}
export function toWav([L, S]) { const n = L.length, b = Buffer.alloc(44 + n * 4); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(R, 24); b.writeUInt32LE(R * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 4, 40); for (let i = 0; i < n; i++) { b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i])) * 32767), 44 + i * 4); b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, S[i])) * 32767), 46 + i * 4); } return b; }

/* ---------- the beat in a song ---------- */
export function beats(x, rate, from = 0) {
  const hop = 256, size = 1024, N = Math.floor((x.length - size) / hop), win = Float32Array.from({ length: size }, (_, i) => 0.5 - 0.5 * Math.cos((TAU * i) / size)), bands = [2, 5, 9, 16, 28, 50, 90, 160, 300, 512], prev = new Float32Array(9), on = new Float32Array(N), low = new Float32Array(N), loud = new Float32Array(N), re = new Float32Array(size), im = new Float32Array(size);
  const fft = () => { for (let i = 1, j = 0; i < size; i++) { let b = size >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; } } for (let len = 2; len <= size; len <<= 1) { const a = -TAU / len, cr = Math.cos(a), ci = Math.sin(a); for (let i = 0; i < size; i += len) { let wr = 1, wi = 0; for (let k = 0; k < len / 2; k++) { const p = i + k, q = p + len / 2, xr = re[q] * wr - im[q] * wi, xi = re[q] * wi + im[q] * wr; re[q] = re[p] - xr; im[q] = im[p] - xi; re[p] += xr; im[p] += xi; [wr, wi] = [wr * cr - wi * ci, wr * ci + wi * cr]; } } } };
  for (let i = 0; i < N; i++) { let e = 0; for (let k = 0; k < size; k++) { const v = x[i * hop + k]; re[k] = v * win[k]; im[k] = 0; e += v * v; } loud[i] = Math.sqrt(e / size); fft(); for (let b = 0; b < 9; b++) { let s = 0; for (let k = bands[b]; k < bands[b + 1]; k++) s += Math.hypot(re[k], im[k]); const v = Math.log1p(s / (bands[b + 1] - bands[b]) * 4), d = i ? Math.max(0, v - prev[b]) : 0; on[i] += d * (b < 3 ? 1.4 : 1); if (b < 2) low[i] += d; prev[b] = v; } }
  const f = rate / hop, w = Math.round(f * 0.4), flat = new Float32Array(N); for (let i = 0; i < N; i++) { let s = 0, c = 0; for (let k = Math.max(0, i - w); k < Math.min(N, i + w); k++) { s += on[k]; c++; } flat[i] = Math.max(0, on[i] - s / c); }
  /* tempo: which distance lines most onsets up with each other, with a preference for the speed people tap */
  let best = 0, bpm = 120; for (let t = 60; t <= 190; t += 0.25) { const lag = (60 / t) * f; let s = 0; for (const [m, g] of [[1, 1], [2, 0.6], [4, 0.4]]) { const l = lag * m, i0 = Math.floor(l), fr = l - i0; let c = 0; for (let i = i0 + 1; i < N; i++) c += flat[i] * (flat[i - i0] * (1 - fr) + flat[i - i0 - 1] * fr); s += (g * c) / (N - i0); } s *= Math.exp(-0.5 * (Math.log2(t / 118) / 0.75) ** 2); if (s > best) { best = s; bpm = t; } }
  const comb = (b, ph, env) => { const lag = (60 / b) * f; let s = 0, n = 0; for (let p = ph; p < N - 1; p += lag) { const i = Math.round(p); s += Math.max(env[i], env[i - 1] || 0, env[i + 1] || 0); n++; } return s / Math.max(1, n); };
  let top = [0, bpm, 0]; for (let b = bpm - 0.6; b <= bpm + 0.6; b += 0.02) { const lag = (60 / b) * f; for (let ph = 0; ph < lag; ph += 1) { const s = comb(b, ph, flat); if (s > top[0]) top = [s, b, ph]; } } bpm = top[1]; const lag = (60 / bpm) * f;
  /* follow the player: each beat moves a little to the nearest onset */
  const list = []; for (let p = top[2]; p < N; p += lag) { let i = Math.round(p), v = -1; for (let k = Math.max(0, Math.round(p - lag * 0.07)); k <= Math.min(N - 1, Math.round(p + lag * 0.07)); k++) if (flat[k] > v) { v = flat[k]; i = k; } if (v > 0.15 * top[0]) p += (i - p) * 0.25; list.push(p / f + (size * 0.83) / rate); }
  let bar = 0, bs = -1; for (let o = 0; o < 4; o++) { let s = 0; for (let k = o; k < list.length; k += 4) { const i = Math.round((list[k] - (size * 0.83) / rate) * f); s += Math.max(low[i] || 0, low[i - 1] || 0, low[i + 1] || 0); } if (s > bs) { bs = s; bar = o; } }
  const mean = loud.reduce((a, c) => a + c, 0) / N, sure = top[0] / (flat.reduce((a, c) => a + c, 0) / N + 1e-9), parts = []; const sec = Math.round(f); for (let i = 0; i + sec < N; i += sec) { let s = 0; for (let k = i; k < i + sec; k++) s += loud[k]; const on2 = s / sec > mean * 1.12; if (on2 && parts.length && parts.at(-1)[1] >= i / f - 0.1) parts.at(-1)[1] = Math.round((i + sec) / f); else if (on2) parts.push([Math.round(i / f), Math.round((i + sec) / f)]); }
  const cut = list.filter((t) => t >= from).map((t) => +(t - from).toFixed(3)); return { bpm: +bpm.toFixed(2), sure: +sure.toFixed(1), from, beats: cut, strong: list.filter((_, i) => i % 4 === bar).filter((t) => t >= from).map((t) => +(t - from).toFixed(3)), loud: parts };
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const [cmd, a] = process.argv.slice(2);
  if (cmd === 'try') { const names = Object.keys(SOUNDS); writeFileSync(a || 'try.wav', toWav(make(names.map((name, i) => ({ name, at: 1 + i * 1.6 })), names.length * 1.6 + 2))); console.log(`wrote ${a || 'try.wav'}: ${names.join(', ')}`); }
  else if (cmd === 'beats' && a) { const f = resolve(a), i = process.argv.indexOf('--from'), from = i < 0 ? 0 : +process.argv[i + 1]; if (!existsSync(f)) { console.error(`Not found: ${f}`); process.exit(2); } let raw; try { raw = execFileSync(process.env.FFMPEG_PATH || 'ffmpeg', ['-hide_banner', '-loglevel', 'error', '-i', f, '-t', '600', '-ac', '1', '-ar', '22050', '-f', 'f32le', '-'], { maxBuffer: 1e9 }); } catch (e) { console.error(`ffmpeg could not read it: ${String(e.stderr || e.message).slice(0, 200)}`); process.exit(2); }
    const x = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), r = beats(x, 22050, from), out = f.replace(/\.\w+$/, '.beats.json'); writeFileSync(out, JSON.stringify(r)); console.log(`${r.bpm} beats a minute, ${r.beats.length} beats, first at ${r.beats[0]}s, first strong one at ${r.strong[0]}s.${r.sure < 2 ? ' Not sure: the music has no clear beat. Listen, and cut on what you hear.' : ''}\nLoud parts: ${r.loud.filter(([p, q]) => q - p > 2).map(([p, q]) => `${p} to ${q}s`).join(', ') || 'no difference'}.\nwrote ${out}`); }
  else { console.error('Usage: node sound.mjs beats song.mp3 [--from seconds]\n       node sound.mjs try out.wav'); process.exit(2); }
}
