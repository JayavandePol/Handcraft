/*
 * print.js: puts any picture through a printing press. Give it a photo of the
 * user's, a drawing, or a frame of your own 3D scene; you get a canvas back.
 *
 *   engrave   swelling lines and cross-hatching, like a banknote or an old paper
 *   halftone  dots on a turned grid
 *   dither    two values, hard pixels
 *   duotone   two inks, smooth: darks in ink, lights in ink2 (or paper)
 *   riso      two inks that miss each other by a hair
 *
 *   const c = press(image, { kind: 'engrave', width: 1800, ink: '#17130e' });
 *   document.querySelector('figure').append(c);   // or save it: c.toDataURL('image/webp', .9)
 *
 * Make stills at build time where you can: the visitor then loads a picture and no script.
 */
const rgb = (hex) => { const h = hex.replace('#', ''); const f = h.length === 3 ? h.replace(/./g, '$&$&') : h; return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16)); };
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

export function press(source, { kind = 'engrave', width = 1600, height, ink = '#16130f', ink2 = '#e0442a', paper = null, cell = 7, angle, contrast = 1.15, light = 0, shift = [5, -3] } = {}) {
  const sw = source.videoWidth || source.naturalWidth || source.width, sh = source.videoHeight || source.naturalHeight || source.height;
  const w = Math.round(width), h = Math.round(height || (width * sh) / sw), k = Math.max(w / sw, h / sh);
  const tone = document.createElement('canvas'); tone.width = w; tone.height = h;
  const t = tone.getContext('2d', { willReadFrequently: true }); t.fillStyle = '#fff'; t.fillRect(0, 0, w, h);
  t.imageSmoothingQuality = 'high'; t.drawImage(source, (w - sw * k) / 2, (h - sh * k) / 2, sw * k, sh * k);
  const px = t.getImageData(0, 0, w, h).data, dark = new Float32Array(w * h);
  for (let i = 0; i < dark.length; i++) dark[i] = clamp((1 - (0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2]) / 255 - 0.5) * contrast + 0.5 - light);
  const at = (x, y) => dark[Math.min(h - 1, Math.max(0, y | 0)) * w + Math.min(w - 1, Math.max(0, x | 0))];

  const layer = (cover, color) => { // cover(x, y) is how much ink lies there, 0 to 1
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), [r, gg, b] = rgb(color);
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { im.data[i] = r; im.data[i + 1] = gg; im.data[i + 2] = b; im.data[i + 3] = 255 * clamp(cover(x, y)); }
    g.putImageData(im, 0, 0); return c;
  };
  const lines = (deg, from) => { // a ruled plate: the line swells with the dark and bends a little over the form
    const a = (deg * Math.PI) / 180, s = Math.sin(a), c = Math.cos(a);
    return (x, y) => { const d = (at(x, y) - from) / (1 - from); if (d <= 0.02) return 0;
      const v = (x * s + y * c + at(x - 6, y - 6) * cell * 1.6) / cell, off = Math.abs(v - Math.round(v)) * cell; return d * cell * 0.52 - off + 0.5; };
  };
  const dots = (deg, c2 = cell) => { const a = (deg * Math.PI) / 180, s = Math.sin(a), c = Math.cos(a);
    return (x, y) => { const u = (x * c + y * s) / c2, v = (y * c - x * s) / c2, cu = Math.round(u), cv = Math.round(v), sx = (cu * c - cv * s) * c2, sy = (cu * s + cv * c) * c2;
      return Math.sqrt(at(sx, sy)) * c2 * 0.72 - Math.hypot(u - cu, v - cv) * c2 + 0.5; }; };

  const out = document.createElement('canvas'); out.width = w; out.height = h; const o = out.getContext('2d');
  if (paper) { o.fillStyle = paper; o.fillRect(0, 0, w, h); }
  o.globalCompositeOperation = 'multiply';
  if (kind === 'engrave') { const a = angle ?? 12; for (const [d, f] of [[a, 0.04], [a + 58, 0.5], [a - 38, 0.76]]) o.drawImage(layer(lines(d, f), ink), 0, 0); }
  else if (kind === 'halftone') o.drawImage(layer(dots(angle ?? 22), ink), 0, 0);
  else if (kind === 'duotone') { o.globalCompositeOperation = 'source-over'; o.fillStyle = paper || ink2; o.fillRect(0, 0, w, h); o.drawImage(layer((x, y) => at(x, y), ink), 0, 0); } // the lights in ink2 (or the paper), the darks in ink
  else if (kind === 'riso') { o.drawImage(layer((x, y) => Math.min(0.9, at(x, y) * 1.4 + 0.05) + Math.random() * 0.1 - 0.05, ink2), 0, 0); o.drawImage(layer(dots(angle ?? 35), ink), ...shift); } // a flat second ink under the dots, a hair out of register
  else if (kind === 'dither') {
    const n = Math.max(1, Math.round(cell / 2)), cols = Math.ceil(w / n), rows = Math.ceil(h / n), v = new Float32Array(cols * rows), on = new Uint8Array(cols * rows);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) v[y * cols + x] = at(x * n + n / 2, y * n + n / 2);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const i = y * cols + x, b = v[i] > 0.5 ? 1 : 0, e = (v[i] - b) / 8; on[i] = b;
      for (const [dx, dy] of [[1, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [0, 2]]) if (x + dx >= 0 && x + dx < cols && y + dy < rows) v[(y + dy) * cols + x + dx] += e; }
    o.fillStyle = ink; for (let i = 0; i < on.length; i++) if (on[i]) o.fillRect((i % cols) * n, ((i / cols) | 0) * n, n, n);
  }
  return out;
}
