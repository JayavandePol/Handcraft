/*
 * font.mjs: reads a TrueType font (.ttf) and gives glyph outlines, advances and kerning.
 * Fetches Google Fonts by name and keeps them in ~/.handcraft/fonts. Node 22, no packages.
 * PostScript-flavoured fonts (.otf with CFF outlines) are not read: use a .ttf.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';

/** "Fraunces:wght@600" or "Fraunces" (400) → path of a cached .ttf */
export async function googleFont(spec) {
  const dir = join(homedir(), '.handcraft', 'fonts'); mkdirSync(dir, { recursive: true });
  const file = join(dir, spec.replace(/[^\w@.,-]+/g, '_') + '.ttf');
  if (existsSync(file)) return file;
  const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${encodeURIComponent(spec).replace(/%20/g, '+').replace(/%3A/g, ':').replace(/%40/g, '@').replace(/%2C/g, ',').replace(/%3B/g, ';')}`)).text();
  const url = css.match(/url\((https:[^)]+\.ttf)\)/)?.[1];
  if (!url) throw new Error(`Google Fonts has no "${spec}". Check the name and axes, e.g. "Fraunces:wght@600".`);
  writeFileSync(file, Buffer.from(await (await fetch(url)).arrayBuffer()));
  return file;
}

export function readFont(path) {
  const buf = readFileSync(path), dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const u8 = (o) => dv.getUint8(o), u16 = (o) => dv.getUint16(o), i16 = (o) => dv.getInt16(o), u32 = (o) => dv.getUint32(o);
  const tag = (o) => String.fromCharCode(u8(o), u8(o + 1), u8(o + 2), u8(o + 3));
  if (u32(0) === 0x4F54544F) throw new Error('This font has PostScript (CFF) outlines. Use the .ttf version.');
  if (tag(0) === 'wOF2' || tag(0) === 'wOFF') throw new Error('This is a web font (WOFF). Use the .ttf version.');
  const T = {};
  for (let i = 0; i < u16(4); i++) { const o = 12 + 16 * i; T[tag(o)] = u32(o + 8); }
  for (const t of ['head', 'hhea', 'hmtx', 'maxp', 'cmap', 'loca', 'glyf']) if (T[t] == null) throw new Error(`Not a TrueType font with outlines (no ${t} table).`);
  const upm = u16(T.head + 18), locLong = i16(T.head + 50) === 1, nHM = u16(T.hhea + 34), numGlyphs = u16(T.maxp + 4);
  const ascender = i16(T.hhea + 4), descender = i16(T.hhea + 6);
  const os2 = T['OS/2'], capHeight = os2 != null && u16(os2) >= 2 ? i16(os2 + 88) : Math.round(upm * 0.7), xHeight = os2 != null && u16(os2) >= 2 ? i16(os2 + 86) : Math.round(upm * 0.5);
  const advance = (g) => u16(T.hmtx + 4 * Math.min(g, nHM - 1));
  const loca = (g) => (locLong ? u32(T.loca + 4 * g) : u16(T.loca + 2 * g) * 2);

  // cmap: prefer format 12 (all of Unicode), else format 4
  let fmt12 = null, fmt4 = null;
  for (let i = 0; i < u16(T.cmap + 2); i++) {
    const r = T.cmap + 4 + 8 * i, pid = u16(r), eid = u16(r + 2), sub = T.cmap + u32(r + 4), f = u16(sub);
    if (f === 12 && (pid === 0 || (pid === 3 && eid === 10))) fmt12 = sub;
    if (f === 4 && (pid === 0 || (pid === 3 && eid === 1))) fmt4 ??= sub;
  }
  const glyphOf = (cp) => {
    if (fmt12 != null) { for (let i = 0, n = u32(fmt12 + 12); i < n; i++) { const g = fmt12 + 16 + 12 * i, s = u32(g), e = u32(g + 4); if (cp >= s && cp <= e) return u32(g + 8) + cp - s; } return 0; }
    if (fmt4 == null || cp > 0xFFFF) return 0;
    const segX2 = u16(fmt4 + 6), ends = fmt4 + 14, starts = ends + segX2 + 2, deltas = starts + segX2, ranges = deltas + segX2;
    for (let i = 0; i < segX2 / 2; i++) {
      const end = u16(ends + 2 * i), start = u16(starts + 2 * i);
      if (cp > end) continue; if (cp < start) return 0;
      const delta = i16(deltas + 2 * i), ro = u16(ranges + 2 * i);
      if (!ro) return (cp + delta) & 0xFFFF;
      const g = u16(ranges + 2 * i + ro + 2 * (cp - start));
      return g ? (g + delta) & 0xFFFF : 0;
    }
    return 0;
  };

  // glyf: contours of points {x, y, on}, composites resolved
  const contours = (g, depth = 0) => {
    if (g >= numGlyphs || depth > 8) return [];
    const o = T.glyf + loca(g); if (loca(g + 1) === loca(g)) return [];
    const nc = i16(o);
    if (nc >= 0) {
      const endPts = []; for (let i = 0; i < nc; i++) endPts.push(u16(o + 10 + 2 * i));
      const nPts = nc ? endPts[nc - 1] + 1 : 0; let p = o + 10 + 2 * nc; p += 2 + u16(p);
      const flags = []; while (flags.length < nPts) { const f = u8(p++); flags.push(f); if (f & 8) { let r = u8(p++); while (r--) flags.push(f); } }
      const xs = [], ys = []; let v = 0;
      for (const f of flags) { if (f & 2) { const d = u8(p++); v += f & 16 ? d : -d; } else if (!(f & 16)) { v += i16(p); p += 2; } xs.push(v); }
      v = 0;
      for (const f of flags) { if (f & 4) { const d = u8(p++); v += f & 32 ? d : -d; } else if (!(f & 32)) { v += i16(p); p += 2; } ys.push(v); }
      const out = []; let s = 0;
      for (const e of endPts) { const c = []; for (let i = s; i <= e; i++) c.push({ x: xs[i], y: ys[i], on: !!(flags[i] & 1) }); out.push(c); s = e + 1; }
      return out;
    }
    const out = []; let p = o + 10, more = true;
    while (more) {
      const f = u16(p), gi = u16(p + 2); p += 4;
      let dx, dy; if (f & 1) { dx = i16(p); dy = i16(p + 2); p += 4; } else { dx = (u8(p) << 24) >> 24; dy = (u8(p + 1) << 24) >> 24; p += 2; }
      if (!(f & 2)) { dx = 0; dy = 0; } // point matching is rare in Latin fonts
      let a = 1, b = 0, c = 0, d = 1; const f2 = (q) => i16(q) / 16384;
      if (f & 8) { a = d = f2(p); p += 2; } else if (f & 0x40) { a = f2(p); d = f2(p + 2); p += 4; } else if (f & 0x80) { a = f2(p); b = f2(p + 2); c = f2(p + 4); d = f2(p + 6); p += 8; }
      for (const ct of contours(gi, depth + 1)) out.push(ct.map((q) => ({ x: a * q.x + c * q.y + dx, y: b * q.x + d * q.y + dy, on: q.on })));
      more = !!(f & 0x20);
    }
    return out;
  };

  // kerning from GPOS pair adjustment (types 2 and 9), plus the old kern table
  const kernCache = new Map();
  const coverage = (o, g) => {
    if (u16(o) === 1) { for (let i = 0, n = u16(o + 2); i < n; i++) if (u16(o + 4 + 2 * i) === g) return i; return -1; }
    for (let i = 0, n = u16(o + 2); i < n; i++) { const r = o + 4 + 6 * i, s = u16(r), e = u16(r + 2); if (g >= s && g <= e) return u16(r + 4) + g - s; }
    return -1;
  };
  const classOf = (o, g) => {
    if (u16(o) === 1) { const s = u16(o + 2), n = u16(o + 4); return g >= s && g < s + n ? u16(o + 6 + 2 * (g - s)) : 0; }
    for (let i = 0, n = u16(o + 2); i < n; i++) { const r = o + 4 + 6 * i; if (g >= u16(r) && g <= u16(r + 2)) return u16(r + 4); }
    return 0;
  };
  const bits = (v) => { let n = 0; while (v) { n += v & 1; v >>= 1; } return n; };
  const xAdv = (o, vf) => (vf & 4 ? i16(o + 2 * bits(vf & 3)) : 0);
  const pairSubtables = [];
  if (T.GPOS != null) {
    const g = T.GPOS, fl = g + u16(g + 6), ll = g + u16(g + 8), lookups = new Set();
    for (let i = 0; i < u16(fl); i++) if (tag(fl + 2 + 6 * i) === 'kern') { const f = fl + u16(fl + 2 + 6 * i + 4); for (let j = 0; j < u16(f + 2); j++) lookups.add(u16(f + 4 + 2 * j)); }
    for (const li of lookups) {
      const l = ll + u16(ll + 2 + 2 * li), type = u16(l);
      for (let s = 0; s < u16(l + 4); s++) {
        let st = l + u16(l + 6 + 2 * s);
        if (type === 9) { if (u16(st + 2) !== 2) continue; st += u32(st + 4); } else if (type !== 2) continue;
        pairSubtables.push(st);
      }
    }
  }
  const kern = (a, b) => {
    const key = a * 65536 + b; if (kernCache.has(key)) return kernCache.get(key);
    let v = 0;
    for (const st of pairSubtables) {
      const fmt = u16(st), cov = coverage(st + u16(st + 2), a); if (cov < 0) continue;
      const vf1 = u16(st + 4), vf2 = u16(st + 6), sz1 = 2 * bits(vf1), sz2 = 2 * bits(vf2);
      if (fmt === 1) {
        const ps = st + u16(st + 10 + 2 * cov);
        for (let i = 0, n = u16(ps); i < n; i++) { const r = ps + 2 + i * (2 + sz1 + sz2); if (u16(r) === b) { v = xAdv(r + 2, vf1); break; } }
      } else if (fmt === 2) {
        const c1 = classOf(st + u16(st + 8), a), c2 = classOf(st + u16(st + 10), b), n2 = u16(st + 14);
        v = xAdv(st + 16 + (c1 * n2 + c2) * (sz1 + sz2), vf1);
      }
      if (v) break;
    }
    if (!v && T.kern != null && u16(T.kern) === 0) {
      const sub = T.kern + 4; if (u16(sub + 4) >> 8 === 0) for (let i = 0, n = u16(sub + 6); i < n; i++) { const r = sub + 14 + 6 * i; if (u16(r) === a && u16(r + 2) === b) { v = i16(r + 4); break; } }
    }
    kernCache.set(key, v); return v;
  };

  return { upm, ascender, descender, capHeight, xHeight, glyphOf, advance, contours, kern };
}

/** TrueType contours (quadratic) → SVG path data, y flipped, scaled and moved */
export function pathOf(cs, scale, ox, oy) {
  const P = (q) => `${+(ox + q.x * scale).toFixed(1)} ${+(oy - q.y * scale).toFixed(1)}`;
  let d = '';
  for (const c of cs) {
    if (!c.length) continue;
    let start = c.findIndex((q) => q.on), pts;
    if (start < 0) { const m = { x: (c[0].x + c[1].x) / 2, y: (c[0].y + c[1].y) / 2, on: true }; pts = [m, ...c.slice(1), c[0]]; }
    else pts = [...c.slice(start), ...c.slice(0, start)];
    d += `M${P(pts[0])}`;
    for (let i = 1; i <= pts.length; i++) {
      const q = pts[i % pts.length];
      if (q.on) { d += `L${P(q)}`; continue; }
      const nx = pts[(i + 1) % pts.length], end = nx.on ? nx : { x: (q.x + nx.x) / 2, y: (q.y + nx.y) / 2, on: true };
      d += `Q${P(q)} ${P(end)}`; if (nx.on) i++;
    }
    d += 'Z';
  }
  return d;
}
