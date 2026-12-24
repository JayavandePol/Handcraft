/* compare.mjs: before and after. Faster counts only when the runs do not overlap; the look, the words, the links and the buttons have to be the same. */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/* runs in the page: where do two pictures differ, in blocks of 16 pixels */
const differ = async (a, z) => {
  const load = async (s) => createImageBitmap(await (await fetch(s)).blob()), [p, q] = [await load(a), await load(z)], W = Math.max(p.width, q.width), H = Math.max(p.height, q.height), px = (i) => { const c = new OffscreenCanvas(W, H), g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.drawImage(i, 0, 0); return g.getImageData(0, 0, W, H).data; }, A = px(p), Z = px(q), S = 16, cols = Math.ceil(W / S), rows = Math.ceil(H / S), hit = new Uint8Array(cols * rows); let n = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { let sum = 0, k = 0, strong = 0; for (let y = r * S; y < Math.min(H, (r + 1) * S); y++) for (let x = c * S; x < Math.min(W, (c + 1) * S); x++) { const i = (y * W + x) * 4, d = Math.abs(A[i] - Z[i]) + Math.abs(A[i + 1] - Z[i + 1]) + Math.abs(A[i + 2] - Z[i + 2]); sum += d; k++; if (d > 120) strong++; } if (sum / k > 24 || strong / k > 0.12) { hit[r * cols + c] = 1; n++; } }
  const bands = []; for (let r = 0; r < rows; r++) { let any = false; for (let c = 0; c < cols; c++) any ||= !!hit[r * cols + c]; if (any) { const l = bands.at(-1); if (l && r - l[1] <= 3) l[1] = r; else bands.push([r, r]); } }
  const c = new OffscreenCanvas(W * 2 + 20, H), g = c.getContext('2d'); g.fillStyle = '#888'; g.fillRect(0, 0, c.width, H); g.drawImage(p, 0, 0); g.drawImage(q, W + 20, 0); g.fillStyle = 'rgba(220,30,30,.35)'; hit.forEach((h, i) => { if (h) g.fillRect(W + 20 + (i % cols) * S, Math.floor(i / cols) * S, S, S); });
  const b = new Uint8Array(await (await c.convertToBlob({ type: 'image/jpeg', quality: 0.8 })).arrayBuffer()); let s = ''; for (let k = 0; k < b.length; k += 32768) s += String.fromCharCode(...b.subarray(k, k + 32768));
  return { share: n / hit.length, from: [p.width, p.height], to: [q.width, q.height], bands: bands.map(([u, v]) => [u * S, (v + 1) * S]).slice(0, 8), picture: btoa(s) };
};
/* runs in the page: two rows of telephones, one frame per step */
const strip = async (rows, step) => {
  const W = 150, H = 325, G = 10, L = 26, n = rows[0].frames.length, c = document.createElement('canvas'), k = 2; c.width = (n * (W + G) + G) * k; c.height = (rows.length * (H + L + G) + G + L) * k; const g = c.getContext('2d'); g.scale(k, k); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#17191c'; g.font = '600 14px system-ui, Arial, sans-serif';
  for (const [r, row] of rows.entries()) { const top = r * (H + L + G) + L; g.fillStyle = '#17191c'; g.fillText(row.name, G, top - 8); for (const [i, f] of row.frames.entries()) { const x = G + i * (W + G); g.fillStyle = '#f0f1f3'; g.fillRect(x, top, W, H); if (f) { const m = new Image(); m.src = `data:image/jpeg;base64,${f}`; await m.decode(); g.drawImage(m, 0, 0, m.width, Math.min(m.height, (m.width * H) / W), x, top, W, Math.min(H, (m.height * W) / m.width)); } g.strokeStyle = '#c9ced3'; g.strokeRect(x + 0.5, top + 0.5, W - 1, H - 1); } }
  g.fillStyle = '#5b6167'; const y = rows.length * (H + L + G) + 14; for (let i = 0; i < n; i++) g.fillText(`${(i * step).toFixed(step % 1 ? 1 : 0)} s`, G + i * (W + G), y); return c.toDataURL('image/jpeg', 0.86).split(',')[1];
};
const url = (f, t) => `data:image/${t};base64,${readFileSync(f).toString('base64')}`, sec = (x) => `${(x / 1000).toFixed(1)} s`;
const lost = (a, z) => { const left = [...z]; return a.filter((x) => { const i = left.indexOf(x); if (i < 0) return true; left.splice(i, 1); return false; }); };

export async function compare(b, dir, was, now) {
  const read = (n) => { const f = join(dir, `${n}.json`); if (!existsSync(f)) throw new Error(`Not found: ${f}. Run: speed.mjs measure … --as ${n}`); return JSON.parse(readFileSync(f, 'utf8')); }, A = read(was), Z = read(now), notes = [], fix = (t) => notes.push(`FIX   ${t}`), look = (t) => notes.push(`LOOK  ${t}`); let better = false;
  if (A.local !== Z.local) look('One was measured online and one on this computer. The times cannot be compared; measure both in the same place.'); await b.goto('about:blank', 50);
  for (const p of A.pages) {
    const q = Z.pages.find((x) => x.name === p.name); if (!q) { fix(`${p.path} was not measured again.`); continue; }
    console.log(`\n${p.title || p.path}  ${p.path}\n  ${''.padEnd(28)}${was.padStart(10)}${now.padStart(10)}`);
    for (const [n, k, f, noise] of [['First thing to see', 'fcp', sec, 100], ['Largest part there', 'lcp', sec, 100], ['Jumps', 'cls', String, 0.01], ['Phone too busy to answer', 'busy', (x) => `${x} ms`, 50]]) { const less = q.range[k][1] < p.range[k][0] && p[k] - q[k] >= noise, more = q.range[k][0] > p.range[k][1] && q[k] - p[k] >= noise; better ||= less; console.log(`  ${n.padEnd(28)}${f(p[k]).padStart(10)}${f(q[k]).padStart(10)}   ${less ? 'better' : more ? 'WORSE' : 'the same, or too close to tell'}`); if (more) look(`${p.path}: "${n.toLowerCase()}" got worse.`); }
    console.log(`  ${'Weight'.padEnd(28)}${`${p.weight.all} kB`.padStart(10)}${`${q.weight.all} kB`.padStart(10)}\n  ${'Files'.padEnd(28)}${String(p.net.length).padStart(10)}${String(q.net.length).padStart(10)}`);
    /* did anything go missing */
    const a = p.words, z = q.words; if (a.text !== z.text) { const wa = a.text.split(' '), wz = new Set(z.text.split(' ')), miss = wa.filter((w) => !wz.has(w)); (miss.length > 3 ? fix : look)(`${p.path}: the text is not the same (${wa.length} words, now ${z.text.split(' ').length}).${miss.length ? ` Gone: ${miss.slice(0, 12).join(' ')}` : ''}`); }
    for (const [k, n] of [['links', 'link'], ['buttons', 'button'], ['fields', 'field']]) { const l = lost(a[k], z[k]); if (l.length) fix(`${p.path}: ${l.length} ${n}${l.length > 1 ? 's' : ''} gone or changed: ${l.slice(0, 4).join(' | ')}`); }
    for (const k of Object.keys(a.head)) if (a.head[k] !== z.head[k] && !(k === 'canonical' && A.local)) fix(`${p.path}: for Google, "${k}" changed from "${a.head[k]}" to "${z.head[k]}".`);
    const broken = lost(z.images, a.images); if (broken.length) fix(`${p.path}: a picture no longer loads: ${broken.slice(0, 3).join(', ')}`); const err = q.errors.filter((e) => !p.errors.includes(e)); if (err.length) fix(`${p.path}: a new error in a script: ${err.slice(0, 3).join(' | ')}`);
    const bad = (r) => r.net.filter((x) => x.status >= 400).map((x) => new URL(x.url).pathname), more = bad(q).filter((x) => !bad(p).includes(x)); if (more.length) fix(`${p.path}: files that are not there: ${more.slice(0, 4).join(', ')}`);
    /* does it look the same */
    for (const w of [390, 1440]) { const f = [was, now].map((n) => join(dir, `${n}-${p.name}-${w}.png`)); if (!f.every(existsSync)) continue; const d = await b.run(differ, url(f[0], 'png'), url(f[1], 'png')), out = join(dir, `differs-${p.name}-${w}.jpg`); if (d.share > 0.002) { writeFileSync(out, Buffer.from(d.picture, 'base64')); look(`${p.path} at ${w} px looks different in ${(d.share * 100).toFixed(1)}% of the page${d.from[1] !== d.to[1] ? `, and is ${Math.abs(d.to[1] - d.from[1])} px ${d.to[1] > d.from[1] ? 'longer' : 'shorter'}` : ''}: at ${d.bands.map(([u, v]) => `${u} to ${v}`).join(', ')} px. Open ${out}`); } else console.log(`  ${`Looks the same at ${w} px`.padEnd(28)}${'yes'.padStart(10)}`); }
    /* the film */
    const fa = join(dir, `${was}-${p.name}-film.json`), fz = join(dir, `${now}-${p.name}-film.json`); if (existsSync(fa) && existsSync(fz)) { const [x, y] = [fa, fz].map((f) => JSON.parse(readFileSync(f, 'utf8'))), end = Math.max(p.lcp, q.lcp) / 1000 + 1, step = [0.5, 1, 1.5, 2, 3].find((s) => end / s <= 9) || 3, pick = (l) => l.filter((_, i) => (i / 2) % step === 0).slice(0, 10).slice(0, Math.max(3, Math.ceil(end / step) + 1)), out = join(dir, `film-${p.name}.jpg`); writeFileSync(out, Buffer.from(await b.run(strip, [{ name: `${was}: ${sec(p.lcp)}`, frames: pick(x) }, { name: `${now}: ${sec(q.lcp)}`, frames: pick(y) }], step), 'base64')); console.log(`  What somebody sees while waiting: ${out}`); }
  }
  console.log(`\n${notes.join('\n') || 'Nothing was lost.'}${better ? '' : '\n\nNothing is clearly faster. Do not say that it is.'}`); return notes.some((n) => n.startsWith('FIX')) ? 1 : 0;
}
