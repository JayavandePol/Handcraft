#!/usr/bin/env node
/*
 * updates.mjs: what is behind a site and needs an update. Only when the owner gave access. It installs
 * nothing and updates nothing. Node 22, no packages.
 *
 *   node updates.mjs <site> [--code ../the-repository] [--dir care]
 *
 * The code: npm (package-lock.json) and Composer (composer.lock), known security holes and versions behind.
 * WordPress ("access": { "platform": "wordpress" }): the core as it shows itself, and with a password for
 * applications also the plugins and themes. Put that one in the environment, never in care.json or a chat:
 *   CARE_WP_<ID OF THE SITE IN CAPITALS>="user:xxxx xxxx xxxx xxxx"
 * Shopify has nothing to update from outside: see references/access.md.
 */
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { say } from './words.mjs';
import { json, log, open, pick, save, settle, today, where } from './store.mjs';

if ((process.env.HTTPS_PROXY || process.env.https_proxy) && !process.env.NODE_USE_ENV_PROXY) process.exit(spawnSync(process.execPath, ['--disable-warning=UNDICI-EHPA', ...process.argv.slice(1)], { stdio: 'inherit', env: { ...process.env, NODE_USE_ENV_PROXY: '1' } }).status ?? 2);
const argv = process.argv.slice(2), opt = (n, d) => { const i = argv.indexOf(`--${n}`); return i < 0 ? d : argv[i + 1]; }, C = open(opt('dir', 'care')), id = argv.find((a, i) => !a.startsWith('--') && !/^--(code|dir)$/.test(argv[i - 1] || ''));
if (!id) { console.error('Usage: node updates.mjs <site> [--code path] [--dir care]'); process.exit(2); }
const s = pick(C, [id])[0], found = [], seen = new Set(), notes = [], put = (src, kind, level, name, data) => found.push({ id: `${kind}-${src}-${name}`, kind, level, data: { name, src, ...data } });
const run = (cmd, args, cwd) => { const r = spawnSync(cmd, args, { cwd, encoding: 'utf8', timeout: 100000, maxBuffer: 5e7, shell: process.platform === 'win32' }); if (r.error) return null; try { return JSON.parse(r.stdout); } catch { return null; } };
const parts = (v) => String(v).replace(/^[^\d]*/, '').split(/[.-]/).map(Number), behind = (a, b) => { const [x, y] = [parts(a), parts(b)]; for (let i = 0; i < Math.max(x.length, y.length, 1); i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) < (y[i] || 0) ? (i === 0 ? 'major' : i === 1 ? 'minor' : 'patch') : null; return null; };

const code = opt('code') || s.access?.code; let did = false;
if (code) {
  did = true; const dir = resolve(code); if (!existsSync(dir)) { console.error(`Not found: ${dir}`); process.exit(2); }
  if (existsSync(join(dir, 'package-lock.json'))) {
    const a = run('npm', ['audit', '--json', '--package-lock-only'], dir), o = run('npm', ['outdated', '--json'], dir);
    if (a?.vulnerabilities) { seen.add('leak-npm'); for (const [n, v] of Object.entries(a.vulnerabilities)) { const via = v.via.find((x) => typeof x === 'object'); if (!via) continue; put('npm', 'leak', ['critical', 'high'].includes(v.severity) ? 'soon' : 'know', n, { how: v.severity, url: via.url, fix: !!v.fixAvailable }); } } else notes.push(`npm audit gave no answer${a?.message ? `: ${a.message}` : ''}. The security holes were not looked at.`);
    if (o && !o.error) { seen.add('update-npm'); for (const [n, v] of Object.entries(o)) { const w = Array.isArray(v) ? v[0] : v, was = w.current || w.wanted; if (was && behind(was, w.latest) === 'major') put('npm', 'update', 'know', n, { was, now: w.latest }); } } else notes.push('npm outdated gave no answer.');
  } else if (existsSync(join(dir, 'package.json'))) notes.push('No package-lock.json. With pnpm or yarn: run their own audit by hand.');
  if (existsSync(join(dir, 'composer.lock'))) {
    const a = run('composer', ['audit', '--format=json', '--locked', '--no-interaction'], dir), o = run('composer', ['outdated', '--direct', '--locked', '--format=json', '--no-interaction'], dir);
    if (a) { seen.add('leak-composer'); for (const [n, list] of Object.entries(a.advisories || {})) { const v = Object.values(list)[0]; put('composer', 'leak', 'soon', n, { how: v?.cve || v?.title || 'known', url: v?.link }); } } else notes.push('Composer is not here or gave no answer.');
    if (o) { seen.add('update-composer'); for (const v of o.locked || o.installed || []) if (behind(v.version, v.latest) === 'major') put('composer', 'update', 'know', v.name, { was: v.version, now: v.latest }); }
  }
}
if (s.access?.platform === 'wordpress') {
  did = true; const API = process.env.WP_API || 'https://api.wordpress.org', base = new URL(s.address).origin, get = async (u, h = {}) => { try { const r = await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; site-care)', ...h }, signal: AbortSignal.timeout(20000) }); return { status: r.status, text: await r.text() }; } catch (e) { return { status: 0, text: '', why: e.cause?.message || e.message }; } }, js = (t) => { try { return JSON.parse(t); } catch { return null; } };
  const latest = js((await get(`${API}/core/version-check/1.7/`)).text)?.offers?.[0]?.current; if (!latest) notes.push('api.wordpress.org gave no answer: in a cloud session it has to be allowed.');
  const v = (await get(base)).text.match(/<meta[^>]+generator[^>]+WordPress ([\d.]+)/i)?.[1] || (await get(`${base}/feed/`)).text.match(/<generator>[^<]*v=([\d.]+)/i)?.[1];
  if (v && latest) { seen.add('update-wordpress'); const b = behind(v, latest); if (b) put('wordpress', 'update', 'soon', 'WordPress', { was: v, now: latest }); } else if (!v) notes.push('This site does not show its WordPress version. That is fine, it only cannot be seen from outside.');
  const login = process.env[`CARE_WP_${s.id.toUpperCase().replace(/-/g, '_')}`];
  if (login && !/^https:/.test(base) && !/^http:\/\/127\./.test(base)) notes.push('The site has no https, so the password was not sent.');
  else if (login) {
    const h = { authorization: `Basic ${Buffer.from(login).toString('base64')}` };
    for (const [what, path, info] of [['plugins', '/wp-json/wp/v2/plugins', 'plugins/info/1.2/?action=plugin_information'], ['themes', '/wp-json/wp/v2/themes', 'themes/info/1.2/?action=theme_information']]) {
      const r = await get(base + path, h), list = js(r.text); if (!Array.isArray(list)) { notes.push(`The ${what} were not given (${r.status || r.why}). The user of that password has to be allowed to manage them.`); continue; } seen.add(`update-${what}`);
      await Promise.all(list.map(async (p) => { const slug = what === 'plugins' ? p.plugin.split('/')[0] : p.stylesheet, i = js((await get(`${API}/${info}&request[slug]=${encodeURIComponent(slug)}`)).text), name = (p.name?.raw || p.name?.rendered || p.name || slug).toString().slice(0, 60); if (!i?.version) { notes.push(`${name} is not in the WordPress directory (paid or home-made): look at it by hand.`); return; } if (behind(p.version, i.version)) put(what, 'update', 'soon', name, { was: p.version, now: i.version, active: p.status === 'active' }); }));
    }
  } else notes.push(`For plugins and themes: set CARE_WP_${s.id.toUpperCase().replace(/-/g, '_')} in the environment, see references/access.md.`);
}
if (!did) { console.error('No access to look behind this site: "access" in care.json has no code and no wordpress. For Shopify see references/access.md.'); process.exit(2); }
const dir = where(C, s), r = settle(dir, found, (o) => ['update', 'leak'].includes(o.kind) && seen.has(`${o.kind}-${o.data.src}`)); log(dir, { date: today(), behind: true, seen: true, new: r.fresh.map((o) => o.id), solved: r.solved.map((o) => o.id), left: r.open.length });
const T = (o) => say(o.kind, o.data, C.lang, C.words); console.log(`== ${s.name}, behind the site, ${today()}`); for (const o of r.fresh) console.log(`  ${o.level.toUpperCase().padEnd(6)}${T(o)}${o.data.url ? `  ${o.data.url}` : ''}${o.data.fix === false ? '  no fixed version yet' : ''}`); for (const o of r.solved) console.log(`  solved ${T(o)}`); const old = r.open.filter((o) => !r.fresh.includes(o) && ['update', 'leak'].includes(o.kind)); if (old.length) console.log(`  still  ${old.length}: ${old.slice(0, 8).map((o) => o.data.name).join(', ')}`); if (!found.length && seen.size) console.log('  good   up to date, as far as could be seen'); for (const n of notes) console.log(`  ?      ${n}`);
process.exitCode = r.fresh.some((o) => o.level !== 'know') ? 1 : seen.size ? 0 : 2;
