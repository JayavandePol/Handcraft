#!/usr/bin/env node
/*
 * law.mjs: holds the legal research against its own sources. Node 22, no packages.
 *
 *   node law.mjs --new --country NL [--sells NL,BE] [--out launch/law.json]     an empty record with every question
 *   node law.mjs <law.json> [--report launch/law.md] [--offline] [--max-age 60]
 *
 * It opens every source again and looks for the quoted sentence on that page. It also
 * checks that every question has an answer, that sources are official, that each rule has
 * two, and that nothing is old. It cannot judge whether a rule was understood well: that
 * is the second reading in references/country.md. Exit code 1 when there is a FIX.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { decode, follow } from './site.mjs';

const argv = process.argv.slice(2), opt = (k) => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : null), today = new Date().toISOString().slice(0, 10);
const topics = JSON.parse(readFileSync(new URL('../references/topics.json', import.meta.url), 'utf8'));
if (argv.includes('--new')) {
  const country = (opt('--country') || '').toUpperCase(), out = resolve(opt('--out') || 'launch/law.json');
  if (!/^[A-Z]{2}$/.test(country)) { console.error('Which country? Ask the user, then: node law.mjs --new --country NL [--sells NL,BE]'); process.exit(2); }
  if (existsSync(out)) { console.error(`${out} exists already. Update it, or move it away first.`); process.exit(2); }
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify({ country, sells_to: (opt('--sells') || country).toUpperCase().split(','), language: 'en', researched: today, facts: { legal_form: '', people: '', turnover: '', customers: '', does: [] }, second_reading: '', rules: topics.map((t) => ({ topic: t.id, applies: 'open', because: '', rule: '', law: '', from: '', sources: [], site: { status: 'open', where: '', todo: '' } })).flatMap((r) => { const other = (opt('--sells') || '').toUpperCase().split(',').filter((c) => c && c !== country); return r.topic === 'abroad' && other.length ? other.map((c) => ({ ...r, country: c })) : [r]; }) }, null, 2) + '\n');
  console.log(`wrote ${out} with ${topics.length} questions. Answer them with references/country.md.`); process.exit(0);
}
const file = argv.find((a, i) => !a.startsWith('--') && !['--report', '--max-age', '--country', '--sells', '--out'].includes(argv[i - 1]));
if (!file || !existsSync(file)) { console.error('Usage: node law.mjs --new --country NL   |   node law.mjs <law.json> [--report law.md] [--offline] [--max-age 60]'); process.exit(2); }
let law; try { law = JSON.parse(readFileSync(file, 'utf8')); } catch (e) { console.error(`${file} is not valid JSON: ${e.message}`); process.exit(2); }

/* ---- who may speak: parliaments, governments, regulators and the public bodies that advise businesses ---- */
const OFFICIAL = [
  /(^|\.)europa\.eu$/, /(^|\.)(gov|mil)$/, /(^|\.)(gov|gob|gouv|gub|govt)\.[a-z]{2}$/, /(^|\.)(gv\.at|gc\.ca|admin\.ch|government\.nl)$/, /(^|\.)go\.(jp|kr|id|th|ke|tz|ug|cr)$/,
  /(^|\.)(overheid|rijksoverheid|kvk|belastingdienst|acm|consuwijzer|autoriteitpersoonsgegevens|afm|nvwa|digitoegankelijk|rechtspraak|raadvanstate|rdi)\.nl$/,
  /(^|\.)(fgov|belgium|gegevensbeschermingsautoriteit|autoriteprotectiondonnees|dataprotectionauthority|fsma|bipt|vlaanderen|wallonie|bosa)\.be$/,
  /(^|\.)(bund|gesetze-im-internet|bmj|bmjv|bmas|bmwk|bundesregierung|bundesnetzagentur|bundesfachstelle-barrierefreiheit|bfit-bund|datenschutzkonferenz-online|datenschutz|bayern|nrw|niedersachsen|berlin|hessen|baden-wuerttemberg|verpackungsregister|bundesgerichtshof|ihk)\.(de|org)$/,
  /(^|\.)(cnil|legifrance|service-public|autoritedelaconcurrence|arcom)\.fr$/, /(^|\.)(ico|asa|fca|ofcom)\.org\.uk$/, /(^|\.)(police|parliament|nhs)\.uk$/,
  /(^|\.)(gov|irishstatutebook|dataprotection|ccpc|citizensinformation|oireachtas|nda)\.ie$/, /(^|\.)(wko|dsb|ris\.bka\.gv|konsumentenfragen)\.at$/, /(^|\.)(garanteprivacy|normattiva|agcm|agcom|gazzettaufficiale)\.it$/, /(^|\.)(boe|aepd|cnmc)\.es$/, /(^|\.)(cnpd|consumidor|anacom|dre|diariodarepublica)\.pt$/, /(^|\.)(public|legilux|guichet|cnpd)\.lu$/,
  /(^|\.)(retsinformation|datatilsynet|forbrugerombudsmanden|virk|erhvervsstyrelsen|digst)\.dk$/, /(^|\.)(riksdagen|imy|konsumentverket|pts|verksamt|digg)\.se$/, /(^|\.)(lovdata|datatilsynet|forbrukertilsynet|uutilsynet|altinn|regjeringen|nkom)\.no$/, /(^|\.)(finlex|tietosuoja|kkv|traficom|suomi)\.fi$/, /(^|\.)(sejm|uodo|uokik|biznes)\.pl$/,
  /(^|\.)canada\.ca$/, /(^|\.)(legisquebec\.gouv\.qc|priv\.gc|quebec|ontario)\.ca$/, /(^|\.)(accc|oaic|legislation)\.gov\.au$/, /(^|\.)(coe|un|w3)\.(int|org)$/,
];
const official = (u) => { try { const h = new URL(u).hostname.toLowerCase(); return OFFICIAL.some((r) => r.test(h)); } catch { return false; } };
const DUTY = /gesetze-im-internet|wetten\.overheid|legifrance|legislation\.gov|eur-lex|ejustice|irishstatutebook|ris\.bka|fedlex|normattiva|boe\.es|ecfr\.gov|uscode|leginfo|congress\.gov|laws-lois|lovdata|finlex|riksdagen|retsinformation|isap\.sejm|diariodarepublica|legilux|legislation/;
const kindOf = (s) => (s.kind === 'law' || DUTY.test(s.url) ? 'law' : s.kind || 'authority');

/* ---- is that sentence really there? ---- */
const plain = (s) => decode(s).normalize('NFKC').replace(/[\u00ad\u200b-\u200d\ufeff]/g, '').replace(/[‘’‚‛´`]/g, "'").replace(/[“”„‟«»]/g, '"').replace(/[‐-―−]/g, '-').replace(/\s+/g, ' ').replace(/\s*([.,;:!?()"'])\s*/g, '$1').toLowerCase().trim();
const strip = (h) => h.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(script|style|template)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<\/?(?:span|a|b|i|em|strong|sup|sub|abbr|mark|u|wbr|small|q|cite)\b[^>]*>/gi, '').replace(/<[^>]+>/g, ' ');
const opened = new Map();
async function read(url) {
  if (!opened.has(url)) opened.set(url, (async () => {
    const r = await follow(url); if (!r.status) return { why: `no connection (${r.error})` };
    if (r.status >= 400) return { why: `answers ${r.status}`, gone: r.status === 404 || r.status === 410 };
    const kind = r.headers.get('content-type') || ''; if (/pdf/.test(kind)) return { why: 'a PDF, which this script cannot read' };
    const raw = r.body.toString('utf8'), t = plain(strip(raw)); if (r.status === 202 || t.length < 400 || /just a moment|enable javascript|captcha|are you a robot/i.test(t.slice(0, 600))) return { why: 'shows a script nothing (it wants a browser)' };
    return { text: t, whole: plain(raw.replace(/\\u([\da-f]{4})/gi, (m, h) => String.fromCharCode(parseInt(h, 16))).replace(/\\?<[^>]+>/g, ' ')) };
  })());
  return opened.get(url);
}

const notes = [], say = (level, topic, msg) => notes.push({ level, topic, msg }), days = (d) => Math.round((Date.parse(today) - Date.parse(d)) / 864e5), isDate = (d) => /^\d{4}-\d\d-\d\d$/.test(d || '') && !Number.isNaN(Date.parse(d));
const maxAge = Number(opt('--max-age') || 60), offline = argv.includes('--offline'), rules = law.rules || []; let checked = 0, found = 0, byHand = 0;

if (!/^[A-Z]{2}$/.test(law.country || '')) say('FIX', 'record', 'No country. Ask the user; do not guess it from the site.');
if (!isDate(law.researched)) say('FIX', 'record', 'No date of research.'); else if (days(law.researched) > maxAge) say('FIX', 'record', `Researched ${days(law.researched)} days ago. Do it again before going live.`); else if (days(law.researched) < 0) say('FIX', 'record', 'The date of research is in the future.');
for (const k of ['legal_form', 'people', 'customers']) if (!law.facts?.[k]) say('LOOK', 'record', `facts.${k} is empty, while rules depend on it.`);
if (!law.second_reading) say('FIX', 'record', 'No second reading yet: read every source again with fresh eyes, then write in second_reading what changed.');
for (const t of topics) if (!rules.some((r) => r.topic === t.id)) say('FIX', t.id, 'No answer to this question.');
for (const c of (law.sells_to || []).filter((c) => c !== law.country)) if (!rules.some((r) => r.topic === 'abroad' && r.country === c && ['yes', 'no', 'unsure'].includes(r.applies))) say('FIX', 'abroad', `Sells to ${c}, but nothing was looked up for ${c} (a rule with topic "abroad" and country "${c}").`);
for (const r of rules) {
  const t = r.topic || '?', src = r.sources || [];
  if (!topics.some((x) => x.id === t)) say('LOOK', t, 'Not one of the questions in topics.json. Fine if it is a rule of this trade.');
  if (!['yes', 'no', 'unsure'].includes(r.applies)) { say('FIX', t, 'Still open.'); continue; }
  if (!r.because) say('FIX', t, `"${r.applies}" without a reason.`);
  if (r.applies === 'unsure') { say('LOOK', t, `Not settled: ${r.because || r.rule}. Tell the user who can answer it.`); }
  if (r.applies === 'no' && !src.length && /exempt|small|micro|size|turnover|threshold|uitgezonder|vrijgesteld|klein|omzet|ausgenommen|kleinst|umsatz|exon|seuil/i.test(r.because || '')) say('FIX', t, 'Does not apply because of an exemption, but no source for the exemption.');
  if (r.applies === 'yes') {
    if (!r.rule) say('FIX', t, 'No rule written down.');
    if (!r.law) say('LOOK', t, 'No article of law named.');
    if (r.from && !isDate(r.from)) say('FIX', t, `"from" is not a date like 2026-06-19: ${r.from}`);
    if (new Set(src.map((s) => s.url)).size < 2) say('FIX', t, `${src.length ? 'One source' : 'No source'}. A rule needs two: the law, and the authority that explains it.`);
    if (src.length && !src.some((s) => official(s.url))) say('FIX', t, 'No official source.');
    else if (src.length && !src.some((s) => kindOf(s) === 'law')) say('LOOK', t, 'The text of the law itself is not among the sources.');
    if (!['ok', 'fix', 'missing', 'ask'].includes(r.site?.status)) say('FIX', t, 'Not compared with the site yet (site.status).'); else if (['fix', 'missing'].includes(r.site.status) && !r.site.todo) say('FIX', t, 'Something is wrong on the site, but not what to do about it.');
  }
  for (const s of src) {
    let host; try { host = new URL(s.url).hostname; } catch { say('FIX', t, `Not an address: ${s.url}`); continue; }
    if (!official(s.url)) say(s.why_trusted ? 'LOOK' : 'FIX', t, `${host} is not on the list of official sites${s.why_trusted ? `. Kept because: ${s.why_trusted}` : '. Find the official page, or fill in why_trusted.'}`);
    if (!s.quote || s.quote.length < 25) { say('FIX', t, `No sentence quoted from ${host}.`); continue; }
    if (offline) continue; checked++;
    const page = await read(s.url);
    if (page.text) { const parts = plain(s.quote).split(/\s*(?:\[\.\.\.\]|\[…\]|\.\.\.)\s*/).filter((x) => x.length > 7); if (parts.every((q) => page.text.includes(q) || page.whole.includes(q))) { found++; s.confirmed = today; } else { delete s.confirmed; say('FIX', t, `The quoted sentence is not on ${s.url}. Read the page again: it changed, or the quote is not exact.`); } }
    else if (page.gone) say('FIX', t, `${s.url} is gone (${page.why}).`);
    else if (isDate(s.opened) && days(s.opened) <= maxAge) { byHand++; say('LOOK', t, `${host} ${page.why}. Read by hand on ${s.opened}; the script could not confirm it.`); }
    else say('FIX', t, `${host} ${page.why}. Open the page yourself, compare the sentence, and set "opened" to today.`);
  }
}
if (!offline) writeFileSync(file, JSON.stringify(law, null, 2) + '\n');

/* ---- the report for the user ---- */
const WORDS = {
  en: { title: 'Legal check', on: 'researched on', todo: 'To do on the site', ok: 'In order', ask: 'Needs an answer from you or an adviser', no: 'Does not apply', soon: 'Coming', sources: 'Sources', from: 'from', confirmed: 'sentence found on the page on', hand: 'read by hand on', not: 'NOT CONFIRMED', small: 'This is research, not legal advice. Every rule comes from the pages below, read on the date above. Have a lawyer look at what matters most to you.', none: 'Nothing.' },
  nl: { title: 'Juridische controle', on: 'uitgezocht op', todo: 'Nog te doen op de site', ok: 'In orde', ask: 'Hier is een antwoord van jou of een adviseur nodig', no: 'Geldt niet', soon: 'Komt eraan', sources: 'Bronnen', from: 'vanaf', confirmed: 'zin teruggevonden op', hand: 'met de hand gelezen op', not: 'NIET BEVESTIGD', small: 'Dit is onderzoek, geen juridisch advies. Elke regel komt van de pagina\'s hieronder, gelezen op de datum hierboven. Laat een jurist kijken naar wat voor jou het zwaarst weegt.', none: 'Niets.' },
  de: { title: 'Rechtliche Prüfung', on: 'recherchiert am', todo: 'Auf der Website zu tun', ok: 'In Ordnung', ask: 'Hier braucht es eine Antwort von Ihnen oder einer Beratung', no: 'Gilt nicht', soon: 'Kommt bald', sources: 'Quellen', from: 'ab', confirmed: 'Satz auf der Seite gefunden am', hand: 'von Hand gelesen am', not: 'NICHT BESTÄTIGT', small: 'Das ist Recherche, keine Rechtsberatung. Jede Regel stammt von den Seiten unten, gelesen am oben genannten Datum. Lassen Sie prüfen, was für Sie am wichtigsten ist.', none: 'Nichts.' },
};
if (opt('--report')) {
  const w = WORDS[law.language] || WORDS.en, out = resolve(opt('--report')), refs = [], ref = (r) => (r.sources || []).map((s) => { let i = refs.findIndex((x) => x.url === s.url && x.quote === s.quote); if (i < 0) i = refs.push(s) - 1; return `[${i + 1}]`; }).join('');
  const soon = (r) => isDate(r.from) && r.from > today, yes = rules.filter((r) => r.applies === 'yes');
  const block = (head, list, line) => `## ${head}\n\n${list.length ? list.map(line).join('\n') : w.none}\n`;
  const full = (r) => `- **${r.rule}** ${r.law ? `(${r.law}${r.from ? `, ${w.from} ${r.from}` : ''}) ` : ''}${ref(r)}${r.site?.todo ? `\n  ${r.site.todo}` : ''}${r.site?.where ? `\n  \`${r.site.where}\`` : ''}${r.conflict ? `\n  ${r.conflict}` : ''}`;
  const parts = [`# ${w.title}: ${law.country}${(law.sells_to || []).filter((c) => c !== law.country).length ? ` + ${law.sells_to.filter((c) => c !== law.country).join(', ')}` : ''}\n`, `${w.on} ${law.researched}. ${w.small}\n`,
    block(w.todo, yes.filter((r) => !soon(r) && ['fix', 'missing'].includes(r.site?.status)), full), block(w.ask, rules.filter((r) => r.applies === 'unsure' || r.applies === 'open' || (r.applies === 'yes' && !soon(r) && !['ok', 'fix', 'missing'].includes(r.site?.status))), (r) => (r.rule ? full(r) : `- ${r.name || r.topic}: ${r.because || '?'}`)),
    block(w.soon, yes.filter(soon), full), block(w.ok, yes.filter((r) => !soon(r) && r.site?.status === 'ok'), full), block(w.no, rules.filter((r) => r.applies === 'no'), (r) => `- ${r.name || r.topic}: ${r.because} ${ref(r)}`.trimEnd())];
  parts.push(`## ${w.sources}\n\n${refs.map((s, i) => `${i + 1}. [${s.title || s.url}](${s.url})${s.confirmed ? `, ${w.confirmed} ${s.confirmed}` : s.opened ? `, ${w.hand} ${s.opened}` : `, **${w.not}**`}\n   > ${s.quote || '?'}`).join('\n') || w.none}\n`);
  mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, parts.join('\n')); console.log(`wrote ${out}\n`);
}
const seen = new Set(), list = notes.filter((n) => { const k = n.level + n.topic + n.msg; if (seen.has(k)) return false; seen.add(k); return true; }).sort((a, b) => (a.level === b.level ? 0 : a.level === 'FIX' ? -1 : 1)), fixes = list.filter((n) => n.level === 'FIX').length;
for (const n of list) console.log(`${n.level.padEnd(5)} ${n.topic.padEnd(14)} ${n.msg}`);
console.log(`\n${rules.filter((r) => r.applies === 'yes').length} rules apply, ${rules.filter((r) => r.applies === 'no').length} do not, ${rules.filter((r) => !['yes', 'no'].includes(r.applies)).length} open.`);
console.log(offline ? 'Sources not opened (--offline).' : `${found} of ${checked} quotes found on their page${byHand ? `, ${byHand} read by hand` : ''}. ${fixes} to fix, ${list.length - fixes} to look at.`);
process.exitCode = fixes ? 1 : 0;
