#!/usr/bin/env node
/*
 * check.mjs: reads a text and reports what makes it sound generated, the characters
 * nobody sees, and leftovers from a chat. Node 22, no packages.
 *
 *   node check.mjs <file> [more...] [--lang nl|en|de] [--form linkedin|instagram|web|print|report|email|plain]
 *                  [--json] [--allow id,id]
 *   node check.mjs - < text.txt
 *
 * Reads .txt, .md and .html (the visible text). Knows Dutch, English and German; the language is
 * guessed from the text unless --lang says it. Exit code 1 when there is a FIX.
 * A LOOK is a question, not a verdict. Every id is explained in references/tells.md.
 * To keep something on purpose: --allow <id>, or  handcraft-allow: <id>  in a comment.
 */
import { readFileSync } from 'node:fs';
import { extname } from 'node:path';
import { scan } from './chars.mjs';

const argv = process.argv.slice(2), json = argv.includes('--json');
const opt = (k) => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : null);
const files = argv.filter((a, i) => (a === '-' || !a.startsWith('--')) && !['--lang', '--form', '--allow'].includes(argv[i - 1]));
if (!files.length) { console.error('Usage: node check.mjs <file> [--lang nl|en|de] [--form linkedin|instagram|web|print|report|email|plain] [--json]'); process.exit(2); }
const FORMS = ['linkedin', 'instagram', 'web', 'print', 'report', 'email', 'plain'];
if (opt('--form') && !FORMS.includes(opt('--form'))) { console.error(`--form is one of ${FORMS.join(', ')}`); process.exit(2); }

// word lists: a string is a regular expression matched as a whole word, case-insensitive
const W = {
  en: {
    buzzword: ['delv(?:e|es|ed|ing)', 'tapestry', 'testament', 'realm', 'landscape', 'navigat(?:e|es|ed|ing)', 'elevat(?:e|es|ed|ing)', 'unlock(?:s|ed|ing)?', 'unleash(?:es|ed|ing)?', 'seamless(?:ly)?', 'robust', 'leverag(?:e|es|ed|ing)', 'harness(?:es|ed|ing)?', 'embark(?:s|ed|ing)?', 'journey', 'game[- ]changer', 'cutting[- ]edge', 'revolutioni[sz](?:e|es|ed|ing)', 'transformative', 'pivotal', 'crucial', 'vital', 'foster(?:s|ed|ing)?', 'empower(?:s|ed|ing|ment)?', 'holistic', 'synerg(?:y|ies)', 'multifaceted', 'intricate', 'vibrant', 'bustling', 'nestled', 'boasts?', 'showcas(?:e|es|ed|ing)', 'underscor(?:e|es|ed|ing)', 'meticulous(?:ly)?', 'commendable', 'paramount', 'myriad', 'plethora', 'bespoke', 'curated', 'ever[- ]evolving', 'fast[- ]paced', 'dynamic', 'innovative', 'world[- ]class', 'best[- ]in[- ]class', 'state[- ]of[- ]the[- ]art'],
    'stock-phrase': ["in today'?s (?:fast[- ]paced|digital|ever[- ]changing|modern) (?:world|age|landscape|era)", 'in the ever[- ]evolving', "it'?s (?:important|worth) (?:to note|noting)", 'it is (?:important|worth) (?:to note|noting)', 'plays? an? (?:crucial|pivotal|vital|key) role', 'a testament to', 'rich tapestry', 'embark on a journey', 'look no further', "let'?s dive in", 'dive (?:deep )?into', 'in conclusion', 'at the end of the day', "here'?s the thing", "here'?s why", 'the best part\\?', 'let that sink in', "i'?m (?:thrilled|excited|delighted|humbled|honou?red) to (?:announce|share)", "i'?m humbled", 'without further ado', "whether you'?re an? [^.!?\\n]{1,40} or", 'to the next level', 'ready to [^.!?\\n]{1,60}\\?', 'unlock the (?:power|potential|secrets?) of', 'more than just an?', 'in the realm of', 'navigat(?:e|ing) the complexities'],
    calque: [],
  },
  nl: {
    buzzword: ['naadlo(?:os|ze)', 'cruciaa?le?', 'essenti(?:eel|ële|ele)', 'onmisbare?', 'baanbrekende?', 'revolutionaire?', 'transformatie(?:f|ve)', 'holistische?', 'synergie', 'innovatie(?:f|ve)', 'toonaangevende?', 'state[- ]of[- ]the[- ]art', 'op maat gemaakte?', 'ontzorg(?:en|t|d)', 'passie', 'gepassioneerde?', 'unieke?', 'optima(?:al|le)', 'krachtige?', 'betoverende?', 'verborgen parel', 'levendige?', 'bruisende?', 'ongeëvenaarde?', 'zorgvuldig samengestelde?', 'next level', 'game[- ]?changer'],
    'stock-phrase': ['in de (?:snel )?(?:veranderende|evoluerende|digitale) wereld', 'in het huidige (?:digitale )?landschap', 'in de wereld van vandaag', 'in de huidige tijd', 'duik (?:in|mee)', 'laten we (?:eens )?(?:kijken|erin duiken|beginnen)', '(?:belangrijk|goed) om op te merken', 'het is vermeldenswaard', 'speel(?:t|en) een (?:cruciale|belangrijke|sleutel)rol', 'speel(?:t|en) een cruciale rol', 'een bewijs van', 'een rijk palet', 'naar een hoger niveau', 'een wereld van verschil', 'of je nu [^.!?\\n]{1,60} of', 'ontdek de kracht van', 'ontgrendel', 'stap in de wereld van', 'in het hart van', 'kortom', 'samenvattend', 'al met al', 'in een notendop', 'maar dat is niet alles', 'hier is waarom', 'laat dat (?:even )?bezinken', 'ik ben trots om (?:te delen|aan te kondigen)', 'ik ben verheugd', 'klaar om [^.!?\\n]{1,60}\\?', 'benieuwd hoe\\?', 'kwaliteit staat (?:bij ons )?(?:hoog in het vaandel|voorop)', 'uw partner (?:in|voor)', 'jouw partner (?:in|voor)', 'de sleutel tot succes'],
    calque: ['aan het eind(?:e)? van de dag', 'op het einde van de dag', 'dat maakt (?:sense|zin)', 'maakt (?:geen )?sense', 'voel je vrij om', 'in termen van', 'neem een kijkje', 'dit is waar [^.!?\\n]{1,30} (?:binnenkomt|om de hoek komt)', 'heb een (?:geweldige|fijne) dag', 'ik kijk ernaar uit', 'het is aan jou', 'laat me je vertellen', 'excited', 'impact maken', 'een verschil maken'],
  },
  de: {
    buzzword: ['nahtlose?[nmrs]?', 'maßgeschneiderte?[nmrs]?', 'ganzheitliche?[nmrs]?', 'innovative?[nmrs]?', 'zukunftsweisende?[nmrs]?', 'wegweisende?[nmrs]?', 'bahnbrechende?[nmrs]?', 'revolutionäre?[nmrs]?', 'transformative?[nmrs]?', 'Synergien?', 'essenzielle?[nmrs]?', 'essentielle?[nmrs]?', 'unverzichtbare?[nmrs]?', 'einzigartige?[nmrs]?', 'leidenschaftliche?[nmrs]?', 'Leidenschaft', 'optimale?[nmrs]?', 'State of the Art', 'Mehrwert', 'Game[- ]?Changer', 'Next Level', 'facettenreiche?[nmrs]?', 'pulsierende?[nmrs]?', 'vielfältige?[nmrs]?', 'Herzstück', 'eintauchen', 'spannende Reise', '(?:deine|Ihre|unsere) Reise (?:zu|in)'],
    'stock-phrase': ['in der heutigen (?:schnelllebigen|digitalen|modernen) (?:Welt|Zeit)', 'in der sich (?:ständig|stetig|rasant) (?:verändernden|wandelnden|entwickelnden) Welt', 'in einer Welt, in der', 'es ist (?:wichtig|erwähnenswert) zu (?:beachten|erwähnen)', 'es ist erwähnenswert', 'spiel(?:t|en)[^.!?\\n]{0,40} eine (?:entscheidende|zentrale|Schlüssel)[- ]?[Rr]olle', 'eine (?:entscheidende|zentrale|Schlüssel)[- ]?[Rr]olle (?:spielen|spielt)', 'ein (?:Zeugnis|Beweis|Testament) für', 'tauche?n? (?:Sie |du )?(?:ein|tief) in', 'lass(?:t|en Sie)? uns (?:eintauchen|einen Blick werfen)', 'auf (?:das nächste|ein neues|ein höheres) (?:Level|Niveau)', 'egal,? ob [^.!?\n]{1,60} oder', 'entdecken Sie die Kraft', 'entfesseln', 'Ihr (?:Partner|Experte) (?:für|in)', 'dein (?:Partner|Experte) (?:für|in)', 'Qualität steht (?:bei uns )?an erster Stelle', 'zusammenfassend', 'abschließend lässt sich sagen', 'alles in allem', 'kurz gesagt', 'aber das ist noch nicht alles', 'hier ist (?:der Grund|warum)', 'bereit, [^.!?\n]{1,60}\?', 'der Schlüssel zum Erfolg', 'ich freue mich (?:sehr )?, (?:euch|Ihnen|dir) mitteilen zu (?:dürfen|können)', 'ich bin stolz, [^.!?\n]{0,40}(?:verkünden|teilen|bekanntzugeben)', 'mit Herz und Seele'],
    calque: ['Sinn machen', 'macht [^.!?\\n]{0,20}Sinn', 'am Ende des Tages', 'in (?:19|20)\\d\\d(?![\\d.,])', 'einen Unterschied machen', 'macht einen Unterschied', 'fühl(?:en Sie sich|t euch|e dich) frei', 'das ist, wo', 'hab(?:t| einen)? (?:einen )?(?:schönen|großartigen) Tag', 'ich erinnere (?:das|es|ihn|sie)', 'Impact', 'excited'],
  },
};
const LEVEL = { buzzword: 'LOOK', 'stock-phrase': 'FIX', calque: 'FIX' };
const SAY = { buzzword: 'A word generated text reaches for. Use the plain, exact word, or the fact it stands for.', 'stock-phrase': 'A stock phrase of generated text. Say the thing itself.', calque: 'English underneath the words. Write what a native speaker would say.' };

const OPENER = [/^(?:in today'?s|in a world where|imagine\b|picture this|have you ever (?:wondered|thought)|did you know\b|we live in a|as we navigate|stel je (?:eens )?voor|heb je je ooit afgevraagd|wist je dat|we leven in een (?:tijd|wereld)|in de huidige|in een wereld waarin|in de wereld van|in der heutigen|stell(?:t euch|en sie sich| dir)(?: einmal)? vor|hast du dich (?:schon )?(?:jemals |einmal |je )?gefragt|haben sie sich (?:schon )?(?:jemals |einmal )?gefragt|wusste(?:st du|n sie), dass|in einer welt, in der|wir leben in einer (?:zeit|welt))/iu];
const CLOSER = /(?:^|\n|[.!?]\s)(?:in conclusion|to sum up|in short|thoughts\?|agree\?|what do you think\??|what are your thoughts\??|let me know in the comments|kortom|samenvattend|tot slot|al met al|wat vind jij\??|wat vinden jullie\??|herkenbaar\??|eens\?|laat het (?:me )?weten in de comments|zusammenfassend|fazit:|abschließend|alles in allem|was (?:meint|denkt) ihr\??|was denkst du\??|wie seht ihr das\??|lass(?:t)? (?:es )?(?:mich|uns) (?:gerne )?in den kommentaren wissen)[^\n]*\s*$/iu;
const CHAT = /(?:^|\n)\s*(?:certainly|sure|absolutely|of course|natuurlijk|zeker|uiteraard)[!,.:]|here(?:'s| is) (?:a|an|the|your) (?:revised|rewritten|polished|improved|draft|version|post|caption|text|linkedin)|i hope (?:this|that) helps|let me know if you(?:'d)? (?:like|want|need)|as an ai\b|as a (?:large )?language model|feel free to (?:adjust|modify|tweak|change)|hier is (?:een|de|je|jouw) (?:herschreven |aangepaste |nieuwe |verbeterde )?(?:versie|tekst|post|caption)|ik hoop dat (?:dit|het) helpt|laat (?:me|het me) (?:gerust )?weten als je|wil je dat ik|(?:^|\n)\s*(?:natürlich|gerne|klar|selbstverständlich)[!,.:]\s*hier|hier (?:ist|sind) (?:eine?|die|der|deine?|ihre?) (?:überarbeitete |neue |verbesserte )?(?:version|text|beitrag|fassung|post)|ich hoffe,? (?:das|dies) hilft|lass(?:en sie)? (?:mich|es mich) wissen,? (?:ob|wenn)|als (?:eine )?ki\b|als sprachmodell/giu;
const PLACEHOLDER = /\[CHECK:[^\]]*\]|\[(?:CHECK|TODO|TBD|NAAM|NAME|BEDRIJF|COMPANY|DATUM|DATE|LINK|URL|PLAATS|CITY|PRIJS|PRICE|[A-Z][A-Za-z ]{1,25})\](?!\()|\{\{[^}\n]+\}\}|(?<![\w])XX+(?:[.,]XX)?%?(?![\w])|lorem ipsum/g;

const wb = (src) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${src})(?![\\p{L}\\p{N}])`, 'giu');
const words = (s) => s.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) || [];
const lineOf = (s, i) => s.slice(0, i).split('\n').length;

const decode = (s) => s.replace(/&nbsp;/g, ' ').replace(/&mdash;/g, '—').replace(/&ndash;/g, '–').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&(?:#39|apos|rsquo);/g, "'").replace(/&hellip;/g, '…').replace(/&shy;/g, '').replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)));
const keepLines = (m) => m.replace(/[^\n]/g, '');

let totalFix = 0;
const report = [];
for (const file of files) {
  const raw = file === '-' ? readFileSync(0, 'utf8') : readFileSync(file, 'utf8');
  const ext = file === '-' ? '.txt' : extname(file).toLowerCase();
  const isHtml = /\.html?$/.test(ext), isMd = /\.(md|markdown|mdx)$/.test(ext);
  const allow = new Set([...(opt('--allow') || '').split(',').filter(Boolean), ...[...raw.matchAll(/handcraft-allow:\s*([\w-]+)/g)].map((m) => m[1])]);
  const found = [];
  const say = (level, id, line, msg) => { if (!allow.has(id)) found.push({ level, id, line, msg }); };

  // 1. characters, on the raw file
  const { found: chars } = scan(raw.replace(/\r\n?/g, '\n'));
  const byKind = {};
  for (const c of chars) (byKind[c.kind] ||= []).push(c);
  const CHAR_MSG = { 'hidden-char': 'Characters nobody sees', 'odd-space': 'Odd spaces', 'unicode-bold': 'Maths letters used as bold or italic', homoglyph: 'Look-alike letters from another alphabet' };
  for (const [kind, list] of Object.entries(byKind)) {
    const lines = [...new Set(list.map((c) => lineOf(raw.replace(/\r\n?/g, '\n'), c.at ?? c.atClean)))];
    const what = [...new Set(list.map((c) => c.what))].slice(0, 4).join(', ');
    say('FIX', kind, lines[0], `${CHAR_MSG[kind]}: ${list.length} (${what}) on line${lines.length > 1 ? 's' : ''} ${lines.slice(0, 8).join(', ')}${lines.length > 8 ? '…' : ''}. Run clean.mjs.`);
  }

  // 2. the visible text, with line numbers kept
  let text = raw.replace(/\r\n?/g, '\n').normalize('NFC');
  const headings = [];
  if (isHtml) {
    text = text.replace(/<(script|style|noscript|template|svg)\b[\s\S]*?<\/\1>/gi, keepLines).replace(/<!--[\s\S]*?-->/g, keepLines);
    for (const m of text.matchAll(/<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/gi)) headings.push({ t: decode(m[1].replace(/<[^>]+>/g, '')).trim(), line: lineOf(text, m.index) });
    text = decode(text.replace(/<\/(p|div|li|h[1-6]|tr|section|article|header|footer|blockquote)>/gi, '\n').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, (m) => keepLines(m)));
  }
  if (isMd || !isHtml) {
    text = text.replace(/```[\s\S]*?```/g, keepLines).replace(/<!--[\s\S]*?-->/g, keepLines).replace(/`[^`\n]+`/g, ' ');
    if (isMd) text = text.replace(/<[a-z\/][^>]*>/gi, keepLines);
    if (isMd) for (const m of text.matchAll(/^#{1,6}\s+(.+)$/gm)) headings.push({ t: m[1].trim(), line: lineOf(text, m.index) });
    // in plain text, a short line on its own without a full stop reads as a heading
    else for (const m of text.matchAll(/(?:^|\n\n)([^\n#*\-•\d][^\n]{0,70}[^\n.!?:;,…])(?=\n\n|\n?$)/g)) if (words(m[1]).length >= 3 && words(m[1]).length <= 9) headings.push({ t: m[1].trim(), line: lineOf(text, m.index + m[0].indexOf(m[1])) });
  }
  const form = opt('--form') || (ext === '.txt' ? 'plain' : isHtml ? 'web' : null);
  const lower = text.toLowerCase();
  const allWords = words(text), n = allWords.length || 1;

  // language
  const nlHits = allWords.filter((w) => /^(de|het|een|en|van|je|jij|u|niet|dat|is|op|voor|met|wij|we|ons|onze|zijn|maar|ook|als|bij|naar|wordt|kunt|kun|heb|hebben)$/i.test(w)).length;
  const enHits = allWords.filter((w) => /^(the|and|of|to|you|your|is|that|for|with|we|our|are|but|also|as|at|it|this|have|can|will|be)$/i.test(w)).length;
  const deHits = allWords.filter((w) => /^(der|das|und|ist|nicht|ein|eine|einen|zu|mit|sich|auf|für|ich|wir|sie|du|es|von|auch|aber|wie|im|den|dem|des|wird|werden|kann|oder|bei|uns|unsere?|ihr|ihre|sind)$/i.test(w)).length;
  const lang = opt('--lang') || [['nl', nlHits], ['en', enHits], ['de', deHits]].sort((a, b) => b[1] - a[1])[0][0];
  if (!W[lang]) { console.error('--lang is one of nl, en, de'); process.exit(2); }

  // 3. chat leftovers and placeholders
  for (const m of text.matchAll(CHAT)) say('FIX', 'chat-leftover', lineOf(text, m.index), `"${m[0].trim()}" is text from a chat, not from the writer.`);
  for (const m of text.matchAll(PLACEHOLDER)) say('FIX', 'placeholder', lineOf(text, m.index), `"${m[0]}" is still in the text. Fill it in or ask.`);

  // 4. punctuation and layout
  const prose = text.replace(/^\s*(?:[-*•]|\d+[.)])\s+/gm, '');
  const em = [...prose.matchAll(/—|(?<=\S) ?-- ?(?=\S)/g)];
  if (em.length) say('FIX', 'em-dash', lineOf(prose, em[0].index), `${em.length} em dash${em.length > 1 ? 'es' : ''} (lines ${[...new Set(em.map((m) => lineOf(prose, m.index)))].slice(0, 8).join(', ')}). Use a comma, colon, full stop or brackets.`);
  const spaced = [...prose.matchAll(/ [–-] /g)];
  if (spaced.length > 2) say('LOOK', 'dash-habit', lineOf(prose, spaced[0].index), `${spaced.length} spaced dashes. One thought per sentence.`);
  for (const m of prose.matchAll(/(?:^|[.!?]\s+)((?:[\p{Lu}][\p{L}'’-]*)(?:\s+[\p{L}'’-]+){0,5}\?)[ \t]+(?=[\p{Lu}])/gmu)) say('LOOK', 'question-reveal', lineOf(prose, m.index), `"${m[1]}" asks and answers itself. State it.`);
  const bangs = (prose.match(/!/g) || []).length;
  if (bangs > Math.max(1, n / 100)) say('LOOK', 'exclaim', null, `${bangs} exclamation marks in ${n} words.`);
  const emojiLines = (text.match(/^\s*\p{Extended_Pictographic}/gmu) || []).length;
  if (emojiLines >= 2) say('LOOK', 'emoji-bullet', lineOf(text, text.search(/^\s*\p{Extended_Pictographic}/mu)), `${emojiLines} lines start with an emoji.`);
  const arrows = [...prose.matchAll(/[→⇒➡]/g)];
  if (arrows.length) say('LOOK', 'arrow', lineOf(prose, arrows[0].index), `${arrows.length} arrow${arrows.length > 1 ? 's' : ''} in running text. Write the verb.`);
  const bullets = text.match(/^\s*(?:[-*•]|\d+[.)])\s+.+$/gm) || [], boldBullets = bullets.filter((b) => /^\s*(?:[-*•]|\d+[.)])\s+\*\*[^*]+\*\*/.test(b));
  if (boldBullets.length >= 3 && boldBullets.length >= bullets.length * 0.6) say('LOOK', 'bold-lead', null, `${boldBullets.length} bullets start with a bold label. That is a slide, not a text.`);
  if (['linkedin', 'instagram', 'email', 'plain'].includes(form)) {
    const md = text.match(/\*\*[^*\n]+\*\*|__[^_\n]+__|^#{1,6}\s|\[[^\]\n]+\]\([^)\n]+\)/m);
    if (md) say('FIX', 'markdown', lineOf(text, md.index), `"${md[0].trim()}" shows as characters on ${form === 'plain' ? 'a plain text' : form}.`);
  }
  for (const h of lang === 'de' ? [] : headings) { // German capitalises every noun, so title case cannot be told apart
    const ws = words(h.t), small = /^(de|het|een|en|van|of|in|op|voor|met|aan|te|bij|naar|the|a|an|and|of|to|in|for|on|with|at|by|or|from)$/i;
    const big = ws.slice(1).filter((w) => !small.test(w));
    if (ws.length >= 3 && big.length >= 2 && big.every((w) => /^\p{Lu}/u.test(w)) && !big.every((w) => w === w.toUpperCase())) say(lang === 'nl' ? 'FIX' : 'LOOK', 'title-case', h.line, `"${h.t}" in title case.${lang === 'nl' ? ' Dutch headings use sentence case.' : ' Use sentence case unless the house style says otherwise.'}`);
  }
  const tags = [...text.matchAll(/(?<![\w&/#])#[\p{L}\p{N}_]+/gu)];
  if (tags.length > 5) say('LOOK', 'hashtag-pile', lineOf(text, tags[0].index), `${tags.length} hashtags. Three that people follow, at the end.`);
  else for (const t of tags) { const rest = text.slice(t.index + t[0].length).split('\n')[0]; if (/[\p{L}]{2,}/u.test(rest.replace(/#[\p{L}\p{N}_]+/gu, ''))) { say('LOOK', 'hashtag-pile', lineOf(text, t.index), `${t[0]} sits inside a sentence. Hashtags go at the end.`); break; } }

  // 5. words and phrases
  for (const [kind, list] of Object.entries(W[lang])) for (const src of list) {
    const ms = [...text.matchAll(wb(src))];
    if (ms.length) say(LEVEL[kind], kind, lineOf(text, ms[0].index), `"${ms[0][0].replace(/\s+/g, ' ')}"${ms.length > 1 ? ` ${ms.length}×` : ''}. ${SAY[kind]}`);
  }

  // 6. sentences and structure
  const paras = prose.split(/\n\s*\n/).map((p) => p.trim()).filter((p) => p && !/^#{1,6}\s/.test(p) && words(p).length);
  const sentences = paras.flatMap((p) => p.replace(/\n/g, ' ').split(/(?<=[.!?…])\s+(?=["'„‘“(]?[\p{Lu}\d])/u)).map((s) => s.trim()).filter((s) => words(s).length >= 2);
  const first = sentences[0] || '';
  if (OPENER.some((re) => re.test(first))) say('FIX', 'opener', lineOf(text, text.indexOf(first.slice(0, 20))), `Opens with "${first.split(/\s+/).slice(0, 5).join(' ')}…". Start with the fact, the scene or the point.`);
  const tail = paras.filter((p) => p.replace(/#[\p{L}\p{N}_]+/gu, '').trim()).slice(-1)[0] || '';
  if (CLOSER.test(tail)) say('LOOK', 'closer', lineOf(text, text.lastIndexOf(tail.slice(0, 20))), 'Ends on a summary or an engagement question. End on the last thing worth saying.');
  const nb = lang === 'de'
    ? [/(?<![\p{L}])nicht nur(?![\p{L}])[^.!?\n]{0,60},?\s*sondern(?: auch)?/giu, /(?<![\p{L}])kein(?:e|en|er)? [^.!?\n]{1,40},\s*sondern(?![\p{L}])/giu, /(?<![\p{L}])es geht nicht um [^.!?\n]{1,50}[.,;]\s*es geht um(?![\p{L}])/giu, /(?<![\p{L}])es ist nicht [^.!?\n]{1,50}[.,;]\s*es ist(?![\p{L}])/giu]
    : lang === 'nl'
    ? [/\bniet (?:alleen|enkel)\b[^.!?\n]{0,60},?\s*maar (?:ook)?/gi, /\bgeen [^.!?\n]{1,40},\s*maar\b/gi, /\bhet is niet [^.!?\n]{1,50}[.,;]\s*het is\b/gi, /\bhet gaat niet om [^.!?\n]{1,50}[.,;]\s*het gaat om\b/gi]
    : [/\bnot (?:just|only|merely)\b[^.!?\n]{0,60}\bbut\b/gi, /\b(?:don'?t|doesn'?t|do not|does not) (?:just|only|merely)\b[^.!?\n]{1,60}[,;:\u2014\u2013-]\s*(?:we|it|they|you)\b/gi, /\b(?:it'?s|this is|that'?s|it is) not\b[^.!?\n]{0,50}[.,;:—]\s*(?:it'?s|it is|this is)\b/gi, /\bisn'?t (?:just |only )?(?:about )?[^.!?\n]{0,50}[.,;:—]\s*it'?s\b/gi];
  const notBut = nb.flatMap((re) => [...prose.matchAll(re)]);
  if (notBut.length >= 2) say('LOOK', 'not-but', lineOf(prose, notBut[0].index), `${notBut.length}× "not X but Y". Say what it is.`);
  const triads = [...prose.matchAll(/(?<![\p{L}])[\p{L}-]{3,}, [\p{L}-]{3,},? (?:and|or|en|of|und|oder|&) [\p{L}-]{3,}(?![\p{L}])/gu)];
  if (triads.length >= 2 && triads.length > n / 200) say('LOOK', 'triad', lineOf(prose, triads[0].index), `${triads.length} lists of three ("${triads[0][0]}"). Two strong ones, or one with proof.`);
  const lens = sentences.map((s) => words(s).length);
  if (lens.length >= 8) {
    const mean = lens.reduce((a, b) => a + b, 0) / lens.length, sd = Math.sqrt(lens.reduce((a, b) => a + (b - mean) ** 2, 0) / lens.length);
    if (sd / mean < 0.3) say('LOOK', 'even-rhythm', null, `Sentences are all about ${Math.round(mean)} words. Vary the length on purpose.`);
  }
  const proseParas = paras.filter((p) => !/^\s*(?:[-*•]|\d+[.)])\s/.test(p));
  const single = proseParas.filter((p) => p.replace(/\n/g, ' ').split(/(?<=[.!?…])\s+(?=[\p{Lu}])/u).length === 1).length;
  if (proseParas.length >= 8 && single >= proseParas.length * 0.75) say('LOOK', 'one-liners', null, `${single} of ${proseParas.length} paragraphs are one sentence. Some, yes; all of them reads like a template.`);
  const hedges = [...lower.matchAll(lang === 'de' ? /(?<![\p{L}])(?:könnte|könnten|kann|können) (?:möglicherweise|eventuell|unter umständen|vielleicht) (?:eventuell|möglicherweise|vielleicht)?|(?<![\p{L}])möglicherweise eventuell|(?<![\p{L}])eventuell vielleicht|(?<![\p{L}])könnte möglicherweise/gu : lang === 'nl' ? /\b(?:kan|kunnen|zou|zouden) (?:mogelijk|eventueel|wellicht|misschien) (?:mogelijk|eventueel|wellicht)\b|\bwellicht eventueel\b|\bmogelijk(?:erwijs)? eventueel\b|\bkan mogelijk\b/g : /\b(?:may|might|could) (?:potentially|possibly|perhaps)\b|\bpotentially could\b/g)];
  if (hedges.length) say('LOOK', 'hedge', lineOf(lower, hedges[0].index), `"${hedges[0][0]}". Say it, or leave it out.`);
  const ints = allWords.filter((w) => (lang === 'de' ? /^(wirklich|unglaublich|extrem|total|super|mega|absolut|echt|enorm|äußerst|wahnsinnig)$/i : lang === 'nl' ? /^(echt|ontzettend|enorm|super|hartstikke|mega|ongelooflijk|werkelijk)$/i : /^(truly|really|incredibly|absolutely|extremely|super|totally|literally)$/i).test(w)).length;
  if (ints >= 3 && ints > n / 100) say('LOOK', 'intensifier', null, `${ints} intensifiers in ${n} words.`);
  const maxLen = lang === 'nl' ? 25 : lang === 'de' ? 28 : 30; let longs = 0;
  for (const s of sentences) if (words(s).length > maxLen && longs++ < 4) say('LOOK', 'long-sentence', lineOf(text, text.indexOf(s.slice(0, 25))), `${words(s).length} words: "${s.slice(0, 60)}…"`);
  const passives = [...lower.matchAll(lang === 'de' ? /(?<![\p{L}])es (?:wird|werden|wurde)(?![\p{L}])|(?<![\p{L}])(?:wird|werden|wurde|wurden) [^.!?\n]{1,40} (?:durchgeführt|vorgenommen|gewährleistet|sichergestellt|umgesetzt|realisiert|bereitgestellt)(?![\p{L}])/gu : lang === 'nl' ? /\ber (?:wordt|worden|werd|werden)\b/g : /\b(?:is|are|was|were|been|being) (?:\w+ly )?\w+ed by\b/g)];
  if (passives.length >= 3) say('LOOK', 'passive', lineOf(lower, passives[0].index), `${passives.length}× passive ("${passives[0][0]}"). Say who does it.`);
  if (lang === 'de') for (const m of lower.matchAll(/(?<![\p{L}])(?:zur (?:durchführung|anwendung|umsetzung) (?:bringen|kommen|gelangen)|berücksichtigung finden|zum einsatz (?:kommen|bringen)|eine (?:überprüfung|prüfung|änderung) vornehmen|unter beweis stellen|in erwägung ziehen|sorge tragen für|in anspruch nehmen)(?![\p{L}])/gu)) say('LOOK', 'nominal', lineOf(lower, m.index), `"${m[0]}". Use the verb.`);
  if (lang === 'nl') for (const m of lower.matchAll(/\b(?:het (?:uitvoeren|realiseren|implementeren|verzorgen|plaatsen|maken) van|zorg dragen voor|overgaan tot|in overweging nemen|een aanvang nemen|ten behoeve van)\b/g)) say('LOOK', 'nominal', lineOf(lower, m.index), `"${m[0]}". Use the verb.`);

  // 7. length for the platform
  const nChars = text.trim().length;
  const LIMIT = { linkedin: 3000, instagram: 2200 };
  if (LIMIT[form] && nChars > LIMIT[form]) say('FIX', 'too-long', null, `${nChars} characters; ${form} allows ${LIMIT[form]}.`);
  const fold = { linkedin: 210, instagram: 125 }[form];

  found.sort((a, b) => (a.level === b.level ? (a.line || 0) - (b.line || 0) : a.level === 'FIX' ? -1 : 1));
  const fix = found.filter((f) => f.level === 'FIX').length;
  totalFix += fix;
  const avg = lens.length ? Math.round(lens.reduce((a, b) => a + b, 0) / lens.length) : 0;
  report.push({ file, lang, form, words: allWords.length, sentences: lens.length, average: avg, longest: Math.max(0, ...lens), characters: nChars, fold: fold ? text.trim().replace(/\s+/g, ' ').slice(0, fold) : null, fix, look: found.length - fix, found });
}

if (json) console.log(JSON.stringify(report, null, 1));
else for (const r of report) {
  if (report.length > 1) console.log(`\n${r.file}`);
  for (const f of r.found) console.log(`${f.level.padEnd(5)} ${f.id.padEnd(15)} ${f.line ? `line ${f.line}` : ''}\n      ${f.msg}`);
  if (r.fold) console.log(`${r.found.length ? '\n' : ''}Before "see more": ${r.fold}…`);
  console.log(`${r.found.length || r.fold ? '\n' : ''}${r.words} words, ${r.sentences} sentences, ${r.average} words on average, longest ${r.longest}. Language ${r.lang}${r.form ? `, form ${r.form}` : ''}. ${r.fix} to fix, ${r.look} to look at.`);
}
process.exit(totalFix ? 1 : 0);
