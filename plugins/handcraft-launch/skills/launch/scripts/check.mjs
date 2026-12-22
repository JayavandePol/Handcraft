#!/usr/bin/env node
/*
 * check.mjs: goes through a whole site, on disk or online, and lists what has to be
 * right before it goes live. Node 22, no packages.
 *
 *   node check.mjs <folder | https://address> [--old urls.txt|sitemap.xml] [--max 80] [--json] [--allow id,id]
 *
 * --old checks that every address of the old site still leads somewhere: one address per
 * line, or a saved sitemap. Exit code 1 when there is a FIX. Every id is explained in
 * references/site.md. To keep something on purpose: --allow <id>.
 */
import { existsSync, readFileSync } from 'node:fs';
import { openSite, crawl, get, follow, tags, text, decode } from './site.mjs';

const argv = process.argv.slice(2), opt = (k) => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : null);
const target = argv.find((a, i) => !a.startsWith('--') && !['--old', '--max', '--allow'].includes(argv[i - 1]));
if (!target) { console.error('Usage: node check.mjs <folder | https://address> [--old urls.txt] [--max 80] [--json] [--allow id,id]'); process.exit(2); }
const allow = new Set((opt('--allow') || '').split(',').filter(Boolean)), found = new Map();
const say = (level, id, msg, where) => { if (allow.has(id)) return; const k = `${level}|${id}|${msg}`; const f = found.get(k) || { level, id, msg, where: [] }; if (where && !f.where.includes(where)) f.where.push(where); found.set(k, f); };
const short = (s, n = 70) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

let site; try { site = await openSite(target); } catch (e) { console.error(e.message); process.exit(2); }
if (site.live) {
  const r = await follow(site.start);
  if (!r.status) { console.error(`Could not open ${site.start}: ${r.error}. In a cloud session the network may be closed: check the folder instead, or run Node with NODE_USE_ENV_PROXY=1 behind a proxy.`); process.exit(2); }
  if (new URL(r.url).origin !== site.origin) { site.origin = new URL(r.url).origin; site.start = r.url; }
}
const { pages, links, more, sitemap } = await crawl(site, Number(opt('--max') || 80));
if (!pages.length) { console.error(`No page found at ${target}.`); site.close(); process.exit(2); }

const meta = (p, k) => tags(p.html, 'meta').find((t) => (t.a.name || t.a.property || '').toLowerCase() === k)?.a.content?.trim();
const linkRel = (p, k) => tags(p.html, 'link').filter((t) => (t.a.rel || '').toLowerCase().split(/\s+/).includes(k));
const known = new Map(); const head = async (u) => { if (!known.has(u)) known.set(u, get(u, { method: 'HEAD', redirect: 'follow' }).then(async (r) => (r.status === 405 || r.status === 501 ? get(u, { redirect: 'follow' }) : r))); return known.get(u); };
const local = (u) => new URL(u).origin === site.origin;

/* ---- how big a picture is, from its first bytes ---- */
function pixels(b) {
  if (!b || b.length < 30) return null;
  if (b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b.toString('latin1', 0, 4) === 'RIFF') { const t = b.toString('latin1', 12, 16); if (t === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)]; if (t === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]; if (t === 'VP8L') { const n = b.readUInt32LE(21); return [1 + (n & 0x3fff), 1 + ((n >> 14) & 0x3fff)]; } }
  if (b[0] === 0xff && b[1] === 0xd8) for (let i = 2; i < b.length - 9;) { if (b[i] !== 0xff) { i++; continue; } const m = b[i + 1]; if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += m === 0xff ? 1 : 2 + (m === 0xd8 || (m >= 0xd0 && m <= 0xd9) ? 0 : b.readUInt16BE(i + 2)); }
  return null;
}

const titles = new Map(), descs = new Map(), hosts = new Map();
for (const p of pages) {
  const at = p.path, words = decode(text(p.body));
  /* ---- the head ---- */
  const title = decode(text(p.html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] || '')), desc = meta(p, 'description') || '', hidden = /noindex|none/i.test(`${meta(p, 'robots') || ''} ${p.headers.get('x-robots-tag') || ''}`);
  if (!title) say('FIX', 'title', 'No <title>.', at); else { if (/^(untitled|document|home|index|new page|react app|vite app|create next app|my site|just another wordpress site)\b[^a-z]*$/i.test(title)) say('FIX', 'title', `The title is still "${title}".`, at); else if (title.length > 65) say('LOOK', 'title', `Titles over 65 characters: search results cut them off.`, at); if (!hidden) titles.set(title, [...(titles.get(title) || []), at]); }
  if (!hidden) { if (!desc) say('FIX', 'description', 'No meta description: a search engine picks a sentence for you.', at); else { if (desc.length < 50 || desc.length > 170) say('LOOK', 'description', 'Descriptions shorter than 50 or longer than 170 characters.', at); descs.set(desc, [...(descs.get(desc) || []), at]); } }
  if (hidden) say(site.live && at === '/' ? 'FIX' : 'LOOK', 'noindex', at === '/' ? 'The home page tells search engines to stay away (noindex).' : 'Pages with noindex. Right for a thank-you page or a cart, wrong for the rest.', at);
  if (!/^\s*<!doctype html>/i.test(p.raw)) say('FIX', 'skeleton', 'No <!doctype html> at the top.', at);
  const lang = tags(p.html, 'html')[0]?.a.lang; if (!lang) say('FIX', 'lang', 'No lang on <html>: screen readers and translators guess the language.', at);
  if (!/<meta[^>]+charset/i.test(p.html) && !/charset/i.test(site.live ? p.headers.get('content-type') || '' : '')) say('FIX', 'skeleton', 'No <meta charset="utf-8">.', at);
  const vp = meta(p, 'viewport'); if (!vp) say('FIX', 'skeleton', 'No viewport: phones show the page zoomed out.', at); else if (/user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?\b/i.test(vp)) say('FIX', 'zoom', 'The viewport forbids zooming in.', at);
  const h1 = tags(p.body, 'h1').length; if (h1 !== 1) say('LOOK', 'h1', h1 ? 'More than one <h1>.' : 'No <h1>.', at);

  /* ---- sharing ---- */
  if (!hidden) {
    const og = meta(p, 'og:image');
    if (!meta(p, 'og:title')) say('LOOK', 'share', 'No og:title: apps fall back on the page title.', at);
    if (!og) say('FIX', 'share', 'No og:image: a shared link shows no picture.', at);
    else if (!/^https?:\/\//i.test(og)) say('FIX', 'share', `The og:image "${short(og, 50)}" is not a full address. Most apps then show nothing.`, at);
    else {
      const u = new URL(og), r = await (known.get('og ' + og) || known.set('og ' + og, get(site.live ? og : local(og) ? og : site.origin + u.pathname, { redirect: 'follow' })).get('og ' + og));
      if (r.status !== 200) say(site.live ? 'FIX' : 'LOOK', 'share', `The og:image ${short(og)} ${site.live ? `gives ${r.status || r.error}` : 'is not in this folder'}.`, at);
      else { const d = pixels(r.body); if (/svg/.test(r.headers.get('content-type') || '')) say('FIX', 'share', 'The og:image is an SVG: no app shows it. Use PNG or JPG.', at); else if (d && (d[0] < 1200 || Math.abs(d[0] / d[1] - 1.905) > 0.12)) say('LOOK', 'share', `The og:image is ${d[0]} × ${d[1]}; 1200 × 630 fits everywhere.`, at); }
    }
  }
  if (site.live && !hidden) {
    const c = linkRel(p, 'canonical')[0]?.a.href;
    if (!c) say('LOOK', 'canonical', 'No canonical address.', at); else { let x; try { x = new URL(c, p.url); } catch { /* below */ } if (!x || /localhost|127\.0\.0\.1|staging|\.local\b/i.test(x.host)) say('FIX', 'canonical', `The canonical points to ${short(c)}.`, at); else if (x.origin !== site.origin) say('LOOK', 'canonical', `The canonical points to another site: ${x.origin}.`, at); }
  }
  for (const m of p.html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try { const d = JSON.parse(m[1]), s = JSON.stringify(d); if (/example\.(com|org)|lorem|\[CHECK/i.test(s)) say('FIX', 'data', 'Structured data still holds example values.', at); if (!/"@type"/.test(s)) say('LOOK', 'data', 'Structured data without a @type.', at); const v = s.match(/"(ratingValue|reviewCount)"/); if (v && !/review|sterne|bewertung|beoordeling|avis|star|sterren/i.test(words)) say('FIX', 'data', 'Structured data gives a rating that the page does not show. Search engines punish that, and it may mislead.', at); }
    catch (e) { say('FIX', 'data', `Structured data that is not valid JSON: ${short(e.message, 60)}`, at); }
  }

  /* ---- leftovers ---- */
  for (const m of words.matchAll(/lorem ipsum|\[CHECK:?[^\]]{0,60}\]|\{\{\s*\w+[^}]{0,30}\}\}|\b(?:your|jouw|uw) (?:company|bedrijf|name) here\b|\bTODO\b|\[(?:your |uw |jouw )?(?:company|name|naam|address|adres|bedrijfsnaam|email|e-mail|firma|KVK[^\]]*)\]/gi)) say('FIX', 'leftover', `"${short(m[0], 50)}" is still on the page.`, at);
  for (const m of p.body.matchAll(/(?:https?:)?\/\/(localhost|127\.0\.0\.1|[\w.-]*\b(?:staging|\w+-dev)\.[\w.-]+|[\w-]+\.local)(?::\d+)?/gi)) if (!p.url.includes(m[1])) say('FIX', 'leftover', `An address from the workshop: ${m[0]}.`, at);
  for (const t of tags(p.body, 'a')) {
    const h = (t.a.href ?? '').trim(), label = short(decode(text(p.body.slice(t.end, p.body.indexOf('</a', t.end)))) || t.a['aria-label'] || '(no text)', 40);
    if (h === '#' || h === '' && 'href' in t.a || /^javascript:/i.test(h)) say('FIX', 'dead-link', `"${label}" goes nowhere (href="${short(h, 20)}").`, at);
    else if (/^mailto:/i.test(h)) { const a = decodeURIComponent(h.slice(7).split('?')[0]); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(a) && a) say('FIX', 'contact', `"${a}" is not an email address.`, at); else if (/@(example\.|domain\.|.*\.example$)/i.test(a)) say('FIX', 'contact', `${a} is an example address.`, at); }
    else if (/^tel:/i.test(h) && !/^tel:\+?[\d\s().-]{3,}$/i.test(decodeURIComponent(h))) say('FIX', 'contact', `"${h}" is not a phone number.`, at);
    else if (/^tel:0/i.test(h)) say('LOOK', 'contact', `${h} has no country code, so it fails from abroad.`, at);
    else if (h.startsWith('#') && h.length > 1) { const id = decodeURIComponent(h.slice(1)); if (id !== 'top' && !new RegExp(`\\b(?:id|name)\\s*=\\s*["']?${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["'\\s>]`).test(p.body)) say('LOOK', 'dead-link', `${h} is not on the page.`, at); }
  }

  /* ---- pictures and files ---- */
  for (const t of tags(p.body, 'img')) {
    const src = t.a.src || ''; if (!('alt' in t.a)) say('FIX', 'alt', `Pictures without alt.`, at);
    if (src && !src.startsWith('data:')) { let u; try { u = new URL(src, p.url).href; } catch { continue; } if (local(u)) { const r = await head(u), kb = Math.round((+r.headers.get('content-length') || 0) / 1024); if (r.status >= 400 || !r.status) say('FIX', 'missing-file', `${short(src)} gives ${r.status || r.error}.`, at); else if (kb > 600) say('LOOK', 'heavy', `${short(src, 50)} is ${kb} kB.`, at); } }
  }
  for (const [name, key] of [['script', 'src'], ['link', 'href'], ['iframe', 'src'], ['img', 'src'], ['source', 'src'], ['video', 'src']]) for (const t of tags(p.html, name)) {
    if (name === 'link' && !/stylesheet|icon|preload|modulepreload|manifest/i.test(t.a.rel || '')) continue; if (!t.a[key] || /^(data|blob|about):/i.test(t.a[key])) continue;
    let u; try { u = new URL(t.a[key], p.url); } catch { continue; }
    if (!local(u.href)) { if (u.protocol === 'http:') say('FIX', 'http', `${short(u.href)} is loaded over http: browsers block it on a secure page.`, at); const h = hosts.get(u.host) || new Set(); h.add(name); hosts.set(u.host, h); }
    else if (name !== 'img') { const r = await head(u.href); if (r.status >= 400 || !r.status) say('FIX', 'missing-file', `${short(t.a[key])} gives ${r.status || r.error}.`, at); }
  }

  /* ---- forms ---- */
  const labels = tags(p.body, 'label');
  for (const f of tags(p.body, 'form')) {
    const end = p.body.indexOf('</form', f.end), inner = p.body.slice(f.end, end < 0 ? undefined : end), act = f.a.action;
    if (!act && /type=["']?(email|tel)|<textarea/i.test(inner)) say('LOOK', 'form', 'A form without an action: a script has to send it. Send one yourself and see it arrive.', at);
    if (act && /^http:/i.test(act)) say('FIX', 'form', `A form sends to ${short(act, 50)} without https.`, at);
    if (/type=["']?password/i.test(inner) && (f.a.method || 'get').toLowerCase() === 'get' && act) say('FIX', 'form', 'A password form with method GET puts the password in the address.', at);
    for (const n of ['input', 'select', 'textarea']) for (const i of tags(inner, n)) {
      if (/^(hidden|submit|button|image|reset)$/i.test(i.a.type || '')) continue;
      const before = inner.slice(0, i.at), inLabel = before.lastIndexOf('<label') > before.lastIndexOf('</label');
      if (!inLabel && !i.a['aria-label'] && !i.a['aria-labelledby'] && !i.a.title && !labels.some((l) => l.a.for && l.a.for === i.a.id)) say('FIX', 'form', `A field without a label: ${short(i.a.name || i.a.id || i.a.placeholder || n, 40)}.`, at);
      if (/^checkbox$/i.test(i.a.type || '') && 'checked' in i.a) { const near = decode(text(inner.slice(Math.max(0, i.at - 200), i.end + 300))); if (/news|nieuws|updates|offers|aanbied|mailing|newsletter|angebote|werbung|offres|consent|toestemming|akkoord|agree|einwillig/i.test(near)) say('FIX', 'consent-box', 'A consent box that is already ticked.', at); }
    }
  }
}
for (const [map, id, what] of [[titles, 'title', 'title'], [descs, 'description', 'description']]) for (const [t, on] of map) if (on.length > 1) for (const w of on) say('LOOK', id, `The same ${what} on several pages: "${short(t, 50)}"`, w);

/* ---- links between pages ---- */
const inside = new Map(); for (const l of links) if (local(l.url)) { const u = l.url.split('#')[0]; inside.set(u, [...(inside.get(u) || []), l]); }
for (const [u, from] of inside) { const r = await head(u); if (r.status >= 400 || !r.status) for (const l of from) say('FIX', 'dead-link', `${short(l.href)} gives ${r.status || r.error}.`, l.from); }

/* ---- the site as a whole ---- */
const home = pages.find((p) => new URL(p.url).pathname === '/') || pages[0];
const icons = linkRel(home, 'icon'), fav = await head(site.origin + '/favicon.ico');
if (!icons.length && fav.status !== 200) say('FIX', 'icon', 'No favicon.'); if (!linkRel(home, 'apple-touch-icon').length) say('LOOK', 'icon', 'No apple-touch-icon: a phone\'s home screen gets a screenshot.');
if (!sitemap.robots) say('LOOK', 'robots', 'No robots.txt.'); else {
  const all = sitemap.robots.split(/(?=^\s*user-agent:)/gim).find((b) => /^\s*user-agent:\s*\*/im.test(b)); if (all && /^\s*disallow:\s*\/\s*$/im.test(all)) say(site.live ? 'FIX' : 'LOOK', 'robots', 'robots.txt keeps every search engine out (Disallow: /).');
  if (sitemap.found.length && !sitemap.named.length) say('LOOK', 'robots', 'robots.txt does not name the sitemap.');
}
if (!sitemap.found.length) { if (pages.length > 1) say('FIX', 'sitemap', 'No sitemap.'); } else {
  const inMap = new Set(sitemap.urls.map((u) => { try { return new URL(u).pathname.replace(/\/index\.html?$/, '/').replace(/\.html?$/, '').replace(/(.)\/$/, '$1'); } catch { say('FIX', 'sitemap', `Not a full address in the sitemap: ${short(u)}`); return ''; } }));
  if (sitemap.urls.some((u) => /localhost|127\.0\.0\.1|staging/i.test(u))) say('FIX', 'sitemap', 'The sitemap holds addresses from the workshop.');
  for (const p of pages) { const path = decodeURI(new URL(p.url).pathname).replace(/\/index\.html?$/, '/').replace(/\.html?$/, '').replace(/(.)\/$/, '$1'), no = /noindex/i.test(meta(p, 'robots') || ''); if (!no && !new URL(p.url).search && !inMap.has(path) && !inMap.has(encodeURI(path))) say('LOOK', 'sitemap', 'Pages that are not in the sitemap.', p.path); }
  for (const u of sitemap.urls.slice(0, 300)) { let x; try { x = new URL(u); } catch { continue; } const r = await get(site.origin + x.pathname + x.search, { method: 'HEAD' }); if (r.status >= 300 || !r.status) say('FIX', 'sitemap', `The sitemap names a page that gives ${r.status || r.error}.`, x.pathname); }
}
const lost = await get(`${site.origin}/this-page-does-not-exist-${Date.now()}`, { redirect: 'follow' });
if (lost.status === 200) say('FIX', '404', 'A page that does not exist answers 200 instead of 404.'); else if (!lost.body || text(lost.body.toString('utf8')).length < 30) say('FIX', '404', 'No page of your own for a wrong address (404).'); else if (!/<a\b/i.test(lost.body.toString('utf8'))) say('LOOK', '404', 'The 404 page has no link to go on.');

/* ---- the address itself ---- */
if (site.live) {
  const u = new URL(site.origin);
  if (u.protocol !== 'https:') say('FIX', 'https', 'The site is served without https.'); else if (!u.port) {
    const plain = await follow(`http://${u.host}/`); if (plain.status && !plain.url.startsWith('https:')) say('FIX', 'https', 'http:// does not go to https://.');
    const other = u.host.startsWith('www.') ? u.host.slice(4) : u.host.split('.').length === 2 ? `www.${u.host}` : null;
    if (other) { const r = await follow(`https://${other}/`); if (!r.status) say('FIX', 'www', `https://${other} does not answer (${r.error}).`); else if (new URL(r.url).host !== u.host) say('FIX', 'www', `${other} and ${u.host} both answer. One should lead to the other.`); }
    if (!home.headers.get('strict-transport-security')) say('LOOK', 'headers', 'No Strict-Transport-Security header.');
    if (!home.headers.get('x-content-type-options')) say('LOOK', 'headers', 'No X-Content-Type-Options: nosniff.');
  }
}

/* ---- the old site ---- */
const old = opt('--old'); let moved = null;
if (old) {
  if (!existsSync(old)) { console.error(`Not found: ${old}`); site.close(); process.exit(2); }
  const raw = readFileSync(old, 'utf8'), list = [...new Set((/<loc>/i.test(raw) ? [...raw.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)].map((m) => decode(m[1])) : raw.split(/\r?\n/)).map((s) => s.trim()).filter((s) => s && !s.startsWith('#')))]; moved = { total: list.length, ok: 0 };
  for (const o of list) {
    let x; try { x = new URL(o, site.origin); } catch { say('LOOK', 'moved', `Not an address: ${short(o)}`); continue; }
    const path = x.pathname + x.search, r = await follow(site.origin + path);
    if (r.status !== 200) say(site.live ? 'FIX' : 'LOOK', 'moved', site.live ? 'Old addresses that lead nowhere now.' : 'Old addresses that need a redirect (a folder cannot show redirects; check again when live).', path);
    else { moved.ok++; if (r.steps.length > 1) say('LOOK', 'moved', 'Old addresses that take more than one step.', path); if (r.steps.some((s) => s.status === 302 || s.status === 307)) say('LOOK', 'moved', 'Redirects marked as temporary (302). For good is 301 or 308.', path); if (r.steps.length && path !== '/' && new URL(r.url).pathname === '/') say('LOOK', 'moved', 'Old addresses that land on the home page. Send them to the page that replaced them.', path); }
  }
}
site.close();

/* ---- what the law step wants to know: only what is there, no verdict ---- */
const PAGES = { 'privacy': /privacy|datenschutz|confidentialit|données personnelles|gegevensbescherming/i, 'cookies': /cookie|traceurs/i, 'terms': /terms|voorwaarden|\bagb\b|geschäftsbedingungen|conditions générales|\bcgv\b/i, 'imprint or company details': /imprint|impressum|mentions légales|legal notice|colofon|bedrijfsgegevens/i, 'returns': /return|retour|withdraw|herroep|widerruf|rétractation|refund/i, 'accessibility': /accessib|toegankelijk|barrierefrei/i, 'complaints': /complaint|klacht|beschwerde|réclamation|médiat/i, 'contact': /contact|kontakt/i };
const facts = { links: {}, seen: [] };
for (const p of pages) for (const t of tags(p.body, 'a')) { const s = `${decode(text(p.body.slice(t.end, p.body.indexOf('</a', t.end))))} ${t.a.href || ''}`; for (const [k, re] of Object.entries(PAGES)) if (re.test(s)) facts.links[k] ??= t.a.href; }
const everything = pages.map((p) => decode(text(p.body))).join(' '), code = pages.map((p) => p.html).join(' ');
for (const [what, re, s] of [['prices', /(?:€|£|\$|CHF|EUR)\s?\d|\d\s?(?:€|EUR|euro)\b/, everything], ['a basket or checkout', /add to (?:cart|basket)|in (?:winkelwagen|winkelmand|mandje)|in den warenkorb|ajouter au panier|checkout|afrekenen|zur kasse|"@type":\s*"Offer"/i, everything + code], ['an email field', /<input[^>]+type=["']?email/i, code], ['a newsletter', /newsletter|nieuwsbrief|infolettre|mailing ?list/i, everything], ['an account or login', /type=["']?password/i, code], ['reviews', /\breviews?\b|beoordelingen|bewertungen|\bavis clients/i, everything], ['a subscription', /subscription|abonnement|\bAbo\b/i, everything], ['a chat', /chatbot|livechat|intercom|crisp\.chat|tawk\.to|zendesk|chat widget/i, code], ['video from another site', /youtube\.com|youtube-nocookie|player\.vimeo/i, code], ['a map from another site', /google\.com\/maps|maps\.googleapis|openstreetmap|mapbox/i, code], ['a numbered company or VAT detail', /\b(?:KVK|KBO|BCE|SIREN|SIRET|RCS|HRB|HRA|USt-?Id|VAT|BTW|TVA|company (?:no|number)|registered (?:in|number))\b/i, everything]]) if (re.test(s)) facts.seen.push(what);

const list = [...found.values()].sort((a, b) => (a.level === b.level ? b.where.length - a.where.length : a.level === 'FIX' ? -1 : 1)), fixes = list.filter((f) => f.level === 'FIX').length;
if (argv.includes('--json')) console.log(JSON.stringify({ target, live: site.live, pages: pages.map((p) => p.path), findings: list, otherHosts: Object.fromEntries([...hosts].map(([h, s]) => [h, [...s]])), facts, moved }, null, 2));
else {
  for (const f of list) console.log(`${f.level.padEnd(5)} ${f.id.padEnd(13)} ${f.msg}${f.where.length ? `  [${f.where.slice(0, 3).join(', ')}${f.where.length > 3 ? ` and ${f.where.length - 3} more` : ''}]` : ''}`);
  console.log(`\n${pages.length} page${pages.length > 1 ? 's' : ''}${more ? ` read, at least ${more} more not read (--max)` : ''}. ${fixes} to fix, ${list.length - fixes} to look at.`);
  if (moved) console.log(`Old addresses: ${moved.ok} of ${moved.total} lead to a page.`);
  console.log(`\nFor the law step (what is there, not whether it is right)`);
  console.log(`  Loads from others:  ${[...hosts.keys()].join(', ') || 'nothing in the HTML'}`);
  console.log(`  Links to:           ${Object.entries(facts.links).map(([k, v]) => `${k} (${short(v, 40)})`).join(', ') || 'no legal page at all'}`);
  console.log(`  On the pages:       ${facts.seen.join(', ') || 'nothing that sells, asks or signs up'}`);
}
process.exitCode = fixes ? 1 : 0;
