#!/usr/bin/env node
/*
 * care.mjs: looks after websites that are live. It only looks. It changes nothing on a site, sends no
 * form and no mail. Node 22, and for a full check an installed Chrome, Edge or Chromium. No packages.
 *
 *   node care.mjs setup            checks care.json, puts the tools and RUN.md in the folder, says what to allow
 *   node care.mjs check [site…]    a short check: does it open, are the important things there, domain and mail
 *   node care.mjs check --full     everything: all pages, links, pictures, speed, what changed, what got old
 *   node care.mjs check --due      for a schedule: full once a month, short otherwise, and says which report is due
 *   node care.mjs status           what is open now
 *   node care.mjs quiet <site> <id> [--until 2027-01-31] --why "…"    known and fine: do not mention it again
 *   options: --dir care (the folder with care.json), --max 60 (pages)
 *
 * What it keeps, per site: log.jsonl (one line per check), open.json (every problem, from first seen to
 * solved), last.json (what the site said last time) and pictures. Nothing secret goes in there.
 *
 * Exit code: 0 nothing new, 1 something new that needs somebody, 2 the check itself could not be done.
 */
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn, spawnSync } from 'node:child_process';
import { browser, wait } from './browser.mjs';
import { say, known } from './words.mjs';
import { LEVEL, days, json, log, logs, open, pick, save, settle, today, where } from './store.mjs';

if ((process.env.HTTPS_PROXY || process.env.https_proxy) && !process.env.NODE_USE_ENV_PROXY) process.exit(spawnSync(process.execPath, ['--disable-warning=UNDICI-EHPA', ...process.argv.slice(1)], { stdio: 'inherit', env: { ...process.env, NODE_USE_ENV_PROXY: '1' } }).status ?? 2);

const argv = process.argv.slice(2), opt = (n, d) => { const i = argv.indexOf(`--${n}`); return i < 0 ? d : argv[i + 1]; }, flag = (n) => argv.includes(`--${n}`);
const [cmd, ...rest] = argv.filter((a, i) => !a.startsWith('--') && !/^--(dir|max|until|why)$/.test(argv[i - 1] || '')), here = dirname(fileURLToPath(import.meta.url));
if (!['setup', 'check', 'status', 'quiet'].includes(cmd)) { console.error('Usage: node care.mjs setup | check [site] [--full | --due] | status | quiet <site> <id> --why "…"   [--dir care]'); process.exit(2); }
const C = open(opt('dir', 'care')), lang = (C.lang || 'en').slice(0, 2), T = (o) => say(o.kind, o.data, lang, C.words), short = (u, base) => { try { const x = new URL(u, base); return x.origin === new URL(base).origin ? decodeURI(x.pathname) + x.search : x.href; } catch { return u; } };

/* ================================================================ setup, status, quiet */
if (cmd === 'setup') {
  const tools = join(C.home, 'tools'), rel = relative(process.cwd(), C.home).split('\\').join('/') || 'care', files = ['care', 'store', 'words', 'domain', 'browser', 'updates', 'figures', 'report'].map((f) => `${f}.mjs`);
  if (resolve(here) !== resolve(tools, 'scripts')) { mkdirSync(join(tools, 'scripts'), { recursive: true }); copyFileSync(join(here, '../references/report.md'), join(tools, 'REPORT.md')); for (const f of files) copyFileSync(join(here, f), join(tools, 'scripts', f)); cpSync(join(here, '../kit'), join(tools, 'kit'), { recursive: true }); }
  writeFileSync(join(C.home, '.gitignore'), '.work/\n'); for (const s of C.sites) mkdirSync(where(C, s), { recursive: true });
  const run = readFileSync(join(here, '../kit/RUN.md'), 'utf8').replaceAll('{{dir}}', rel).replaceAll('{{branch}}', C.branch || 'main').replaceAll('{{lang}}', { nl: 'Dutch', de: 'German', en: 'English' }[lang] || C.lang).replace('{{keep}}', C.how === 'claude' ? 'yes' : C.how === 'desktop' && C.git ? 'yes' : 'no'); writeFileSync(join(C.home, 'RUN.md'), run);
  /* minutes away from the whole hour: that is when everybody runs */
  const seed = [...C.sites.map((s) => s.id).join('')].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7), min = 7 + (seed % 46), cron = { daily: `${min} 5 * * *`, weekly: `${min} 5 * * 1`, monthly: `${min} 5 1 * *` }[C.often];
  if (C.how === 'github') { if (!cron) { console.error('GitHub needs a rhythm: "often" is daily, weekly or monthly.'); process.exit(2); } const wf = resolve(C.home, '..', '.github/workflows/site-care.yml'); mkdirSync(dirname(wf), { recursive: true }); writeFileSync(wf, readFileSync(join(here, '../kit/site-care.yml'), 'utf8').replaceAll('{{dir}}', rel).replace('{{cron}}', cron)); console.log(`wrote ${relative(process.cwd(), wf)}`); }
  const hosts = [...new Set([...C.sites.flatMap((s) => { const h = new URL(s.address).hostname; return [h, h.startsWith('www.') ? h.slice(4) : `www.${h}`]; }), 'dns.google', 'cloudflare-dns.com', 'rdap.org', ...(C.sites.some((s) => s.access?.platform === 'wordpress') ? ['api.wordpress.org'] : []), ...(C.sites.some((s) => s.access?.figures === 'key') ? ['oauth2.googleapis.com', 'www.googleapis.com'] : [])])];
  console.log(`The folder is ready: ${rel}/ with ${C.sites.length} site${C.sites.length > 1 ? 's' : ''}, tools and RUN.md.${known(lang) || C.words ? '' : ` There are no words for "${lang}" yet: put them in care.json under "words", see references/setup.md.`}`);
  if (C.how === 'claude') console.log(`\nA scheduled task runs in the cloud, on a fresh copy of this repository. Allow these addresses in its network settings, one per line:\n${hosts.join('\n')}`);
  if (C.how !== 'asked') console.log(`\nWhen (UTC): ${cron || '-'}\nWhat it is asked: Read ${rel}/RUN.md and do exactly what it says.${C.how === 'claude' ? ` You may push the folder ${rel} to ${C.branch || 'main'}.` : ''}`);
  console.log(`\nNext, the starting point: node ${rel}/tools/scripts/care.mjs check --full --dir ${rel}`); process.exit(0);
}
if (cmd === 'status') {
  for (const s of pick(C, rest)) { const L = logs(where(C, s)), O = json(join(where(C, s), 'open.json'), []).filter((o) => !o.solved), last = L.at(-1); console.log(`\n${s.name}  ${s.address}\n  ${last ? `last looked at ${last.date}${last.full ? ', in full' : ''}, ${L.length} times in all` : 'not looked at yet'}`); for (const o of O.sort((a, b) => LEVEL[a.level] - LEVEL[b.level])) console.log(`  ${o.quiet && (!o.quiet.until || o.quiet.until >= today()) ? 'quiet' : o.level.padEnd(5)} ${T(o)}  (since ${o.first}, id ${o.id})${o.quiet ? `  ${o.quiet.why}` : ''}`); if (last && !O.length) console.log('  nothing open'); }
  process.exit(0);
}
if (cmd === 'quiet') {
  const [site, id] = rest, why = opt('why'), until = opt('until'); if (!site || !id || !why) { console.error('Usage: node care.mjs quiet <site> <id> --why "who said it is fine" [--until 2027-01-31]'); process.exit(2); } if (until && !/^\d{4}-\d\d-\d\d$/.test(until)) { console.error('--until is a date: 2027-01-31'); process.exit(2); }
  const f = join(where(C, pick(C, [site])[0]), 'open.json'), L = json(f, []), o = L.find((x) => x.id === id && !x.solved); if (!o) { console.error(`Nothing open with id "${id}". See: node care.mjs status ${site}`); process.exit(2); } o.quiet = { why, ...(until ? { until } : {}), since: today() }; save(f, L); console.log(`Quiet${until ? ` until ${until}` : ''}: ${T(o)}`); process.exit(0);
}

/* ================================================================ the web */
async function get(url, { method = 'GET', ms = 20000 } = {}) {
  let to = url; const hops = [], t0 = Date.now();
  for (let i = 0; i < 8; i++) {
    try {
      const r = await fetch(to, { method, redirect: 'manual', headers: { 'user-agent': 'Mozilla/5.0 (compatible; site-care)', accept: 'text/html,*/*' }, signal: AbortSignal.timeout(ms) });
      if (r.headers.get('x-deny-reason') || r.headers.get('x-proxy-error')) return { status: 0, blocked: true, body: '', url: to, hops };
      const l = r.headers.get('location'); if (r.status >= 300 && r.status < 400 && l) { await r.body?.cancel(); hops.push(r.status); to = new URL(l, to).href; continue; }
      const type = r.headers.get('content-type') || '', want = method === 'GET' && /html|xml|text/.test(type); let body = ''; if (want) { const raw = Buffer.from(await r.arrayBuffer()); body = (raw[0] === 0x1f && raw[1] === 0x8b ? (await import('node:zlib')).gunzipSync(raw) : raw).toString('utf8'); } else await r.body?.cancel();
      return { status: r.status, url: to, hops, body, type, ms: Date.now() - t0, robots: r.headers.get('x-robots-tag') || '' };
    } catch (e) { const all = []; for (let c = e; c; c = c.cause) all.push(`${c.code || ''} ${c.name} ${c.message}`); const s = all.join(' | '), p = s.match(/Proxy response \((\d+)\)/)?.[1]; return { status: 0, body: '', url: to, hops, blocked: p === '403' || p === '407' || (/ENOTFOUND|EAI_AGAIN/.test(s) && /^http:/.test(to) && !!(process.env.HTTPS_PROXY || process.env.https_proxy) && !(process.env.HTTP_PROXY || process.env.http_proxy)), proxied: !!p, why: /ENOTFOUND|EAI_AGAIN/.test(s) ? 'ENOTFOUND' : /ECONNREFUSED/.test(s) ? 'ECONNREFUSED' : /Timeout|TIMEDOUT/i.test(s) ? 'timeout' : /CERT|SSL|TLS|self.signed/i.test(s) ? s.match(/[A-Z_]*(?:CERT|SSL|TLS)[A-Z_]*/)?.[0] || 'certificate' : p ? `proxy ${p}` : /SOCKET|ECONNRESET|other side closed|EPIPE/i.test(s) ? 'closed' : 'noanswer' }; }
  }
  return { status: 310, url: to, hops, body: '', why: 'redirects without end' };
}
const pool = async (list, n, f) => { let i = 0; await Promise.all(Array.from({ length: Math.min(n, list.length) }, async () => { while (i < list.length) await f(list[i++]); })); };
let net; const online = () => (net ||= (async () => { for (const u of (process.env.CARE_CONTROL || 'https://dns.google/resolve?name=example.com,https://cloudflare-dns.com/,https://api.github.com/').split(',')) { const r = await get(u, { method: 'HEAD', ms: 8000 }); if (r.status) return true; } return false; })());

/* does this name exist at all? Asked in public, because the computer itself can be wrong about it */
const names = {}, nowhere = (host) => (names[host] ||= (async () => { for (const u of ['https://dns.google/resolve', 'https://cloudflare-dns.com/dns-query']) { try { const r = await fetch(`${u}?name=${host}&type=A`, { headers: { accept: 'application/dns-json' }, signal: AbortSignal.timeout(8000) }); if (r.ok) return (await r.json()).Status === 3; } catch { /* the next one */ } } return false; })());

/* ================================================================ reading a page */
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', euro: '€', copy: '©', eacute: 'é', euml: 'ë', iuml: 'ï', ouml: 'ö', uuml: 'ü', auml: 'ä', szlig: 'ß', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', ndash: '–', mdash: '—', hellip: '…', middot: '·', bull: '•', pound: '£' };
const plain = (s) => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&(\w+);/g, (m, n) => NAMED[n] ?? NAMED[n.toLowerCase()] ?? m).replace(/[\s\u00a0]+/g, ' ').trim();
const attr = (tag, n) => { const m = tag.match(new RegExp(`\\s${n}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i')); return m ? plain(m[1] ?? m[2] ?? m[3]) : null; };
const PRICE = /(?:[€$£]\s?\d[\d.,]*(?:-)?|\b\d[\d.,]*\s?(?:€|EUR\b|USD\b))/g, IBAN = /\b[A-Z]{2}\d{2}(?:\s?[A-Z0-9]{4}){3,7}(?:\s?[A-Z0-9]{1,3})?\b/g, MAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g;
const EVIL = /\b(viagra|cialis|levitra|casino\w*|slot ?gacor|judi online|togel|porn\w*|xxx|payday loans?|replica (?:watches|rolex)|essay writing service|crypto giveaway|betting tips)\b/gi;
function read(html, url) {
  const tags = (n) => html.match(new RegExp(`<${n}\\b[^>]*>`, 'gi')) || [], meta = (n) => attr(tags('meta').find((t) => (attr(t, 'name') || attr(t, 'property') || '').toLowerCase() === n) || '', 'content') || '', abs = (u) => { try { return new URL(u, url).href.split('#')[0]; } catch { return null; } };
  const bare = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|noscript|template|svg|head)\b[\s\S]*?<\/\1>/gi, ' ');
  const lines = bare.replace(/<(?:\/?(?:p|div|section|article|header|footer|main|nav|aside|li|ul|ol|h[1-6]|tr|td|th|table|form|label|button|option|figure|figcaption|dt|dd|blockquote|address|summary|details)|br|hr)\b[^>]*>/gi, '\n').replace(/<[^>]+>/g, '').split('\n').map(plain).filter((l) => l.length > 1), text = lines.join('\n');
  return { title: plain(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || ''), description: meta('description'), noindex: /noindex/i.test(meta('robots')), forms: tags('form').length, lines, thin: text.length < 80 && /<script/i.test(html),
    mails: [...new Set([...(text.match(MAIL) || []), ...tags('a').map((t) => attr(t, 'href') || '').filter((h) => /^mailto:/i.test(h)).map((h) => h.slice(7).split('?')[0])].map((m) => m.toLowerCase()))].filter(Boolean).sort(), phones: [...new Set(tags('a').map((t) => attr(t, 'href') || '').filter((h) => /^tel:/i.test(h)).map((h) => decodeURIComponent(h.slice(4)).replace(/[^\d+]/g, '')))].filter(Boolean).sort(), ibans: [...new Set((text.match(IBAN) || []).map((x) => x.replace(/\s/g, '')).filter((x) => x.length > 14 && x.length < 35 && iban(x)))],
    evil: [...new Set((bare.replace(/<[^>]+>/g, ' ').match(EVIL) || []).map((x) => x.toLowerCase()))],
    links: [...new Set(tags('a').map((t) => attr(t, 'href')).filter((h) => h && !/^(mailto|tel|javascript|data|sms|whatsapp):/i.test(h)).map(abs).filter((h) => /^https?:/.test(h || '')))], files: [...new Set([...tags('img').map((t) => attr(t, 'src')), ...tags('link').filter((t) => /stylesheet|icon/i.test(attr(t, 'rel') || '')).map((t) => attr(t, 'href')), ...tags('script').map((t) => attr(t, 'src'))].filter((h) => h && !/^data:/.test(h)).map(abs).filter((h) => /^https?:/.test(h || '')))] };
}
function iban(x) { let r = 0; for (const c of (x.slice(4) + x.slice(0, 4)).replace(/[A-Z]/g, (l) => l.charCodeAt(0) - 55)) r = (r * 10 + +c) % 97; return r === 1; }
const flat = (s) => String(s).toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim();

/* ---- what gets old by itself ---- */
const MONTH = { jan: 1, feb: 2, mrt: 3, maa: 3, mar: 3, mär: 3, apr: 4, mei: 5, may: 5, mai: 5, jun: 6, jul: 7, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, dec: 12, dez: 12 }, NAMES = '(jan(?:uar[iy]?|\\.)?|feb(?:ruar[iy]?|\\.)?|mrt\\.?|maart|mar(?:ch|\\.)?|märz|apr(?:il|\\.)?|mei|may|mai|jun[ie]?\\.?|jul[iy]?\\.?|aug(?:ust(?:us)?|\\.)?|sep(?:t(?:ember|\\.)?|\\.)?|okt(?:ober|\\.)?|oct(?:ober|\\.)?|nov(?:ember|\\.)?|dec(?:ember|\\.)?|dez(?:ember|\\.)?)';
const ENDS = /\b(t\/m|tot(?: en met)?|until|till|through|ends?|bis(?: zum)?|gesloten|vakantie\w*|closed|holidays?|geschlossen|urlaub|betriebsferien|actie|aanbieding\w*|korting\w*|sale|offer|discount|angebot\w*|rabatt|aanmelden|inschrijven|schrijf je in|register|sign up|anmelde\w*|open dag|open day|tag der offenen tür|workshop|evenement|event|veranstaltung|deadline|alleen in|only in|nur im|feestdagen|kerst\w*|christmas|weihnacht\w*|easter|pasen|ostern)\b/i;
function past(line, day) {
  if (line.length > 260 || !ENDS.test(line)) return null; const Y = +day.slice(0, 4), out = [], iso = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  for (const m of line.matchAll(/\b(\d{4})-(\d\d)-(\d\d)\b/g)) out.push(iso(+m[1], +m[2], +m[3])); for (const m of line.matchAll(/\b(\d{1,2})[-/.](\d{1,2})[-/.](20\d\d)\b/g)) if (+m[2] < 13) out.push(iso(+m[3], +m[2], +m[1]));
  const add = (d, mon, y) => { const M = MONTH[mon.toLowerCase().slice(0, 3)]; if (!M || +d > 31) return; if (y) return out.push(iso(+y, M, +d)); /* no year: the nearest one, and only when that is clearly behind us */ const c = [Y - 1, Y, Y + 1].map((yy) => iso(yy, M, +d)).sort((a, b) => Math.abs(days(a, day)) - Math.abs(days(b, day)))[0]; out.push(c); };
  for (const m of line.matchAll(new RegExp(`\\b(\\d{1,2})(?:e|de|ste|th|st|nd|rd|\\.)?\\s+${NAMES}(?:,?\\s+(20\\d\\d))?(?![\\p{L}\\d])`, 'giu'))) add(m[1], m[2], m[3]); for (const m of line.matchAll(new RegExp(`(?<![\\p{L}])${NAMES}\\s+(\\d{1,2})(?:th|st|nd|rd)?(?:,?\\s+(20\\d\\d))?(?![\\p{L}\\d])`, 'giu'))) add(m[2], m[1], m[3]);
  if (!out.length) return null; const last = out.sort().at(-1); return days(last, day) > 2 ? last : null; // the last date in the line counts: "from 1 to 15 August"
}

/* ================================================================ one site */
async function check(s, full) {
  const dir = where(C, s), day = today(), L = logs(dir), before = json(join(dir, 'last.json')), found = [], blind = new Set(), refused = new Set(), changes = [], watch = (w) => C.watch.includes(w), work = join(C.home, '.work', s.id); mkdirSync(work, { recursive: true });
  const put = (kind, level, key, data) => { const id = `${kind}-${[...`${kind}|${key}`].reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0, 11).toString(36)}`; if (!found.some((f) => f.id === id)) found.push({ id, kind, level, data }); }, change = (kind, data, more = {}) => changes.push({ kind, data, ...more });
  const entry = { date: day, full, seen: true }, end = (state) => ({ s, dir, found, changes, entry, blind, before, state, ...settle(dir, found, (o) => state === 'seen' && !refused.has(o.data.page) && !blind.has(o.kind) && !blind.has(`${o.kind}:${o.data.id || o.data.page || ''}`) && (full || !FULL.has(o.kind)) && !OTHER.has(o.kind)) });

  /* does it open? Three times before anybody is woken, and only when this computer is online itself */
  let home; for (const pause of [0, 4000, 15000]) { if (pause) await wait(process.env.CARE_FAST ? 50 : pause); home = await get(s.address); if (home.blocked || (home.status && home.status < 500) || [401, 403, 429].includes(home.status)) break; }
  if (home.blocked) { entry.seen = false; entry.why = 'this computer may not go there'; return end('blind'); }
  if (!home.status || home.status >= 400) {
    if ([401, 403, 429].includes(home.status) || (home.status === 503 && /captcha|challenge|cloudflare/i.test(home.body))) { entry.seen = false; entry.why = `keeps programs out (${home.status})`; if (L.some((l) => l.seen)) { put('wall', 'know', s.id, { status: home.status }); const r = end('wall'); return r; } return end('blind'); }
    if (!home.status && (home.proxied || !(await online()))) { entry.seen = false; entry.why = 'no way to tell the site from this computer’s own connection'; return end('blind'); }
    put('down', 'now', s.id, { why: home.status || home.why }); entry.open = false; return end('down');
  }
  entry.open = true; entry.ms = home.ms; const root = new URL(home.url), origin = root.origin, bareHost = (h) => h.replace(/^www\./, '');
  if (bareHost(root.hostname) !== bareHost(new URL(s.address).hostname)) put('moved', 'now', s.id, { to: root.hostname });

  /* the important pages, every time */
  const key = [...new Set([home.url, ...(s.key || []).map((p) => new URL(p, home.url).href)])], pages = {}, name = (u) => short(u, home.url);
  const take = (u, r) => { const p = { ...read(r.body, r.url), url: r.url, status: r.status }; p.noindex ||= /noindex/i.test(r.robots || ''); pages[name(u)] = p; return p; };
  take(home.url, home); await pool(key.filter((u) => u !== home.url), 3, async (u) => { let r = await get(u); if (r.status >= 500 || (!r.status && !r.blocked)) { await wait(process.env.CARE_FAST ? 50 : 4000); r = await get(u); } if (r.blocked || !r.status || [401, 403, 429].includes(r.status)) return refused.add(name(u)); take(u, r); });

  const alive = new Set(before?.alive || []), moving = (a, z) => { for (const l of [...a].filter((x) => !z.has(x)).concat([...z].filter((x) => !a.has(x)))) alive.add(l.replace(/\d+/g, '#')); };

  /* the browser: for a full check, and to be sure before saying that something is gone */
  let b = null, noBrowser = null; const chrome = async () => { if (b || noBrowser) return b; try { b = await browser(); } catch (e) { noBrowser = e.message; } return b; };
  const seenBy = async (u) => { const br = await chrome(); if (!br) return null; await br.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false }); const bad = await br.goto(u, 2500); if (bad) return null; return br.run(() => ({ text: document.body.innerText, forms: document.querySelectorAll('form').length })); };
  try {
    for (const m of s.must || []) { const u = new URL(m.page || '/', home.url).href, p = pages[name(u)], label = name(u); if (refused.has(label)) { blind.add(`must:${label}`); continue; } if (p?.status < 400 && flat(p.lines.join(' ')).includes(flat(m.text))) continue; if (p && p.status >= 400) continue; const v = await seenBy(u); if (!v) blind.add('must'); else if (!flat(v.text).includes(flat(m.text))) put('must', 'now', `${label}|${m.text}`, { page: label, text: m.text }); }
    for (const [n, p] of Object.entries(pages)) {
      const o = before?.pages?.[n]; if (p.status >= 400) { if (n !== name(home.url)) put('gone', 'now', n, { page: n, status: p.status }); continue; }
      const evil = p.evil.filter((w) => !(before?.firstEvil || []).includes(w)); if (evil.length && before) put('hacked', 'now', n, { page: n, words: evil.join(', ') });
      if (o?.status < 400) {
        const iv = p.ibans.filter((x) => !o.ibans.includes(x)); if (iv.length && o.ibans.length) put('iban', 'now', `${n}|${iv}`, { page: n, now: iv.join(', '), was: o.ibans.join(', ') });
        for (const k of ['mails', 'phones']) { const gone = o[k].filter((x) => !p[k].includes(x)), extra = p[k].filter((x) => !o[k].includes(x)); if (gone.length && !p.thin) put('contact', 'soon', `${n}|${gone}`, { page: n, gone: gone.join(', '), now: extra.join(', ') }); }
        if (o.forms && !p.forms) { const v = await seenBy(p.url); if (!v) blind.add('form'); else if (!v.forms) put('form', 'now', n, { page: n }); }
        if (p.noindex && !o.noindex) put('hidden', 'now', n, { page: n });
      } else if (p.noindex && n === name(home.url)) put('hidden', 'now', n, { page: n });
    }

    /* ---- everything else, for a full check ---- */
    if (full) {
      const max = Number(opt('max', s.max || 60)), cleaned = (u) => { try { const x = new URL(u); x.hash = ''; return x.href; } catch { return null; } }, own = (u) => { try { return new URL(u).origin === origin; } catch { return false; } }, skip = /\.(pdf|jpe?g|png|webp|gif|svg|zip|docx?|xlsx?|mp4|ics)$|logout|uitlog|abmeld|add-to-cart|\/cart\b|\/checkout\b|\/wp-admin|\/wp-json|[?&](?:replytocom|orderby|sort|filter|add)/i;
      const maps = [], queue = []; for (const u of [`${origin}/sitemap.xml`, `${origin}/sitemap_index.xml`, `${origin}/wp-sitemap.xml`]) { const r = await get(u); if (r.status === 200 && /<(urlset|sitemapindex)\b/i.test(r.body)) { const locs = (x) => [...x.matchAll(/<loc>\s*(?:<!\[CDATA\[)?\s*([^<\]]+?)\s*(?:\]\]>)?\s*<\/loc>/gi)].map((m) => plain(m[1])); if (/<sitemapindex\b/i.test(r.body)) for (const m of locs(r.body).slice(0, 8)) { const q = await get(m); maps.push(...locs(q.body)); } else maps.push(...locs(r.body)); break; } }
      const known2 = new Set(key.map(cleaned)), push = (u) => { u = cleaned(u); if (u && own(u) && !known2.has(u) && !skip.test(u)) { known2.add(u); queue.push(u); } }; for (const p of Object.values(pages)) p.links.forEach(push); for (const o of Object.keys(before?.pages || {})) push(new URL(o, home.url).href); maps.slice(0, max).forEach(push);
      while (queue.length && Object.keys(pages).length < max) await pool(queue.splice(0, Math.min(12, max - Object.keys(pages).length)), 4, async (u) => { let r = await get(u); if (r.status >= 500 || (!r.status && !r.blocked)) { await wait(1500); r = await get(u); } if (!r.status || [401, 403, 429].includes(r.status)) return refused.add(name(u)); if (r.type && !/html/.test(r.type)) return; if (r.url !== u && own(r.url) && pages[name(r.url)]) { pages[name(u)] = { status: 200, to: name(r.url), url: r.url, lines: [], links: [], files: [], mails: [], phones: [], ibans: [], evil: [], title: '', description: '', forms: 0 }; return; } take(u, r).links.forEach(push); });
      entry.pages = Object.values(pages).filter((p) => p.status < 400 && !p.to).length; entry.cut = queue.length; if (queue.length) { blind.add('gone'); }

      /* links and files that lead nowhere: tried twice before it is said */
      const from = new Map(), files = new Map(); for (const [n, p] of Object.entries(pages)) { for (const l of p.links) if (!from.has(l)) from.set(l, n); for (const f of p.files) if (!files.has(f)) files.set(f, n); }
      const dead = async (u) => { for (let i = 0; i < 2; i++) { let r = await get(u, { method: 'HEAD', ms: 12000 }); if (r.blocked) return (await nowhere(new URL(u).hostname)) ? 'ENOTFOUND' : null; if ([400, 403, 404, 405, 406, 410, 500, 501, 503].includes(r.status)) r = await get(u, { ms: 12000 }); if (![404, 410].includes(r.status) && !(!r.status && await nowhere(new URL(u).hostname))) return null; if (i) return r.status || r.why; await wait(300); } };
      if (watch('works')) {
        for (const [n, p] of Object.entries(pages)) if ([404, 410].includes(p.status) && from.has(new URL(n, home.url).href)) put('link', 'soon', n, { page: from.get(new URL(n, home.url).href), to: n });
        const rest2 = [...from].filter(([u]) => !pages[name(u)] && !/logout|uitlog|abmeld|add-to-cart/i.test(u)), o1 = rest2.filter(([u]) => own(u)).slice(0, 150), o2 = rest2.filter(([u]) => !own(u)).slice(0, 80); if (rest2.length > o1.length + o2.length) entry.untried = rest2.length - o1.length - o2.length;
        await pool([...o1, ...o2], 6, async ([u, n]) => { const d = await dead(u); if (d) put(own(u) ? 'link' : 'outlink', own(u) ? 'soon' : 'know', name(u), { page: n, to: name(u) }); });
        await pool([...files].filter(([u]) => own(u) || /cdn|static|media|img/.test(u)).slice(0, 200), 6, async ([u, n]) => { const d = await dead(u); if (d) put('file', 'soon', u.split('?')[0], { page: n, to: short(u.split('?')[0], home.url) }); });
      }
      for (const [n, p] of Object.entries(pages)) { const o = before?.pages?.[n]; if (o && o.status < 400 && p.status >= 400 && !key.includes(p.url)) put('gone', 'soon', n, { page: n, status: p.status }); if (o && o.status < 400 && !o.noindex && p.noindex) put('hidden', 'now', n, { page: n }); const evil = (p.evil || []).filter((w) => !(before?.firstEvil || []).includes(w)); if (before && evil.length) put('hacked', 'now', n, { page: n, words: evil.join(', ') }); }

      /* what is different between two visits a moment apart is alive, a counter or a quote of the day: remembered for good */
      for (const u of key.slice(0, 6)) { const p = pages[name(u)]; if (!p || p.status >= 400) continue; for (let i = 0; i < 3; i++) { const q = await get(p.url); if (q.status === 200) moving(new Set(p.lines), new Set(read(q.body, p.url).lines)); } }

      /* what changed since the last full check */
      if (before && watch('changes')) {
        const added = Object.keys(pages).filter((n) => !before.pages[n] && pages[n].status < 400 && !pages[n].to), cutBefore = before.cut; if (added.length > 25 && !cutBefore) put('manynew', 'now', day, { n: added.length, page: added[0] }); else if (!cutBefore) for (const n of added.slice(0, 25)) change('newpage', { page: n, title: pages[n].title });
        const ign = (s.ignore || []).map((r) => new RegExp(r, 'i')), diff = {}, tally = new Map();
        for (const [n, p] of Object.entries(pages)) { const o = before.pages[n]; if (!o || o.status >= 400 || p.status >= 400 || p.to || o.to) continue; if (o.title !== p.title) change('title', { page: n, was: o.title, now: p.title }); if (p.thin || o.thin) continue; if (o.lines.join('\n') === p.lines.join('\n')) continue; /* asked twice: what differs between two visits is alive, not changed */ const r2 = await get(p.url), again = new Set(read(r2.body, p.url).lines), now = new Set(p.lines), old = new Set(o.lines), _ = moving(now, again); const okLine = (l) => !alive.has(l.replace(/\d+/g, '#')) && !ign.some((r) => r.test(l)); const d = { gone: [...old].filter((l) => !now.has(l) && okLine(l)), added: [...now].filter((l) => !old.has(l) && okLine(l)) }; if (d.gone.length || d.added.length) { diff[n] = d; for (const l of [...d.gone.map((x) => `-${x}`), ...d.added.map((x) => `+${x}`)]) tally.set(l, (tally.get(l) || 0) + 1); } }
        const N = Object.keys(diff).length, common = new Set([...tally].filter(([, k]) => N > 3 && k > N * 0.6).map(([l]) => l)); if (common.size) change('everywhere', { n: N }, { gone: [...common].filter((l) => l[0] === '-').map((l) => l.slice(1)).slice(0, 8), added: [...common].filter((l) => l[0] === '+').map((l) => l.slice(1)).slice(0, 8) });
        for (const [n, d] of Object.entries(diff)) { let gone = d.gone.filter((l) => !common.has(`-${l}`)), extra = d.added.filter((l) => !common.has(`+${l}`)); const pr = (l) => l.match(PRICE), bare = (l) => l.replace(PRICE, '#'); for (const g of [...gone]) if (pr(g)) { const a = extra.find((x) => pr(x) && (bare(x) === bare(g) && bare(g).length > 2 || gone.length === 1 && extra.length === 1)); if (a) { change('price', { page: n, was: pr(g).join(' '), now: pr(a).join(' '), line: a.slice(0, 140) }); gone = gone.filter((x) => x !== g); extra = extra.filter((x) => x !== a); } } if (gone.length || extra.length) change('text', { page: n }, { gone: gone.slice(0, 12), added: extra.slice(0, 12), more: Math.max(0, gone.length - 12) + Math.max(0, extra.length - 12) }); }
      }

      /* the eye: the important pages on a phone and a large screen */
      if (watch('changes') || watch('speed') || watch('works')) {
        const br = await chrome(); if (!br) { for (const k of ['empty', 'script', 'picture', 'weight', 'slow']) blind.add(k); entry.noBrowser = noBrowser; } else {
          const shots = join(dir, 'shots'); mkdirSync(shots, { recursive: true }); let errs = [], bytes = 0; br.on['Runtime.exceptionThrown'] = (p) => errs.push((p.exceptionDetails.exception?.description || p.exceptionDetails.text).split('\n')[0].slice(0, 120)); br.on['Network.loadingFinished'] = (p) => { bytes += p.encodedDataLength; };
          await br.send('Page.addScriptToEvaluateOnNewDocument', { source: 'window.__l=0;try{new PerformanceObserver(l=>{for(const e of l.getEntries())__l=e.startTime}).observe({type:"largest-contentful-paint",buffered:true})}catch{}' });
          const snap = async () => `data:image/jpeg;base64,${(await br.send('Page.captureScreenshot', { format: 'jpeg', quality: 70 })).data}`, screens = [];
          for (const u of key.slice(0, 6)) { const n = name(u); if (refused.has(n) || pages[n]?.status >= 400) continue; for (const w of [390, 1440]) { errs = []; await br.send('Emulation.setDeviceMetricsOverride', { width: w, height: w < 700 ? 844 : 900, deviceScaleFactor: 1, mobile: w < 700 }); if (await br.goto(u, 3000)) { blind.add('empty'); continue; } const a = await snap(); await wait(1500); const c = await snap(); screens.push({ n, w, a, c, file: `${(n.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'home').slice(0, 40)}-${w}.jpg` }); if (w === 390) for (const e of new Set(errs)) if (watch('works') && !/failed to fetch|networkerror|load failed|chunkload|ERR_|timeout/i.test(e)) put('script', 'know', `${n}|${e.replace(/\d+/g, '#')}`, { page: n, what: e }); } }
          if (watch('speed')) { const runs = []; await br.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }); await br.send('Network.setCacheDisabled', { cacheDisabled: true }); await br.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 2e5, uploadThroughput: 94e3 }); await br.send('Emulation.setCPUThrottlingRate', { rate: 4 }); for (let i = 0; i < 3; i++) { bytes = 0; if (!(await br.goto(home.url, 4000))) runs.push([await br.run(() => Math.round(window.__l)), Math.round(bytes / 1024)]); } await br.send('Emulation.setCPUThrottlingRate', { rate: 1 }); await br.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }); await br.send('Network.setCacheDisabled', { cacheDisabled: false });
            const mid = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)]; if (runs.length) { entry.lcp = mid(runs.map((r) => r[0])) || null; entry.kB = mid(runs.map((r) => r[1])); const H = L.filter((l) => l.kB), ref = (k) => { const v = H.map((l) => l[k]).filter(Boolean); return v.length ? { recent: mid(v.slice(-4)), first: v[0] } : null; }, k = ref('kB'), t = ref('lcp'); if (k) { const base = Math.min(k.recent, k.first); if (entry.kB > base * 1.5 && entry.kB - base > 400) put('weight', 'soon', s.id, { was: base, now: entry.kB }); } if (t && entry.lcp) { const base = Math.min(t.recent, t.first); if (entry.lcp > base * 1.6 && entry.lcp - base > 1500) put('slow', 'soon', s.id, { was: (base / 1000).toFixed(1), now: (entry.lcp / 1000).toFixed(1) }); } } else { blind.add('slow'); blind.add('weight'); } }
          /* compare the pictures: small squares, and what moves by itself does not count */
          await br.goto('about:blank', 50); for (const x of screens) { const old = join(shots, x.file), prev = existsSync(old) ? `data:image/jpeg;base64,${readFileSync(old).toString('base64')}` : null; const r = await br.run(async (list, w) => { const cols = w < 700 ? 26 : 48, sq = []; for (const src of list) { if (!src) { sq.push(null); continue; } const i = new Image(); i.src = src; await i.decode(); const c = document.createElement('canvas'), rows = Math.round((cols * i.naturalHeight) / i.naturalWidth); c.width = cols * 4; c.height = rows * 4; const g = c.getContext('2d'); g.drawImage(i, 0, 0, c.width, c.height); const p = g.getImageData(0, 0, c.width, c.height).data, o = []; for (let y = 0; y < rows; y++) for (let xx = 0; xx < cols; xx++) { const s2 = [0, 0, 0]; let v = 0; for (let a = 0; a < 4; a++) for (let b2 = 0; b2 < 4; b2++) { const k = ((y * 4 + a) * c.width + xx * 4 + b2) * 4; for (let q = 0; q < 3; q++) s2[q] += p[k + q] / 16; } for (let a = 0; a < 4; a++) for (let b2 = 0; b2 < 4; b2++) { const k = ((y * 4 + a) * c.width + xx * 4 + b2) * 4; v += Math.abs(p[k] - s2[0]); } o.push([...s2, v / 4]); } sq.push(o); } const far = (a, z) => Math.hypot(a[0] - z[0], a[1] - z[1], a[2] - z[2], (a[3] - z[3]) / 2) > 26, [A, B, P] = sq, still = A.map((q, i) => !far(q, B[i])), n = still.filter(Boolean).length, flatOne = (S) => { const m = {}; for (const q of S) { const k = q.slice(0, 3).map((v) => Math.round(v / 10)).join(); if (q[3] < 3) m[k] = (m[k] || 0) + 1; } return Math.max(0, ...Object.values(m)) / S.length; }; return { empty: flatOne(B) > 0.985, wasEmpty: P ? flatOne(P) > 0.985 : false, part: P && P.length === A.length && n > A.length * 0.3 ? A.filter((q, i) => still[i] && far(q, P[i])).length / n : 0 }; }, [x.a, x.c, prev], x.w);
            if (r.empty && !r.wasEmpty && watch('works')) put('empty', 'now', `${x.n}`, { page: x.n }); const buf = Buffer.from(x.c.split(',')[1], 'base64'); if (prev && r.part > 0.1 && watch('changes')) { const at = join(shots, day); mkdirSync(at, { recursive: true }); copyFileSync(old, join(at, x.file.replace('.jpg', '-before.jpg'))); writeFileSync(join(at, x.file.replace('.jpg', '-after.jpg')), buf); const same = changes.find((c) => c.kind === 'picture' && c.data.page === x.n); if (same) same.also = [`shots/${day}/${x.file.replace('.jpg', '-before.jpg')}`, `shots/${day}/${x.file.replace('.jpg', '-after.jpg')}`]; else change('picture', { page: x.n, width: x.w, part: Math.round(r.part * 100) }, { before: `shots/${day}/${x.file.replace('.jpg', '-before.jpg')}`, after: `shots/${day}/${x.file.replace('.jpg', '-after.jpg')}` }); } if (!r.empty) writeFileSync(old, buf); }
        }
      }
    }

    /* texts that got old: on every page that was read this time */
    if (watch('aging')) {
      const years = new Map(), since = { ...(before?.since || {}) }, live = {}; for (const [n, p] of Object.entries(pages)) { if (p.status >= 400 || p.to) continue; const blog = /\/(blog|nieuws|news|aktuelles|archief|archive|agenda-archief)\//i.test(n); for (const l of p.lines) { const d = blog ? null : past(l, day); if (d) put('past', 'soon', `${l}`, { page: n, line: l.slice(0, 120), date: d }); const c = l.match(/(?:©|\(c\)|copyright)[^\d]{0,40}(?:20\d\d\s?[-–]\s?)?(20\d\d)/i)?.[1]; if (c) years.set(c, n); if (/\b(binnenkort|coming soon|demnächst|under construction|in aanbouw|im aufbau)\b/i.test(l) && l.length < 120) { live[l] = since[l] || day; const m = Math.floor(days(live[l], day) / 30); if (m >= 3) put('soon', 'know', l, { page: n, line: l.slice(0, 80), months: m }); } } }
      const y = [...years.keys()].sort().at(-1); if (y && +y < +day.slice(0, 4) && day.slice(5) > '01-14') put('year', 'know', y, { year: y }); if (!full) { blind.add('soon'); blind.add('year'); /* a short check reads a few pages only */ for (const o of json(join(dir, 'open.json'), [])) if (o.kind === 'past' && !pages[o.data.page]) blind.add(`past:${o.data.page}`); } entry.since = full ? live : since;
    }
  } finally { await b?.close(); }

  /* the domain, the sitemap and the mail */
  let dom = before?.domain || {};
  if (watch('works')) {
    save(join(work, 'site.json'), { address: s.address, local: false, pages: Object.entries(pages).filter(([, p]) => p.status < 400 && !p.to).slice(0, 12).map(([n, p]) => ({ name: n, url: p.url, final: p.url, views: { 390: { robots: p.noindex ? 'noindex' : '', links: p.links, contact: { mail: p.mails } }, 1440: { links: p.links, contact: { mail: p.mails } } } })) }); rmSync(join(work, 'domain.json'), { force: true });
    const r = await new Promise((ok) => { const p = spawn(process.execPath, [join(here, 'domain.mjs'), '--site', join(work, 'site.json'), '--sample', full ? '40' : '6'], { stdio: 'ignore' }), k = setTimeout(() => p.kill(), 150000); p.on('close', (c) => { clearTimeout(k); ok(c); }); }), D = json(join(work, 'domain.json'));
    if (r !== 0 || !D) { blind.add('domain'); blind.add('dns'); } else {
      const now2 = {}; for (const c of D.checks) {
        const base = c.id.split(':')[0]; if (c.state === 'unknown') { blind.add(`domain:${c.id}`); blind.add(`dns:${c.id}`); if (dom[c.id]) now2[c.id] = dom[c.id]; continue; } if (base === 'noindex') continue;
        const val = [...c.now].sort(); now2[c.id] = { state: c.state, now: val }; const lev = c.state === 'bad' ? (['robots', 'https', 'www', 'certificate', 'mx', 'blacklist'].includes(base) ? 'now' : 'soon') : c.state === 'look' ? (['certificate', 'expiry'].includes(base) ? 'soon' : 'know') : null; if (lev) put('domain', lev, c.id, { id: base, name: c.name, state: c.state, note: c.note, now: c.now.slice(0, 4) });
        const o = dom[c.id]; if (o && ['mx', 'spf', 'dmarc', 'nameservers'].includes(base) && o.now.join() !== val.join()) change('dns', { id: base, name: c.name, was: o.now.join(', '), now: val.join(', ') }, { alert: true });
      } for (const [k, v] of Object.entries(dom)) now2[k] ||= v; dom = now2;
    }
  }

  /* remember. A short check adds nothing to the texts, so that a full check sees every change of the month.
     A bank account, phone number or form that is reported stays compared with what was right, until it is
     back or somebody says that the new one is fine */
  const KEEP = { iban: 'ibans', form: 'forms', hidden: 'noindex' }, hold = (n) => Object.fromEntries(found.filter((f) => f.data.page === n && before?.pages?.[n]).flatMap((f) => (f.kind === 'contact' ? ['mails', 'phones'] : KEEP[f.kind] ? [KEEP[f.kind]] : [])).map((k) => [k, before.pages[n][k]])), lost = new Set(found.filter((f) => f.kind === 'gone').map((f) => f.data.page));
  const slim = (p) => ({ status: p.status, ...(p.thin ? { thin: true } : {}), ...(p.to ? { to: p.to } : {}), title: p.title, description: p.description, noindex: p.noindex, forms: p.forms, lines: p.lines, mails: p.mails, phones: p.phones, ibans: p.ibans }), since = entry.since; delete entry.since;
  if (full || !before) save(join(dir, 'last.json'), { date: day, cut: entry.cut || 0, firstEvil: before?.firstEvil || [...new Set(Object.values(pages).flatMap((p) => p.evil || []))], domain: dom, since: since || {}, alive: [...alive].slice(-300), pages: Object.fromEntries(Object.entries(pages).filter(([n, p]) => p.status < 400 || !before?.pages?.[n]).map(([n, p]) => [n, { ...slim(p), ...hold(n) }]).concat(Object.entries(before?.pages || {}).filter(([n]) => refused.has(n) || lost.has(n) || (entry.cut && !pages[n])))) }); else save(join(dir, 'last.json'), { ...before, domain: dom });
  return end('seen');
}
const FULL = new Set(['link', 'outlink', 'file', 'script', 'empty', 'weight', 'slow', 'manynew']), OTHER = new Set(['update', 'leak', 'figures', 'dns']);

/* ================================================================ run */
const sites = pick(C, rest), day = today(), month = day.slice(0, 7), prev = (() => { const d = new Date(`${month}-01T12:00:00Z`); d.setUTCMonth(d.getUTCMonth() - 1); return d.toISOString().slice(0, 7); })(), results = [];
const isFull = (s) => flag('full') || !existsSync(join(where(C, s), 'last.json')) || (flag('due') && !logs(where(C, s)).some((l) => l.full && l.seen && l.date.slice(0, 7) === month));
await pool(sites, 2, async (s) => { const full = isFull(s); try { results.push(await check(s, full)); } catch (e) { results.push({ s, error: e.stack?.split('\n').slice(0, 2).join(' ') || String(e), dir: where(C, s) }); } });
results.sort((a, b) => sites.indexOf(a.s) - sites.indexOf(b.s)); let ring = 0, failed = 0;
for (const r of results) {
  console.log(`\n== ${r.s.name}  ${r.s.address}  ${day}`); if (r.error) { failed++; console.log(`  ?     The check itself went wrong: ${r.error}`); continue; }
  const e = r.entry, alert = r.changes.filter((c) => c.alert), news = r.fresh.filter((o) => LEVEL[o.level] < 2); e.new = r.fresh.map((o) => o.id); e.solved = r.solved.map((o) => o.id); e.left = r.open.length; if (r.blind.size) e.blind = [...r.blind]; if (r.changes.length) e.changes = r.changes; log(r.dir, e);
  const past2 = logs(r.dir).slice(0, -1).filter((l) => !l.behind).at(-1), told = past2 && !past2.seen && past2.date.slice(0, 7) === day.slice(0, 7);
  if (!e.seen) { if (!told) failed++; /* the same wall every day is told once a month */ console.log(`  ?     Not seen: ${e.why}. That says nothing about the site.${/may not go/.test(e.why) ? ` Allow ${new URL(r.s.address).hostname} in the network settings.` : ''}`); continue; }
  const row = (m, o) => console.log(`  ${m.padEnd(8)}${T(o)}${o.kind === 'domain' && lang !== 'en' ? `  [${o.data.note}]` : ''}${o.id ? `  (${o.id})` : ''}${o.again ? `  back again, was solved on ${o.again}` : ''}`);
  if (r.start) console.log('  This was the first time: what is there now is the starting point.');
  for (const o of r.fresh.sort((a, b) => LEVEL[a.level] - LEVEL[b.level])) row(o.level.toUpperCase(), o); for (const o of r.solved) row('solved', o); for (const c of alert) { row('SOON', c); console.log(`          ${c.data.was}\n        → ${c.data.now}`); }
  const old = r.open.filter((o) => !r.fresh.includes(o)); if (old.length) console.log(`  still   ${old.length} open: ${old.slice(0, 6).map((o) => T(o).slice(0, 70)).join('; ')}`); if (r.quiet.length) console.log(`  quiet   ${r.quiet.length} known and fine`);
  const ch = r.changes.filter((c) => !c.alert); if (ch.length) { console.log(`  changed since ${r.before.date}:`); for (const c of ch.slice(0, 30)) { console.log(`     ${T(c)}`); for (const l of (c.gone || []).slice(0, 3)) console.log(`        − ${l.slice(0, 110)}`); for (const l of (c.added || []).slice(0, 3)) console.log(`        + ${l.slice(0, 110)}`); if (c.after) console.log(`        ${c.before} → ${c.after}${c.also ? `\n        ${c.also.join(' → ')}` : ''}`); } if (ch.length > 30) console.log(`     and ${ch.length - 30} more, in log.jsonl`); }
  if (!r.fresh.length && !alert.length && !ch.length) console.log('  good    nothing new');
  console.log(`  ${e.full ? `full check, ${e.pages} pages${e.cut ? ` (${e.cut} more not opened)` : ''}` : 'short check'}${e.kB ? `, ${e.kB} kB, ${(e.lcp / 1000).toFixed(1)} s on a slow phone` : ''}${r.blind.size ? `. Not seen: ${[...r.blind].join(', ')}` : ''}${e.noBrowser ? `. No browser: ${e.noBrowser}` : ''}`); ring += news.length + alert.length;
}
const due = flag('due') && C.report.some((x) => x !== 'year') ? sites.filter((s) => logs(where(C, s)).some((l) => l.date.slice(0, 7) === prev) && !existsSync(join(where(C, s), 'reports', `${prev}.json`))) : [];
if (due.length) console.log(`\nREPORT DUE for ${prev}: ${due.map((s) => s.id).join(', ')}`);
if (flag('due') && C.report.includes('year') && month.endsWith('-01')) { const y = String(+month.slice(0, 4) - 1), d = sites.filter((s) => logs(where(C, s)).some((l) => l.date.startsWith(y)) && !existsSync(join(where(C, s), 'reports', `${y}.json`))); if (d.length) console.log(`YEAR REPORT DUE for ${y}: ${d.map((s) => s.id).join(', ')}`); }
const code = ring ? 1 : failed ? 2 : 0; console.log(`\nTELL SOMEBODY: ${ring ? `yes, ${ring} new` : failed ? 'only that the check could not be done' : 'no'}`);
process.exitCode = code;
