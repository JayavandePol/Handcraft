#!/usr/bin/env node
/*
 * intake.mjs: keeps the interview together, so that nothing is asked twice and nothing is forgotten.
 *
 *   node intake.mjs new "<client>" --jobs website,brand [--lang nl]      clients/<client>/brief.json, empty
 *   node intake.mjs next <brief.json> [--all]                            the questions still open, most important first
 *   node intake.mjs check <brief.json>                                   what is vague, guessed, missing or does not fit together
 *   node intake.mjs write <brief.json>                                   brief.md, to read and to share
 *
 * Jobs: website, brand, print, app, content. What brief.json looks like is in references/brief.md. Exit code 1 on a FIX.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { GROUPS, JOBS, VAGUE, forJobs } from './questions.mjs';

const argv = process.argv.slice(2), opt = (n, d) => { const i = argv.indexOf(`--${n}`); return i < 0 ? d : argv[i + 1]; }, [what, arg] = argv.filter((a, i) => !a.startsWith('--') && !['--jobs', '--lang', '--dir'].includes(argv[i - 1])), stop = (t) => { console.error(t); process.exit(2); };
if (!['new', 'next', 'check', 'write'].includes(what) || !arg) stop(readFileSync(new URL(import.meta.url), 'utf8').split('*/')[0].split('\n').slice(3, 11).map((l) => l.replace(/^ \* ?/, '')).join('\n'));
const today = new Date().toLocaleDateString('sv'), slug = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'client';
const WORDS = {
  en: { brief: 'Brief', sum: 'In short', g: { why: 'Why', people: 'For whom', work: 'What has to be made', have: 'What is there already', practical: 'Agreements' }, must: 'On the first day', later: 'Later', not: 'Not included', risks: 'Watch out for', open: 'Still to ask', by: { guess: 'our guess, to be confirmed', site: 'seen on the site' }, none: 'Nothing. Everything has been answered.', made: 'Spoken on' },
  nl: { brief: 'Briefing', sum: 'In het kort', g: { why: 'Waarom', people: 'Voor wie', work: 'Wat er gemaakt moet worden', have: 'Wat er al is', practical: 'Afspraken' }, must: 'Op de eerste dag', later: 'Later', not: 'Hoort er niet bij', risks: 'Let op', open: 'Nog te vragen', by: { guess: 'onze inschatting, nog te bevestigen', site: 'gezien op de site' }, none: 'Niets. Alles is beantwoord.', made: 'Besproken op' },
  de: { brief: 'Briefing', sum: 'Kurz gesagt', g: { why: 'Warum', people: 'Für wen', work: 'Was entstehen soll', have: 'Was es schon gibt', practical: 'Absprachen' }, must: 'Am ersten Tag', later: 'Später', not: 'Nicht enthalten', risks: 'Achtung', open: 'Noch zu fragen', by: { guess: 'unsere Einschätzung, noch zu bestätigen', site: 'auf der Website gesehen' }, none: 'Nichts. Alles ist beantwortet.', made: 'Besprochen am' },
};

if (what === 'new') {
  const jobs = (opt('jobs', '') || '').split(',').filter(Boolean), wrong = jobs.filter((j) => !JOBS[j]); if (!jobs.length || wrong.length) stop(`${wrong.length ? `Unknown: ${wrong.join(', ')}. ` : ''}Jobs: ${Object.entries(JOBS).map(([k, v]) => `${k} (${v.name})`).join(', ')}`);
  const dir = resolve(opt('dir', 'clients'), slug(arg)), file = join(dir, 'brief.json'); if (existsSync(file)) stop(`There is one already: ${relative(process.cwd(), file)}. Go on with "next".`);
  mkdirSync(dir, { recursive: true }); writeFileSync(file, `${JSON.stringify({ client: arg, lang: opt('lang', 'en'), date: today, jobs, site: '', summary: '', answers: {}, must: [], later: [], not: [], risks: [] }, null, 2)}\n`); console.log(`wrote ${relative(process.cwd(), file)}`);
  try { execFileSync('git', ['-C', dir, 'rev-parse'], { stdio: 'ignore' }); try { execFileSync('git', ['-C', dir, 'check-ignore', '-q', file], { stdio: 'ignore' }); } catch { console.log('LOOK  This folder is in a git repository. What a client tells you does not belong in a public one: ask the user whether to put clients/ in .gitignore.'); } } catch { /* no git here */ }
  process.exit(0);
}

if (!existsSync(arg)) stop(`Not found: ${arg}`);
let B; try { B = JSON.parse(readFileSync(arg, 'utf8')); } catch (e) { stop(`${arg} is not valid JSON: ${e.message}`); }
const list = forJobs(B.jobs || []), A = B.answers || {}, said = (id) => (A[id]?.say || (['must', 'not'].includes(id) ? (B[id] || []).join('; ') : '')).trim(), // these two are lists of their own
  BY = ['client', 'user', 'site', 'guess', 'ask', 'skip'], open = list.filter((x) => !said(x.id) && A[x.id]?.by !== 'skip'), hold = (x) => A[x.id]?.by === 'ask';

if (what === 'next') {
  const show = argv.includes('--all') ? open : open.filter((x) => !hold(x)), first = show.filter((x) => x.must), then = show.filter((x) => !x.must);
  const say = (x) => `  ${x.id}  (${GROUPS[x.group]})\n    ask    ${x.ask}\n    offer  ${x.offer}\n    dig    ${x.dig}`;
  console.log(`${B.client}: ${list.length - open.length} of ${list.length} answered${open.some(hold) ? `, ${open.filter(hold).length} waiting for the client` : ''}.`); if (first.length) console.log(`\nFIRST, needed for a proposal\n${first.map(say).join('\n')}`); if (then.length) console.log(`\nTHEN, makes it better\n${then.map(say).join('\n')}`); if (!show.length) console.log('Nothing left to ask. Run check, then write.'); process.exit(0);
}

/* ---- is it a brief you can work with ---- */
const notes = [], fix = (t) => notes.push(['FIX', t]), look = (t) => notes.push(['LOOK', t]);
if (!B.client) fix('No "client".'); if (!B.jobs?.length) fix(`No "jobs": ${Object.keys(JOBS).join(', ')}.`); for (const j of B.jobs || []) if (!JOBS[j]) fix(`Unknown job "${j}".`);
if (!B.summary) fix('No "summary": in one or two sentences, what for whom, and what has to change because of it.');
for (const [id, a] of Object.entries(A)) { const x = list.find((y) => y.id === id); if (!x && !/^x-/.test(id)) look(`"${id}" is not a question of these jobs. Start your own with "x-", as in "x-${id}".`); if (!BY.includes(a.by)) fix(`${id}: "by" says who it comes from: ${BY.join(', ')}.`); if (a.by === 'ask' && a.say) fix(`${id}: there is an answer, and yet it says "ask". Who said it?`); if (a.by === 'skip' && !a.why) look(`${id} was skipped. Say in "why" that it does not matter here.`); if (/\[|\bTODO\b|XX/.test(a.say || '')) fix(`${id}: something is still to be filled in: "${a.say.slice(0, 60)}"`); }
for (const x of list) { const t = A[x.id]?.say || '', v = VAGUE.exec(t); if (v && !/\d/.test(t) && t.split(/\s+/).length < 25) look(`${x.id}: "${v[0]}" can mean anything. Dig: ${x.dig}`); }
const goal = said('goal'); if (goal && !/\d/.test(goal) && !VAGUE.test(goal)) look('goal: there is no number in it. From how many to how many? Or write how they will notice it in another way.');
if (said('deadline')) for (const [d] of said('deadline').matchAll(/\b20\d\d-\d\d-\d\d\b/g)) { const days = Math.round((new Date(d) - new Date(today)) / 864e5); if (days < 0) fix(`deadline: ${d} has passed.`); else if (days < 21) look(`deadline: ${d} is in ${days} days. Can everything under "must" be there by then? Say it now and not later.`); }
if ((B.must || []).length > 9) look(`${B.must.length} things on the first day. Which of them would nobody miss for a month?`); if (!(B.must || []).length) fix('"must" is empty: what has to be there on the first day?'); if (!(B.not || []).length) look('"not" is empty. What is not included is what the trouble is about afterwards. Name at least what they might expect.');
const both = (B.must || []).filter((m) => [...(B.later || []), ...(B.not || [])].some((n) => n.toLowerCase() === m.toLowerCase())); if (both.length) fix(`In "must" and also in "later" or "not": ${both.join(', ')}`);
const secret = JSON.stringify(B).match(/\b(?:wachtwoord|password|passwort|passwd|pwd)\b\s*(?:is|:|=)\s*\S+/i); if (secret) fix('There is a password in the brief. Take it out, and have it changed: it was in a file.');
const missing = list.filter((x) => x.must && !said(x.id) && A[x.id]?.by !== 'skip'), guesses = list.filter((x) => x.must && A[x.id]?.by === 'guess'); if (missing.length) look(`Not known yet, and needed for a proposal: ${missing.map((x) => x.id).join(', ')}.`); if (guesses.length) look(`Only guessed, and needed for a proposal: ${guesses.map((x) => x.id).join(', ')}. Have it confirmed.`);
const print = () => { for (const [l, t] of notes.sort((a, b) => a[0].localeCompare(b[0]))) console.log(`${l.padEnd(5)} ${t}`); const bad = notes.filter((n) => n[0] === 'FIX').length; console.log(`${notes.length ? '\n' : ''}${list.length - open.length} of ${list.length} answered. ${missing.length || guesses.length || bad ? 'Not ready for a proposal yet.' : 'Ready for a proposal.'}`); process.exitCode = bad ? 1 : 0; };

if (what === 'write') {
  const T = { ...(WORDS[B.lang] || WORDS.en), ...(B.labels || {}) }; if (!WORDS[B.lang] && !B.labels) fix(`No headings for "${B.lang}" yet. Put them in "labels", with the keys of WORDS.en in intake.mjs.`);
  const day = new Date(`${B.date || today}T12:00:00Z`).toLocaleDateString({ en: 'en-GB', nl: 'nl-NL', de: 'de-DE' }[B.lang] || B.lang, { day: 'numeric', month: 'long', year: 'numeric' }), out = [`# ${T.brief}: ${B.client}`, '', `${T.made} ${day}${B.site ? ` · ${B.site}` : ''}`, '', `## ${T.sum}`, '', B.summary, ''], items = (h, l) => { if (l?.length) out.push(`### ${h}`, '', ...l.map((i) => `- ${i}`), ''); };
  for (const g of Object.keys(GROUPS)) { const rows = [...list.filter((x) => x.group === g && A[x.id]?.say), ...Object.entries(A).filter(([id, a]) => /^x-/.test(id) && a.say && (a.group || 'practical') === g).map(([id]) => ({ id }))]; if (!rows.length && !(g === 'work' && B.must?.length)) continue; out.push(`## ${T.g[g]}`, ''); for (const x of rows) { const a = A[x.id], tag = T.by[a.by]; out.push(`${a.title ? `**${a.title}** ` : ''}${a.say}${tag ? ` *(${tag})*` : ''}`, ''); } if (g === 'work') { items(T.must, B.must); items(T.later, B.later); items(T.not, B.not); } }
  if (B.risks?.length) out.push(`## ${T.risks}`, '', ...B.risks.map((r) => `- ${typeof r === 'string' ? r : `${r.what} ${r.do || ''}`.trim()}`), '');
  const ask = Object.entries(A).filter(([, a]) => a.by === 'ask').map(([id, a]) => a.ask || (fix(`${id}: write the question for the client in "ask", in their language.`), id)); out.push(`## ${T.open}`, '', ...(ask.length ? ask.map((x, i) => `${i + 1}. ${x}`) : [T.none]), ''); if (ask.length > 5) look(`${ask.length} questions for the client. More than five in a mail do not get answered; which ones decide something?`);
  const file = join(dirname(resolve(arg)), 'brief.md'); writeFileSync(file, out.join('\n')); print(); console.log(`wrote ${relative(process.cwd(), file) || basename(file)}`);
} else print();
