/* causes.mjs: from what was measured to what makes it slow. Facts only: what it is, where, how much. What to do about it is in references/causes.md. */
const kB = (n) => Math.round((n || 0) / 1024), short = (u) => { try { const x = new URL(u); return (x.pathname.length > 1 ? x.pathname : x.host).replace(/^\/(?=.{60})/, '…/').slice(-70); } catch { return String(u).slice(0, 70); } };
export const hostOf = (u) => { try { return new URL(u).host; } catch { return ''; } };
/* not the fault of the site: this computer or its network did not let it through */
export const kept = (r) => /TUNNEL|PROXY|NAME_NOT_RESOLVED|INTERNET_DISCONNECTED|BLOCKED_BY_ADMIN/.test(r.failed || '');
const site = (h) => h.split('.').slice(-2).join('.');

export function causes(p, { local, dpr = 2 } = {}) {
  const out = [], add = (level, id, what, where = [], size = 0) => out.push({ level, id, what, where: where.slice(0, 8), more: Math.max(0, where.length - 8), kB: size });
  const net = p.net, own = hostOf(p.address), at = (u) => net.find((r) => r.url === u), bytes = (u) => at(u)?.bytes || 0, fold = 844;
  const text = net.filter((r) => /Document|Stylesheet|Script/.test(r.type) || /json|svg/.test(r.mime || ''));

  /* the largest part: the one thing people wait for */
  const w = p.what;
  if (w) {
    const r = w.url && at(w.url), wait = [];
    if (w.url) {
      if (w.lazy) wait.push('it says loading="lazy", so the browser waits with it');
      if (r && r.from === 'script') wait.push('a script puts it on the page, so the browser only finds it after that script');
      if (r && r.from === 'parser' && /\.css/.test(r.by)) wait.push('it stands in a stylesheet, so the browser only finds it after that');
      else if (w.tag && w.tag !== 'IMG' && w.tag !== 'VIDEO' && w.tag !== 'image' && !p.preload.some((l) => l.url === w.url)) wait.push('it is a background, so the browser finds it late');
      if (w.priority !== 'high' && !p.preload.some((l) => l.url === w.url)) wait.push('nothing tells the browser that this one goes first (fetchpriority="high")');
      if (kB(r?.bytes) > 200) wait.push(`it weighs ${kB(r.bytes)} kB`);
    } else { const f = p.net.filter((x) => x.type === 'Font'); if (p.lcp - p.fcp > 800 && f.length) wait.push('it is text, and it was painted long after the first thing: look at the letters and at scripts that show it later'); }
    if (wait.length && p.lcp > 1800) add('first', 'largest', `The largest part comes late, after ${(p.lcp / 1000).toFixed(1)} s: ${w.el}${w.text ? ` “${w.text.slice(0, 50)}”` : ''}`, [...(w.url ? [short(w.url)] : []), ...wait], kB(r?.bytes));
  }

  /* before anything can be seen */
  if (!local && p.server > 600) add('first', 'server', `The server thinks for ${p.server} ms before it sends the page (fast connection)`, [p.server > 1500 ? 'above 1.5 s: no cache, or a very slow one' : 'a page from a cache answers within 200 ms or so']);
  if (p.detour > 100) add('first', 'detour', `The address sends visitors on first, which costs ${p.detour} ms`, net.filter((r) => r.moved && r.type === 'Document').map((r) => r.url));
  const stop = p.blocking.filter((u) => !kept(at(u) || {})).map((u) => ({ u, k: kB(bytes(u)), out: site(hostOf(u)) !== site(own) }));
  if (stop.length) { const total = stop.reduce((n, s) => n + s.k, 0); add(total > 60 || stop.length > 4 || stop.some((s) => s.out) ? 'first' : 'also', 'blocking', `${stop.length} file${stop.length > 1 ? 's have' : ' has'} to arrive before anything is shown`, stop.sort((a, b) => b.k - a.k).map((s) => `${short(s.u)}  ${s.k} kB${s.out ? `  from ${hostOf(s.u)}` : ''}`), total); }
  const doc = net.find((r) => r.type === 'Document'); if (kB(doc?.bytes) > 100) add('first', 'page', `The page itself weighs ${kB(doc.bytes)} kB, ${kB(doc.size)} kB unpacked`, ['often pictures or data written into the page'], kB(doc.bytes));

  /* pictures */
  const pics = [...p.images.filter((i) => i.url && !i.svg), ...p.back.map((i) => ({ ...i, back: true }))].filter((i) => bytes(i.url));
  const once = [...new Map(pics.sort((a, b) => b.w - a.w).map((i) => [i.url, i])).values()];
  const large = once.filter((i) => !i.hidden && !i.back && i.nw > i.w * dpr * 1.25 && bytes(i.url) > 30 * 1024).sort((a, b) => bytes(b.url) - bytes(a.url));
  if (large.length) { const total = large.reduce((n, i) => n + bytes(i.url), 0); add(kB(total) > 400 ? 'first' : 'also', 'toolarge', `${large.length} picture${large.length > 1 ? 's are' : ' is'} larger than a phone can show`, large.map((i) => `${short(i.url)}  ${kB(bytes(i.url))} kB, ${i.nw} px wide, ${Math.round(i.w * dpr)} would do`), kB(total)); }
  const heavy = once.filter((i) => /jpe?g|png/.test(at(i.url)?.mime || '') && bytes(i.url) > 60 * 1024).sort((a, b) => bytes(b.url) - bytes(a.url));
  if (heavy.length) { const total = heavy.reduce((n, i) => n + bytes(i.url), 0); add(kB(total) > 500 ? 'first' : 'also', 'format', `${heavy.length} picture${heavy.length > 1 ? 's are' : ' is'} JPG or PNG; WebP is lighter at the same look`, heavy.map((i) => `${short(i.url)}  ${kB(bytes(i.url))} kB`), kB(total)); }
  const gifs = net.filter((r) => /gif/.test(r.mime || '') && r.bytes > 200 * 1024); if (gifs.length) add('first', 'gif', 'A moving GIF; the same thing as a video is a fraction of it', gifs.map((r) => `${short(r.url)}  ${kB(r.bytes)} kB`), kB(gifs.reduce((n, r) => n + r.bytes, 0)));
  const early = p.images.filter((i) => i.url && !i.lazy && !i.hidden && i.top > fold * 2 && bytes(i.url) > 15 * 1024); if (early.length > 1) { const total = kB([...new Set(early.map((i) => i.url))].reduce((n, u) => n + bytes(u), 0)); add(total > 400 ? 'first' : 'also', 'early', `${early.length} pictures far down the page come in at once`, early.map((i) => `${short(i.url)}  ${kB(bytes(i.url))} kB, ${i.top} px down`), total); }
  const unsized = p.images.filter((i) => i.url && !i.sized && !i.hidden && i.h > 40); if (unsized.length) add(p.cls > 0.1 ? 'first' : 'also', 'unsized', `${unsized.length} picture${unsized.length > 1 ? 's have' : ' has'} no width and height, so the page cannot keep room free`, unsized.map((i) => short(i.url)));
  if (p.cls > 0.1) add('first', 'jumps', `The page jumps while it loads (${p.cls}; 0.1 or less is good)`, p.shifts.map((s) => `${s.el || 'something'} moved by ${s.by} after ${(s.at / 1000).toFixed(1)} s`));
  const vids = p.videos.map((v) => ({ ...v, k: kB(net.filter((r) => r.url === v.url).reduce((n, r) => n + (r.bytes || r.got || 0), 0)) })).filter((v) => v.k > 800); if (vids.length) add('first', 'video', 'A video comes in without being asked for', vids.map((v) => `${short(v.url)}  ${v.k} kB${v.auto ? ', plays by itself' : ''}${v.poster ? '' : ', no poster'}`), vids.reduce((n, v) => n + v.k, 0));
  const frames = p.frames.filter((f) => /^https?:/.test(f.url) && !f.lazy && f.top > fold); if (frames.length) add('also', 'frames', `${frames.length} embedded page${frames.length > 1 ? 's' : ''} below the first screen load${frames.length > 1 ? '' : 's'} at once`, frames.map((f) => `${hostOf(f.url)}, ${f.top} px down`));

  /* letters */
  const fonts = net.filter((r) => r.type === 'Font'), fk = kB(fonts.reduce((n, r) => n + (r.bytes || 0), 0));
  if (fonts.length > 4 || fk > 150) add('also', 'fonts', `${fonts.length} font files`, fonts.map((r) => `${short(r.url)}  ${kB(r.bytes)} kB`), fk);
  const old = fonts.filter((r) => !/woff2/.test(`${r.mime} ${r.url}`)); if (old.length) add('also', 'oldfonts', `${old.length} font file${old.length > 1 ? 's are' : ' is'} not WOFF2`, old.map((r) => `${short(r.url)}  ${kB(r.bytes)} kB`), kB(old.reduce((n, r) => n + r.bytes, 0)));
  const hidden = [...new Set(p.faces.filter((f) => /auto|block/.test(f.display) && fonts.some((r) => f.src.includes(r.url.split('/').pop().split('?')[0]))).map((f) => f.family))]; if (hidden.length) add('also', 'invisible', 'Text stays invisible until its letters have come in (no font-display: swap)', hidden);

  /* scripts */
  const js = net.filter((r) => r.type === 'Script'), jk = kB(js.reduce((n, r) => n + (r.bytes || 0), 0));
  if (p.busy > 300) add(p.busy > 600 ? 'first' : 'also', 'busy', `Scripts keep the phone busy for ${p.busy} ms after the first thing is shown; tapping does nothing in between`, js.sort((a, b) => (b.bytes || 0) - (a.bytes || 0)).slice(0, 5).map((r) => `${short(r.url)}  ${kB(r.bytes)} kB`), jk);
  const idle = (p.unused || []).filter((u) => u.unused > 40 * 1024 && u.unused / u.size > 0.5).sort((a, b) => b.unused - a.unused); if (idle.length) add('also', 'unused', `${idle.length} file${idle.length > 1 ? 's' : ''} of which more than half is not used while this page loads`, idle.map((u) => `${short(u.url)}  ${kB(u.unused)} of ${kB(u.size)} kB unpacked not used`), kB(idle.reduce((n, u) => n + (bytes(u.url) * u.unused) / u.size, 0)));
  const base = (u) => u.split('/').pop().split('?')[0].replace(/[-.]?\d+(\.\d+)*|\.min|\.slim/g, '').toLowerCase(), twice = Object.values(js.reduce((o, r) => { const k = base(r.url); if (/jquery|gsap|swiper|react|vue|lodash|bootstrap|gtag|gtm|fbevents|analytics/.test(k)) (o[k] ??= new Set()).add(r.url); return o; }, {})).filter((x) => x.size > 1); for (const t of twice) add('also', 'twice', 'The same tool seems to come in more than once', [...t].map((u) => `${short(u)}  ${hostOf(u)}`));

  /* others */
  const other = {}; for (const r of net) { const h = hostOf(r.url); if (site(h) !== site(own)) { const o = (other[h] ??= { n: 0, b: 0, js: 0 }); o.n++; o.b += r.bytes || 0; if (r.type === 'Script') o.js += r.bytes || 0; } } p.others = Object.entries(other).map(([host, o]) => ({ host, files: o.n, kB: kB(o.b), scripts: kB(o.js) })).sort((a, b) => b.scripts - a.scripts || b.kB - a.kB);
  if (p.others.length > 3 || p.others.some((o) => o.scripts > 50)) add('also', 'others', `${p.others.length} other host${p.others.length > 1 ? 's' : ''} deliver${p.others.length > 1 ? '' : 's'} something. Try the page without the suspects: speed.mjs without`, p.others.map((o) => `${o.host}  ${o.files} files, ${o.kB} kB${o.scripts ? `, ${o.scripts} kB of it scripts` : ''}`), p.others.reduce((n, o) => n + o.kB, 0));

  /* the way it is sent */
  if (!local) {
    const flat = text.filter((r) => !r.squeezed && r.bytes > 4 * 1024 && site(hostOf(r.url)) === site(own)); if (flat.length) add('first', 'flat', 'Text files are sent without being compressed', flat.map((r) => `${short(r.url)}  ${kB(r.bytes)} kB`), kB(flat.reduce((n, r) => n + r.bytes, 0)));
    const age = (c) => (/no-store|no-cache/.test(c) ? 0 : /max-age=(\d+)/.test(c) ? +RegExp.$1 : c.startsWith('expires') ? (new Date(c.slice(8)) - Date.now()) / 1000 : 0), forget = net.filter((r) => /Image|Font|Script|Stylesheet/.test(r.type) && r.status === 200 && site(hostOf(r.url)) === site(own) && age(r.cache || '') < 604800); if (forget.length > 2) add('also', 'cache', `${forget.length} files are fetched again on the next visit, or within a week`, forget.map((r) => `${short(r.url)}  ${r.cache || 'nothing said'}`), kB(forget.reduce((n, r) => n + (r.bytes || 0), 0)));
    if (/^http\/1/.test(p.proto)) add('also', 'http1', 'The server speaks HTTP/1.1, which fetches files in small groups. HTTP/2 or 3 is a setting of the host', []);
  }
  const lost = net.filter((r) => !/favicon\.ico/.test(r.url) && (r.status >= 400 || (r.failed && !r.stopped && !kept(r)))); if (lost.length) add('also', 'lost', `${lost.length} file${lost.length > 1 ? 's do' : ' does'} not arrive, and the browser waits for the answer`, lost.map((r) => `${short(r.url)}  ${r.status || r.failed}`));
  if (p.elements > 3000) add('also', 'elements', `${p.elements} elements on one page; every change costs more work on a phone`);
  return out.sort((a, b) => (a.level === b.level ? 0 : a.level === 'first' ? -1 : 1));
}
