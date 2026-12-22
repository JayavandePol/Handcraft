#!/usr/bin/env node
/*
 * figures.mjs: how many people came, per month, from the owner's own figures. Node 22, no packages.
 *
 *   node figures.mjs <site> <export.csv> [more.csv] [--dir care]   a file with a date in every row, such as
 *                                                    Dates.csv from a Search Console export, or one from Analytics
 *   node figures.mjs <site> --key [--dir care]       asks Search Console itself, with a key of the user:
 *      SEARCH_CONSOLE_KEY=/path/to/service-account.json   and in care.json "access": { "figures": "key",
 *      "property": "sc-domain:example.com" }
 *
 * Only sums per month are kept, in figures.json. Nothing about persons. Only whole months are compared.
 */
import { createSign } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { say } from './words.mjs';
import { days, json, open, pick, save, settle, today, where } from './store.mjs';

if ((process.env.HTTPS_PROXY || process.env.https_proxy) && !process.env.NODE_USE_ENV_PROXY) process.exit(spawnSync(process.execPath, ['--disable-warning=UNDICI-EHPA', ...process.argv.slice(1)], { stdio: 'inherit', env: { ...process.env, NODE_USE_ENV_PROXY: '1' } }).status ?? 2);
const argv = process.argv.slice(2), opt = (n, d) => { const i = argv.indexOf(`--${n}`); return i < 0 ? d : argv[i + 1]; }, [id, ...files] = argv.filter((a, i) => !a.startsWith('--') && argv[i - 1] !== '--dir'), C = open(opt('dir', 'care')), byKey = argv.includes('--key');
if (!id || (!files.length && !byKey)) { console.error('Usage: node figures.mjs <site> <export.csv> | --key   [--dir care]'); process.exit(2); }
const s = pick(C, [id])[0], rows = [], stop = (t) => { console.error(t); process.exit(2); };
const NAMES = { clicks: /^(clicks|klikken|klicks)$/i, views: /^(impressions|vertoningen|impressionen)$/i, visitors: /^(active users|users|total users|actieve gebruikers|gebruikers|totaal aantal gebruikers|aktive nutzer|nutzer)$/i, visits: /^(sessions|sessies|sitzungen)$/i }, DATE = /^(date|datum|day|dag|tag)$/i;
const number = (x) => { const t = String(x).replace(/[\s\u00a0"%]/g, ''); return Number(/^\d{1,3}([.,]\d{3})+$/.test(t) ? t.replace(/[.,]/g, '') : t.replace(',', '.')); };
for (const f of files) {
  if (!existsSync(f)) stop(`Not found: ${f}`); const lines = readFileSync(f, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim() && !l.startsWith('#')), sep = (lines[0]?.match(/;/g) || []).length > (lines[0]?.match(/,/g) || []).length ? ';' : lines[0]?.includes('\t') ? '\t' : ',';
  const cut = (l) => { const o = []; let q = false, c = ''; for (const ch of l) { if (ch === '"') q = !q; else if (ch === sep && !q) { o.push(c.trim()); c = ''; } else c += ch; } return [...o, c.trim()]; }, head = lines.findIndex((l) => cut(l).some((x) => DATE.test(x))); if (head < 0) stop(`${f} has no column with dates. From Search Console: Export, and then the file with the dates (Dates.csv).`);
  const H = cut(lines[head]), at = H.findIndex((x) => DATE.test(x)), cols = Object.entries(NAMES).map(([k, r]) => [k, H.findIndex((x) => r.test(x))]).filter(([, i]) => i >= 0); if (!cols.length) stop(`${f}: none of the columns is known (${H.join(', ')}). It looks for clicks, impressions, users or sessions.`);
  for (const l of lines.slice(head + 1)) { const c = cut(l), d = c[at]?.replace(/^(\d{4})(\d\d)(\d\d)$/, '$1-$2-$3'); if (!/^\d{4}-\d\d-\d\d$/.test(d || '')) continue; rows.push({ d, ...Object.fromEntries(cols.map(([k, i]) => [k, number(c[i])]).filter(([, v]) => Number.isFinite(v))) }); }
}
if (byKey) {
  const f = process.env.SEARCH_CONSOLE_KEY, prop = s.access?.property; if (!f || !existsSync(f)) stop('SEARCH_CONSOLE_KEY does not point to a file. See references/access.md.'); if (!prop) stop('care.json has no "access": { "property": "sc-domain:…" } for this site.');
  const K = JSON.parse(readFileSync(f, 'utf8')), b64 = (x) => Buffer.from(JSON.stringify(x)).toString('base64url'), now = Math.floor(Date.now() / 1000), aud = process.env.GOOGLE_TOKEN || 'https://oauth2.googleapis.com/token', head = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({ iss: K.client_email, scope: 'https://www.googleapis.com/auth/webmasters.readonly', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 1800 })}`, jwt = `${head}.${createSign('RSA-SHA256').update(head).sign(K.private_key, 'base64url')}`;
  const ask = async (u, o) => { let r; try { r = await fetch(u, { method: 'POST', signal: AbortSignal.timeout(30000), ...o }); } catch (e) { stop(`${new URL(u).host} gave no answer (${e.cause?.message || e.message}).`); } const j = await r.json().catch(() => ({})); if (!r.ok) stop(`Google says no (${r.status}): ${j.error_description || j.error?.message || ''}. Is ${K.client_email} added as a user of ${prop} in Search Console?`); return j; };
  const token = (await ask(aud, { headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }) })).access_token, start = new Date(Date.parse(today()) - 480 * 864e5).toISOString().slice(0, 10);
  const j = await ask(`${process.env.GOOGLE_API || 'https://www.googleapis.com'}/webmasters/v3/sites/${encodeURIComponent(prop)}/searchAnalytics/query`, { headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: JSON.stringify({ startDate: start, endDate: today(), dimensions: ['date'], rowLimit: 1000 }) }); for (const r of j.rows || []) rows.push({ d: r.keys[0], clicks: r.clicks, views: r.impressions });
}
if (!rows.length) stop('No rows with a date were found.');
const dir = where(C, s), F = json(join(dir, 'figures.json'), { months: {} }), M = {}; for (const r of rows) { const { d, ...v } = r, m = (M[d.slice(0, 7)] ||= { on: new Set() }); m.on.add(d); for (const [k, x] of Object.entries(v)) m[k] = (m[k] || 0) + x; }
for (const [m, v] of Object.entries(M)) { const len = new Date(+m.slice(0, 4), +m.slice(5), 0).getDate(), { on, ...sum } = v; for (const k of Object.keys(sum)) sum[k] = Math.round(sum[k]); const whole = on.size === len, had = F.months[m]; if (had?.whole && !whole) continue; F.months[m] = { ...(had || {}), ...sum, whole }; }
F.months = Object.fromEntries(Object.entries(F.months).sort()); F.updated = today(); save(join(dir, 'figures.json'), F);
const full = Object.entries(F.months).filter(([, v]) => v.whole), [last, prev] = [full.at(-1), full.at(-2)], found = [], LABEL = { en: { clicks: 'Clicks from Google', visitors: 'Visitors', visits: 'Visits' }, nl: { clicks: 'Klikken vanuit Google', visitors: 'Bezoekers', visits: 'Bezoeken' }, de: { clicks: 'Klicks von Google', visitors: 'Besucher', visits: 'Besuche' } }, W = LABEL[(C.lang || 'en').slice(0, 2)] || LABEL.en;
/* a fall counts when it is large, not a handful of people, and not the same as every year */
if (last && prev) for (const k of ['clicks', 'visitors', 'visits']) { const a = prev[1][k], b = last[1][k], ly = F.months[`${+last[0].slice(0, 4) - 1}${last[0].slice(4)}`], lp = F.months[`${+prev[0].slice(0, 4) - 1}${prev[0].slice(4)}`]; if (!(a >= 100) || b == null || b > a * 0.65) continue; if (ly?.whole && lp?.whole && ly[k] < lp[k] * 0.75) continue; found.push({ id: `figures-${k}-${last[0]}`, kind: 'figures', level: 'soon', data: { what: W[k], was: a, now: b, month: last[0] } }); }
const r = settle(dir, found, (o) => o.kind === 'figures'); console.log(`== ${s.name}: ${Object.keys(M).length} months read`); for (const [m, v] of Object.entries(F.months).slice(-6)) console.log(`  ${m}${v.whole ? '' : ' (not whole)'}  ${Object.entries(v).filter(([k]) => k !== 'whole').map(([k, x]) => `${k} ${x}`).join('  ')}`); for (const o of r.fresh) console.log(`  SOON  ${say(o.kind, o.data, C.lang, C.words)}. Look for the reason before you report it: a page that is gone, a holiday, a campaign that ended.`); process.exitCode = r.fresh.length ? 1 : 0;
