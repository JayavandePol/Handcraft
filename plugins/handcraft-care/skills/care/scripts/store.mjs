/* store.mjs: the file of one site. What was seen, what is open, what was solved. Plain JSON, readable by people. */
import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

export const json = (f, d = null) => { if (!existsSync(f)) return d; try { return JSON.parse(readFileSync(f, 'utf8')); } catch (e) { console.error(`${f} cannot be read: ${e.message}. Get the last good one from git, and do not start again from nothing.`); process.exit(2); } };
export const save = (f, v) => { mkdirSync(dirname(f), { recursive: true }); writeFileSync(`${f}.new`, JSON.stringify(v, null, 1) + '\n'); renameSync(`${f}.new`, f); };
export const today = () => process.env.CARE_TODAY || new Date().toISOString().slice(0, 10);
export const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
export const LEVEL = { now: 0, soon: 1, know: 2 };

export function open(home) {
  const file = join(resolve(home), 'care.json'), C = json(file); if (!C) { console.error(`Not found: ${file}. Run the setup first: /handcraft-care setup`); process.exit(2); }
  const bad = []; if (!Array.isArray(C.sites) || !C.sites.length) bad.push('"sites" is empty'); for (const s of C.sites || []) { if (!/^[a-z0-9-]+$/.test(s.id || '')) bad.push(`"id" of ${s.name || s.address} has to be small letters, digits and dashes`); if (!/^https?:\/\//.test(s.address || '')) bad.push(`"address" of ${s.id} has to begin with https://`); if (!s.name) bad.push(`${s.id} has no "name"`); if (!['own', 'client'].includes(s.whose)) bad.push(`"whose" of ${s.id} is own or client`); }
  if (new Set((C.sites || []).map((s) => s.id)).size !== (C.sites || []).length) bad.push('two sites have the same id'); if (!['claude', 'desktop', 'github', 'asked'].includes(C.how)) bad.push('"how" is claude, desktop, github or asked'); if (!['daily', 'weekly', 'monthly', 'asked'].includes(C.often)) bad.push('"often" is daily, weekly, monthly or asked');
  for (const w of C.watch || []) if (!['works', 'changes', 'speed', 'aging'].includes(w)) bad.push(`"watch": ${w} is not works, changes, speed or aging`); for (const r of C.report || []) if (!['pdf', 'mail', 'year'].includes(r)) bad.push(`"report": ${r} is not pdf, mail or year`);
  if (bad.length) { console.error(`care.json is not right:\n  ${bad.join('\n  ')}`); process.exit(2); }
  C.watch ||= ['works', 'changes', 'speed', 'aging']; C.report ||= []; C.home = resolve(home); return C;
}
export const pick = (C, ids) => { if (!ids.length || ids[0] === 'all') return C.sites; const bad = ids.filter((i) => !C.sites.some((s) => s.id === i)); if (bad.length) { console.error(`No site "${bad.join('", "')}". There are: ${C.sites.map((s) => s.id).join(', ')}.`); process.exit(2); } return C.sites.filter((s) => ids.includes(s.id)); };
export const where = (C, s) => join(C.home, s.id);

/* found: [{ id, kind, level, data }]; scopes: which kinds of problem this run was able to see. Something
   open is only solved when it was looked at again and is no longer there. */
export function settle(dir, found, sees) {
  const f = join(dir, 'open.json'), day = today(), list = json(f, []), fresh = [], solved = [], start = !existsSync(f);
  for (const x of found) { const old = list.find((o) => o.id === x.id && !o.solved); if (old) { Object.assign(old, { last: day, data: x.data, level: x.level }); delete old.unsure; } else { const again = list.findLast((o) => o.id === x.id && o.solved), n = { ...x, first: day, last: day, ...(start ? { start: true } : {}), ...(again ? { again: again.solved, ...(again.quiet ? { quiet: again.quiet } : {}) } : {}) }; list.push(n); fresh.push(n); } }
  for (const o of list) if (!o.solved && !found.some((x) => x.id === o.id) && sees(o)) { o.solved = day; solved.push(o); }
  save(f, list); const hush = (o) => o.quiet && (!o.quiet.until || o.quiet.until >= day);
  return { list, start, fresh: fresh.filter((o) => !hush(o)), solved, open: list.filter((o) => !o.solved && !hush(o)), quiet: list.filter((o) => !o.solved && hush(o)) };
}
export const log = (dir, entry) => { mkdirSync(dir, { recursive: true }); appendFileSync(join(dir, 'log.jsonl'), JSON.stringify(entry) + '\n'); };
export const logs = (dir) => { const f = join(dir, 'log.jsonl'); return existsSync(f) ? readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean) : []; };
