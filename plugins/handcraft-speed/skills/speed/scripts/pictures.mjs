/* pictures.mjs: makes light copies of pictures with the browser that is there. The original always stays. */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { basename, dirname, extname, join, relative, resolve } from 'node:path';

const MIME = { '.jpg': 'jpeg', '.jpeg': 'jpeg', '.png': 'png', '.webp': 'webp', '.avif': 'avif' };
const list = (p) => (statSync(p).isDirectory() ? readdirSync(p, { withFileTypes: true }).filter((d) => !/^(node_modules|\..*)$/.test(d.name)).flatMap((d) => (d.isDirectory() || MIME[extname(d.name).toLowerCase()] ? list(join(p, d.name)) : [])) : [p]);
/* moving pictures lose their movement in a canvas */
const moves = (b) => b.includes('acTL') || (b.toString('latin1', 0, 4) === 'RIFF' && b.includes('ANIM'));

const convert = async (src, width, quality) => {
  const blob = await (await fetch(src)).blob(), i = await createImageBitmap(blob); // turned the right way up by its EXIF
  const w = Math.min(width || i.width, i.width), h = Math.round((i.height * w) / i.width), c = new OffscreenCanvas(w, h), g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
  let from = i, cw = i.width, ch = i.height; while (cw / 2 > w) { cw = Math.round(cw / 2); ch = Math.round(ch / 2); const s = new OffscreenCanvas(cw, ch), x = s.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(from, 0, 0, cw, ch); from = s; }
  g.drawImage(from, 0, 0, w, h); const out = await c.convertToBlob({ type: 'image/webp', quality }); if (out.type !== 'image/webp') throw new Error('this browser does not write WebP');
  const bytes = new Uint8Array(await out.arrayBuffer()); let s = ''; for (let k = 0; k < bytes.length; k += 32768) s += String.fromCharCode(...bytes.subarray(k, k + 32768)); return { data: btoa(s), w, h, from: i.width };
};

export async function pictures(b, from, { widths = [], quality = 82, out }) {
  const made = []; await b.goto('about:blank', 50);
  for (const root of from) {
    if (!existsSync(root)) { console.log(`FIX   Not found: ${root}`); process.exitCode = 1; continue; }
    for (const file of list(root)) {
      const ext = extname(file).toLowerCase(), name = basename(file, extname(file)); if (!MIME[ext] || (widths.length && widths.some((w) => name.endsWith(`-${w}`)))) continue;
      const raw = readFileSync(file); if (moves(raw)) { console.log(`skip  ${file}: it moves. Make a video of it.`); continue; }
      const to = out ? join(resolve(out), statSync(root).isDirectory() ? relative(root, dirname(file)) : '') : dirname(file), src = `data:image/${MIME[ext]};base64,${raw.toString('base64')}`, done = [];
      for (const w of widths.length ? [...widths].sort((a, z) => a - z) : [0]) {
        let r; try { r = await b.run(convert, src, w, quality / 100); } catch (e) { console.log(`FIX   ${file}: ${e.message.split('\n')[0]}`); process.exitCode = 1; break; }
        if (done.some((d) => d.w === r.w)) continue; // smaller than asked: one copy at its own size is enough
        const buf = Buffer.from(r.data, 'base64'), target = join(to, `${name}${widths.length ? `-${r.w}` : ''}.webp`);
        if (resolve(target) === resolve(file)) continue; if (buf.length >= raw.length && r.w === r.from) { console.log(`keep  ${file}: the copy is not lighter`); continue; }
        mkdirSync(to, { recursive: true }); writeFileSync(target, buf); done.push({ file: relative(process.cwd(), target), w: r.w, h: r.h, kB: Math.round(buf.length / 1024) });
      }
      if (done.length) { made.push({ file, kB: Math.round(raw.length / 1024), done }); console.log(`${relative(process.cwd(), file)}  ${Math.round(raw.length / 1024)} kB\n${done.map((d) => `      ${d.file}  ${d.w} × ${d.h}, ${d.kB} kB`).join('\n')}`); if (done.length > 1) console.log(`      srcset="${done.map((d) => `${basename(d.file)} ${d.w}w`).join(', ')}" width="${done.at(-1).w}" height="${done.at(-1).h}"`); }
    }
  }
  return made;
}
