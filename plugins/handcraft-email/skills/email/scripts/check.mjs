#!/usr/bin/env node
/*
 * check.mjs: reads an HTML email and reports what breaks in Outlook, Gmail or Apple Mail,
 * what hurts readers, and what looks generated. Node 22, no packages.
 *
 *   node check.mjs <email.html> [more...] [--kind marketing|transactional] [--json] [--allow id,id]
 *
 * --kind defaults to marketing, which needs an unsubscribe link and an address.
 * Exit code 1 when there is a FIX. Every id is explained in references/build.md.
 * To keep something on purpose: --allow <id>, or  handcraft-allow: <id>  in a comment.
 */
import { readFileSync, statSync } from 'node:fs';

const argv = process.argv.slice(2), json = argv.includes('--json');
const opt = (k) => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : null);
const files = argv.filter((a, i) => !a.startsWith('--') && !['--kind', '--allow'].includes(argv[i - 1]));
if (!files.length) { console.error('Usage: node check.mjs <email.html> [--kind marketing|transactional] [--json]'); process.exit(2); }
const kind = opt('--kind') || 'marketing';

const lineOf = (s, i) => s.slice(0, i).split('\n').length;
let totalFix = 0; const report = [];

for (const file of files) {
  const raw = readFileSync(file, 'utf8').replace(/\r\n?/g, '\n'), bytes = statSync(file).size;
  const allow = new Set([...(opt('--allow') || '').split(',').filter(Boolean), ...[...raw.matchAll(/handcraft-allow:\s*([\w-]+)/g)].map((m) => m[1])]);
  const found = [];
  const say = (level, id, at, msg) => { if (!allow.has(id)) found.push({ level, id, line: at == null ? null : lineOf(raw, at), msg }); };
  const all = (re, s = raw) => [...s.matchAll(re)];

  // keep Outlook conditionals visible to the checks below, but not other comments
  const noCom = raw.replace(/<!--(?!\[if|<!\[endif|\[endif)[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ' '));
  const head = noCom.match(/<head\b[\s\S]*?<\/head>/i)?.[0] || '';
  const styleBlocks = all(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, noCom).map((m) => m[1]).join('\n');
  const body = noCom.replace(/<head\b[\s\S]*?<\/head>/i, (m) => m.replace(/[^\n]/g, ' '));

  /* ---- leftovers ---- */
  for (const m of all(/\{\{[A-Z][A-Z0-9_]*\}\}/g, noCom).slice(0, 6)) say('FIX', 'placeholder', m.index, `${m[0]} from the kit is still in the email.`);
  for (const m of all(/lorem ipsum|example\.(?:com|org)|\[CHECK:[^\]]*\]/gi, body).slice(0, 4)) say('FIX', 'placeholder', m.index, `"${m[0]}" is still in the email.`);

  /* ---- skeleton ---- */
  if (!/^\s*<!doctype html>/i.test(raw)) say('FIX', 'skeleton', 0, 'No <!DOCTYPE html> at the top.');
  if (!/<html\b[^>]*\blang=/i.test(raw)) say('FIX', 'skeleton', 0, 'No lang on <html>: screen readers guess the language.');
  if (!/<meta[^>]+charset/i.test(head)) say('FIX', 'skeleton', 0, 'No <meta charset="utf-8">: accents may break.');
  if (!/<meta[^>]+name="viewport"/i.test(head)) say('FIX', 'skeleton', 0, 'No viewport meta: phones show the email zoomed out.');
  if (!/<title>[^<]+<\/title>/i.test(head)) say('LOOK', 'skeleton', 0, 'No <title>. Set it to the subject.');
  if (!/color-scheme/i.test(head)) say('LOOK', 'dark-mode', 0, 'No color-scheme meta or dark mode styles. Look at it in dark mode; see build.md.');
  if (/<link\b[^>]*rel="stylesheet"[^>]*>/i.test(head) && !/fonts\.googleapis|fonts\.bunny|typekit|use\.fontawesome/i.test(head.match(/<link\b[^>]*rel="stylesheet"[^>]*>/i)[0])) say('FIX', 'external-css', head.indexOf('<link'), 'An external stylesheet. Email clients do not load it: inline the styles.');
  if (/<script\b/i.test(raw)) say('FIX', 'script', raw.search(/<script\b/i), 'Script in an email. Every client removes it, and spam filters notice.');
  for (const [re, what] of [[/<form\b/i, 'A form'], [/<iframe\b/i, 'An iframe'], [/<video\b/i, 'A video tag'], [/<embed\b|<object\b/i, 'An embed']]) { const i = body.search(re); if (i >= 0) say('FIX', 'unsupported', i, `${what}: most clients drop it. Link to a page instead.`); }

  /* ---- layout ---- */
  const inline = all(/style="([^"]*)"/gi, body).map((m) => ({ css: m[1], at: m.index }));
  for (const { css, at } of inline) {
    if (/display\s*:\s*(?:flex|grid|inline-flex)|(?<![-\w])position\s*:\s*(?:absolute|fixed|relative|sticky)|(?<![-\w])gap\s*:/i.test(css)) { say('FIX', 'no-modern-layout', at, `"${css.match(/display\s*:\s*\w+|position\s*:\s*\w+|gap\s*:[^;]+/i)[0]}": Outlook and Gmail ignore or break it. Use tables.`); break; }
  }
  for (const { css, at } of inline) if (/(?<![-\w])float\s*:/i.test(css)) { say('LOOK', 'no-modern-layout', at, 'float: unreliable in Outlook. Tables or the kit\'s columns.'); break; }
  const modern = all(/var\(--|calc\(|clamp\(|min\(|max\(|rgba?\([^)]*,\s*0?\.\d|hsla?\(/gi, body);
  if (modern.length) say('FIX', 'modern-css', modern[0].index, `"${modern[0][0]}" in an inline style. Outlook and Gmail need plain hex and pixel values.`);
  const tables = all(/<table\b[^>]*>/gi, body), noRole = tables.filter((m) => !/role="presentation"/i.test(m[0]));
  if (noRole.length) say('LOOK', 'table-role', noRole[0].index, `${noRole.length} of ${tables.length} tables without role="presentation". A screen reader announces them as data tables. Keep it only on a real data table.`);
  if (tables.length && !/<!--\[if mso\]>[\s\S]*?<table/i.test(raw) && /max-width\s*:\s*\d+px/i.test(body)) say('LOOK', 'outlook-width', null, 'max-width without an Outlook ghost table: Outlook on Windows ignores max-width and stretches the email.');
  if (!tables.length) say('FIX', 'no-modern-layout', null, 'No tables: Outlook will not hold the layout together.');
  const elems = all(/<(?:td|p|a|h[1-6]|span|div|table)\b[^>]*>/gi, body).length, styled = inline.length;
  if (elems > 10 && styled < elems * 0.3 && styleBlocks.length > 200) say('LOOK', 'style-only', null, `Only ${styled} of ${elems} elements carry inline styles. Some clients drop the <style> in the head; inline what matters.`);
  if (styleBlocks.length > 16000) say('FIX', 'style-size', null, `${Math.round(styleBlocks.length / 1000)} KB of CSS in <style>. Gmail drops the whole block above about 16 KB.`);

  /* ---- type ---- */
  const small = inline.filter(({ css }) => { const m = css.match(/font-size\s*:\s*(\d+(?:\.\d+)?)px/i); return m && +m[1] < 14 && +m[1] > 2; });
  if (small.length) say('LOOK', 'tiny-text', small[0].at, `${small.length} place${small.length > 1 ? 's' : ''} with text under 14px. Body 16px, small print 14px at least.`);
  const centred = all(/<(?:p|td)\b[^>]*(?:align="center"|text-align\s*:\s*center)[^>]*>([\s\S]*?)<\/(?:p|td)>/gi, body).filter((m) => m[1].replace(/<[^>]+>/g, '').trim().split(/\s+/).length > 30);
  if (centred.length) say('LOOK', 'centred-text', centred[0].index, 'A centred paragraph of more than 30 words. Long text reads better left-aligned.');

  /* ---- images ---- */
  for (const m of all(/<img\b[^>]*>/gi, body)) {
    const tag = m[0], src = tag.match(/src="([^"]*)"/i)?.[1] || '';
    if (!/\balt="/i.test(tag)) say('FIX', 'img-alt', m.index, `An image without alt: ${src.slice(0, 60)}. Describe it, or alt="" for decoration.`);
    if (!/\bwidth="\d+"/i.test(tag)) say('FIX', 'img-width', m.index, `An image without a width attribute: ${src.slice(0, 60)}. Outlook shows it at its full pixel size.`);
    if (src && !/^(?:https:|cid:|\{\{|\*\||\{\$|%)/i.test(src)) say('FIX', 'relative-src', m.index, `"${src.slice(0, 60)}" is not an https:// address. The image has to be online.`);
    if (/\.svg(?:\?|$)/i.test(src) || /^data:image\/svg/i.test(src)) say('FIX', 'svg', m.index, 'An SVG image: Gmail and Outlook do not show it. Use a PNG at twice the size.');
    if (/^data:/i.test(src)) say('LOOK', 'img-data', m.index, 'An image embedded as data: many clients block it, and it makes the email heavy.');
    const alt = tag.match(/alt="([^"]*)"/i)?.[1] || '';
    if (/\b(?:button|knop|shop now|bestel|order now|click)\b/i.test(alt + src)) say('LOOK', 'image-button', m.index, 'Looks like a button made of an image. Use the kit\'s button: it works with images off.');
    const w = +(tag.match(/\bwidth="(\d+)"/i)?.[1] || 0);
    if (w >= 400 && alt.split(/\s+/).length > 12) say('LOOK', 'text-image', m.index, 'A wide image with a long alt text: is the text in the picture? Put words in HTML.');
  }
  const bgImg = all(/background(?:-image)?\s*:\s*url\(|background="[^"]+\.(?:jpe?g|png|gif)/gi, body);
  if (bgImg.length && !/v:fill|v:rect|v:image/i.test(raw)) say('LOOK', 'bg-image', bgImg[0].index, 'A background image without a VML version: Outlook on Windows shows only the background colour behind it.');

  /* ---- links ---- */
  for (const m of all(/<a\b[^>]*>/gi, body)) {
    const href = m[0].match(/href="([^"]*)"/i)?.[1];
    if (href == null || href === '' || href === '#' || /^javascript:/i.test(href)) { say('FIX', 'bad-link', m.index, `A link to "${href ?? ''}". Every link needs a real address.`); continue; }
    if (!/^(?:https?:|mailto:|tel:|sms:|\{\{|\{%|\*\||\{\$|%%|\[)/i.test(href)) say('FIX', 'bad-link', m.index, `"${href.slice(0, 60)}" is not a full address. Use https://.`);
    else if (/^http:/i.test(href)) say('LOOK', 'bad-link', m.index, `"${href.slice(0, 60)}" is http, not https.`);
  }
  const vague = all(/<a\b[^>]*>\s*(?:<[^>]+>\s*)*(click here|klik hier|here|hier|learn more|lees meer|read more|meer info|more|discover|ontdek)\s*(?:<[^>]+>\s*)*<\/a>/gi, body);
  if (vague.length) say('LOOK', 'vague-link', vague[0].index, `A link that says "${vague[0][1]}". Say where it goes or what happens.`);

  /* ---- first lines, size, law ---- */
  const pre = body.match(/<div[^>]*display\s*:\s*none[^>]*>([\s\S]*?)<\/div>/i);
  const preText = pre ? pre[1].replace(/&#847;|&zwnj;|&nbsp;|&#8203;|&#8204;|<[^>]+>/g, '').replace(/\s+/g, ' ').trim() : '';
  if (!pre || !preText) say('LOOK', 'preheader', null, 'No preheader. The inbox will show the first words of the email instead.');
  else if (preText.length < 30 || preText.length > 140) say('LOOK', 'preheader', pre.index, `Preheader of ${preText.length} characters: aim for 40 to 110.`);
  if (bytes > 102 * 1024) say('FIX', 'clipped', null, `${Math.round(bytes / 1024)} KB: Gmail cuts emails above 102 KB, hiding the end and the unsubscribe link.`);
  else if (bytes > 85 * 1024) say('LOOK', 'clipped', null, `${Math.round(bytes / 1024)} KB: close to Gmail's 102 KB limit. ESPs add tracking on top.`);
  const text = body.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ');
  if (kind === 'marketing') {
    if (!/unsubscribe|uitschrijven|afmelden|\*\|UNSUB\|\*|\{%\s*unsubscribe|\{\{\s*unsubscribe|\{\$unsubscribe\}|abmelden|désabonner/i.test(raw)) say('FIX', 'no-unsubscribe', null, 'No unsubscribe link. Every marketing email needs one (and --kind transactional for order or password mails).');
    if (!/\b\d{4}\s?[A-Z]{2}\b|\b\d{4,5}\b[^<\n]{0,40}(?:[A-Z][a-z]+)|street|straat|weg\b|laan\b|plein\b|road|avenue/i.test(text)) say('LOOK', 'no-address', null, 'No postal address found. Marketing email should say who sends it and where.');
  }
  for (const m of all(/(?:we(?:'| a)re (?:thrilled|excited|delighted) to|don'?t miss out|unlock (?:exclusive|your)|elevate your|your journey|exciting news|we zijn (?:verheugd|enthousiast)|mis het niet|ontgrendel)/gi, text).slice(0, 3)) say('LOOK', 'generated-words', null, `"${m[0]}": a phrase of generated email. Say the news.`);
  if (/\{\{\s*first_name\s*\}\}|\*\|FNAME\|\*/i.test(raw) && !/default|\|\|/i.test(raw.match(/\{\{\s*first_name[^}]*\}\}|\*\|FNAME\|\*/i)[0])) say('LOOK', 'merge-fallback', null, 'A first-name merge tag without a fallback: an empty name gives "Hi ,". Set a default in the ESP or the tag.');

  found.sort((a, b) => (a.level === b.level ? (a.line || 0) - (b.line || 0) : a.level === 'FIX' ? -1 : 1));
  const fix = found.filter((f) => f.level === 'FIX').length; totalFix += fix;
  report.push({ file, kind, kb: Math.round(bytes / 102.4) / 10, preheader: preText, fix, look: found.length - fix, found });
}

if (json) console.log(JSON.stringify(report, null, 1));
else for (const r of report) {
  if (report.length > 1) console.log(`\n${r.file}`);
  for (const f of r.found) console.log(`${f.level.padEnd(5)} ${f.id.padEnd(16)} ${f.line ? `line ${f.line}` : ''}\n      ${f.msg}`);
  console.log(`${r.found.length ? '\n' : ''}${r.kb} KB, ${r.kind}${r.preheader ? `, preheader "${r.preheader.slice(0, 80)}${r.preheader.length > 80 ? '…' : ''}"` : ''}. ${r.fix} to fix, ${r.look} to look at.`);
}
process.exit(totalFix ? 1 : 0);
