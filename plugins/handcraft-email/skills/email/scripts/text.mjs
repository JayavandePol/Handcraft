#!/usr/bin/env node
/*
 * text.mjs: writes the plain-text version of an HTML email. Node 22, no packages.
 *
 *   node text.mjs <email.html> [--out email.txt]      to stdout without --out
 *
 * Headings get a blank line, list items a dash, links become "text (address)",
 * images their alt text in brackets, and the preheader and Outlook-only parts go.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const argv = process.argv.slice(2), file = argv.find((a, i) => !a.startsWith('--') && argv[i - 1] !== '--out');
if (!file) { console.error('Usage: node text.mjs <email.html> [--out email.txt]'); process.exit(2); }
let h = readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');

const decode = (s) => s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&(?:#39|apos|rsquo|lsquo);/g, "'").replace(/&(?:ldquo|rdquo);/g, '"').replace(/&mdash;/g, '—').replace(/&ndash;/g, '–').replace(/&hellip;/g, '…').replace(/&euro;/g, '€').replace(/&(?:zwnj|shy);|&#8203;|&#8204;|&#847;/g, '').replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&#x([0-9a-f]+);/gi, (_, x) => String.fromCodePoint(parseInt(x, 16)));

h = h.replace(/<head\b[\s\S]*?<\/head>/i, '')
  .replace(/<!--\[if mso[\s\S]*?<!\[endif\]-->/gi, '')
  .replace(/<!--[\s\S]*?-->/g, '')
  .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, '')
  .replace(/<div[^>]*display\s*:\s*none[^>]*>[\s\S]*?<\/div>/gi, '');

h = h.replace(/\s+/g, ' '); // source line breaks mean nothing in HTML
h = h.replace(/<img\b[^>]*>/gi, (t) => { const alt = t.match(/alt="([^"]*)"/i)?.[1]; return alt ? `[${alt}]` : ''; });
h = h.replace(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (m, href, inner) => {
  const t = decode(inner.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
  const u = href.replace(/^mailto:/i, '');
  if (!t) return '';
  if (/^tel:/i.test(href) || t === u || t.replace(/^https?:\/\//, '') === u.replace(/^https?:\/\//, '')) return t;
  return `${t} (${u})`;
});
h = h.replace(/<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/gi, (m, t) => `\n\n${t.replace(/<[^>]+>/g, '').trim()}\n\n`)
  .replace(/<li\b[^>]*>/gi, '\n- ')
  .replace(/<br\s*\/?>/gi, '\n')
  .replace(/<\/(?:p|div|tr|table|ul|ol|blockquote)>/gi, '\n\n')
  .replace(/<\/t[dh]>/gi, '  ')
  .replace(/<[^>]+>/g, '');

const text = decode(h).split('\n').map((l) => l.replace(/[ \t]+/g, ' ').trim()).join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
const out = argv.includes('--out') ? argv[argv.indexOf('--out') + 1] : null;
if (out) { writeFileSync(out, text); console.log(`wrote ${out}: ${text.split('\n').length} lines`); } else process.stdout.write(text);
