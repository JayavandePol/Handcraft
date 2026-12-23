/* pdf.mjs: reads and writes PDF files, just enough for print work. Node 22, no packages. */
import { deflateSync, inflateSync } from 'node:zlib';

/* names are { n }, references { r }, strings { s } as they stand in the file, dictionaries Map-like objects under { d } */
export const N = (n) => ({ n }), R = (r) => ({ r }), D = (o) => ({ d: o });
const WS = /[\0\t\n\f\r ]/, END = /[\0\t\n\f\r ()<>[\]{}/%]/;
export class Reader {
  constructor(s, i = 0) { this.s = s; this.i = i; }
  skip() { const { s } = this; for (;;) { while (this.i < s.length && WS.test(s[this.i])) this.i++; if (s[this.i] !== '%') return; while (this.i < s.length && s[this.i] !== '\n' && s[this.i] !== '\r') this.i++; } }
  next() {
    this.skip(); const { s } = this, c = s[this.i]; if (c === undefined) return undefined;
    if (c === '/') { let j = ++this.i; while (j < s.length && !END.test(s[j])) j++; const n = s.slice(this.i, j); this.i = j; return { n }; }
    if (c === '(') { let j = this.i + 1, deep = 1; while (deep && j < s.length) { if (s[j] === '\\') j++; else if (s[j] === '(') deep++; else if (s[j] === ')') deep--; j++; } const v = s.slice(this.i, j); this.i = j; return { s: v }; }
    if (c === '<' && s[this.i + 1] === '<') { this.i += 2; const d = {}; for (;;) { this.skip(); if (s[this.i] === '>' || this.i >= s.length) { this.i += 2; return { d }; } const k = this.next(), v = this.value(); if (k?.n !== undefined) d[k.n] = v; } }
    if (c === '<') { const j = s.indexOf('>', this.i) + 1, v = s.slice(this.i, j); this.i = j; return { s: v }; }
    if (c === '[') { this.i++; const a = []; for (;;) { this.skip(); if (s[this.i] === ']' || this.i >= s.length) { this.i++; return a; } a.push(this.value()); } }
    if (c === '{' || c === '}' || c === ']' || c === '>' || c === ')') { this.i++; return { op: c }; }
    let j = this.i; while (j < s.length && !END.test(s[j])) j++; const t = s.slice(this.i, j); this.i = j; if (/^[+-]?(\d+\.?\d*|\.\d+)$/.test(t)) return Number(t); return t === 'true' ? true : t === 'false' ? false : t === 'null' ? null : { op: t };
  }
  value() { const a = this.next(); if (typeof a === 'number' && Number.isInteger(a) && a >= 0) { const at = this.i, m = /^[\0\t\n\f\r ]+(\d+)[\0\t\n\f\r ]+R(?![A-Za-z0-9])/.exec(this.s.slice(at, at + 24)); if (m) { this.i = at + m[0].length; return { r: a }; } } return a; }
}
const num = (x) => (Number.isInteger(x) ? String(x) : String(+x.toFixed(5)));
export function write(v) {
  if (v === null || v === undefined) return 'null'; if (typeof v === 'number') return num(v); if (typeof v === 'boolean') return String(v); if (Array.isArray(v)) return `[${v.map(write).join(' ')}]`;
  if (v.n !== undefined) return `/${v.n}`; if (v.r !== undefined) return `${v.r} 0 R`; if (v.s !== undefined) return v.s; if (v.op !== undefined) return v.op; return `<<${Object.entries(v.d).filter(([, x]) => x !== undefined).map(([k, x]) => `/${k} ${write(x)}`).join(' ')}>>`;
}
function unpredict(b, p) {
  const kind = p?.Predictor || 1; if (kind < 10) return b; const row = Math.ceil(((p.Colors || 1) * (p.BitsPerComponent || 8) * (p.Columns || 1)) / 8), bpp = Math.max(1, ((p.Colors || 1) * (p.BitsPerComponent || 8)) >> 3), n = Math.floor(b.length / (row + 1)), o = Buffer.alloc(n * row);
  for (let y = 0; y < n; y++) { const t = b[y * (row + 1)]; for (let x = 0; x < row; x++) { const A = x >= bpp ? o[y * row + x - bpp] : 0, B = y ? o[(y - 1) * row + x] : 0, C = x >= bpp && y ? o[(y - 1) * row + x - bpp] : 0, q = A + B - C, pa = Math.abs(q - A), pb = Math.abs(q - B), pc = Math.abs(q - C); o[y * row + x] = b[y * (row + 1) + 1 + x] + [0, A, B, (A + B) >> 1, pa <= pb && pa <= pc ? A : pb <= pc ? B : C][t]; } } return o;
}
export class Pdf {
  constructor(buf) {
    this.o = new Map(); if (!buf) return; const s = buf.toString('latin1'); if (!/^\s*%PDF/.test(s.slice(0, 1100)) && !s.slice(0, 1100).includes('%PDF')) throw new Error('This is not a PDF.');
    for (const m of s.matchAll(/(?:^|[\r\n ])(\d+)[ \r\n]+(\d+)[ \r\n]+obj\b/g)) {
      const rd = new Reader(s, m.index + m[0].length), v = rd.value(); rd.skip(); const o = { v };
      if (v?.d && s.startsWith('stream', rd.i)) { let a = rd.i + 6; if (s[a] === '\r') a++; if (s[a] === '\n') a++; let L = v.d.Length; if (L?.r !== undefined) { const q = new RegExp(`(?:^|[\\r\\n ])${L.r}[ \\r\\n]+0[ \\r\\n]+obj\\s+(\\d+)`).exec(s); L = q ? +q[1] : -1; } if (!(L >= 0) || !/^[\r\n ]*endstream/.test(s.slice(a + L, a + L + 14))) { L = s.indexOf('endstream', a) - a; while (/[\r\n]/.test(s[a + L - 1])) L--; } o.raw = buf.subarray(a, a + L); }
      this.o.set(+m[1], o);
    }
    const trailers = [...s.matchAll(/trailer\s*(?=<<)/g)].map((m) => new Reader(s, m.index + m[0].length).value()); this.t = {}; for (const t of trailers) this.t = { ...this.t, ...t.d };
    for (const [, o] of [...this.o]) { const d = o.v?.d; if (d?.Type?.n === 'XRef') this.t = { ...d, ...this.t }; if (d?.Type?.n === 'ObjStm') { let b; try { b = this.data(o); } catch { continue; } const t = b.toString('latin1'), h = t.slice(0, d.First).trim().split(/\s+/).map(Number); for (let i = 0; i < h.length; i += 2) if (!this.o.has(h[i])) this.o.set(h[i], { v: new Reader(t, d.First + h[i + 1]).value() }); } }
    if (this.t.Encrypt) throw new Error('This PDF is locked. Ask for one without a password.');
  }
  get(v) { let i = 0; while (v?.r !== undefined && i++ < 20) v = this.o.get(v.r)?.v; return v; }
  obj(v) { return v?.r !== undefined ? this.o.get(v.r) : { v }; }
  data(o) { const f = [this.get(o.v.d.Filter) ?? []].flat(), p = [this.get(o.v.d.DecodeParms) ?? []].flat(); let b = o.raw; f.forEach((x, i) => { x = this.get(x); if (x.n !== 'FlateDecode') throw new Error(`filter ${x.n}`); try { b = inflateSync(b); } catch { b = inflateSync(b, { finishFlush: 2 }); } const q = this.get(p[i])?.d; b = unpredict(b, q); }); return b; }
  put(o, b) { delete o.v.d.DecodeParms; o.v.d.Filter = N('FlateDecode'); o.raw = deflateSync(b, { level: 9 }); }
  add(v, b) { const id = Math.max(0, ...this.o.keys()) + 1, o = { v }; this.o.set(id, o); if (b) this.put(o, b); return R(id); }
  pages() { const out = [], walk = (ref, up) => { const v = this.get(ref); if (!v?.d) return; const d = { ...up }; for (const k of ['MediaBox', 'CropBox', 'Resources', 'Rotate']) if (v.d[k] !== undefined) d[k] = v.d[k]; if (v.d.Kids) for (const k of this.get(v.d.Kids)) walk(k, d); else out.push({ ref, v, up: d }); }; walk(this.get(this.t.Root)?.d?.Pages, {}); return out; }
  content(page) { const c = this.get(page.v.d.Contents), list = Array.isArray(c) ? c : [page.v.d.Contents]; return Buffer.concat(list.filter(Boolean).flatMap((r) => { const o = this.obj(r); return o?.raw ? [this.data(o), Buffer.from('\n')] : []; })); }
  /* only what is reachable from the root is written */
  save({ version = '1.6', keep = {} } = {}) {
    const use = new Map(), visit = (v) => { if (!v || typeof v !== 'object') return; if (Array.isArray(v)) return v.forEach(visit); if (v.r !== undefined) { if (use.has(v.r) || !this.o.has(v.r)) return; use.set(v.r, use.size + 1); return visit(this.o.get(v.r).v); } if (v.d) Object.values(v.d).forEach(visit); };
    const t = { Root: this.t.Root, ...(this.t.Info ? { Info: this.t.Info } : {}), ...keep }; visit(D(t)); const map = (v) => (!v || typeof v !== 'object' ? v : Array.isArray(v) ? v.map(map) : v.r !== undefined ? (use.has(v.r) ? R(use.get(v.r)) : null) : v.d ? D(Object.fromEntries(Object.entries(v.d).map(([k, x]) => [k, map(x)]))) : v);
    const parts = [Buffer.from(`%PDF-${version}\n%\xe2\xe3\xcf\xd3\n`, 'latin1')], at = []; let pos = parts[0].length; const push = (b) => { b = Buffer.isBuffer(b) ? b : Buffer.from(b, 'latin1'); parts.push(b); pos += b.length; };
    for (const [old, id] of use) { const o = this.o.get(old), v = map(o.v); at[id] = pos; if (o.raw) { v.d.Length = o.raw.length; push(`${id} 0 obj\n${write(v)}\nstream\n`); push(o.raw); push('\nendstream\nendobj\n'); } else push(`${id} 0 obj\n${write(v)}\nendobj\n`); }
    const x = pos; push(`xref\n0 ${use.size + 1}\n0000000000 65535 f \n${at.slice(1).map((p) => `${String(p).padStart(10, '0')} 00000 n \n`).join('')}trailer\n${write(map(D({ ...t, Size: use.size + 1 })))}\nstartxref\n${x}\n%%EOF\n`); return Buffer.concat(parts);
  }
}
export const text = (s) => ({ s: /^[\x20-\x7e]*$/.test(s) ? `(${s.replace(/[\\()]/g, '\\$&')})` : `<feff${Buffer.from(s, 'utf16le').swap16().toString('hex')}>` });
