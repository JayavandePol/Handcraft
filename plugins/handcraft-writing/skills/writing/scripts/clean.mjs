#!/usr/bin/env node
/*
 * clean.mjs: removes characters nobody sees, turns odd spaces into normal ones, puts
 * look-alike letters from other alphabets back to Latin and maths "bold" back to plain
 * letters. Never changes a visible word otherwise, and keeps emoji whole. Node 22, no packages.
 *
 *   node clean.mjs <file> [--write] [--keep-nbsp]     cleaned text to stdout, or in place with --write
 *   node clean.mjs - < in.txt > out.txt
 *
 * The report goes to stderr, so the text on stdout stays clean.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { scan } from './chars.mjs';

const argv = process.argv.slice(2);
const file = argv.find((a) => a === '-' || !a.startsWith('--'));
if (!file) { console.error('Usage: node clean.mjs <file> [--write] [--keep-nbsp]'); process.exit(2); }
const raw = file === '-' ? readFileSync(0, 'utf8') : readFileSync(file, 'utf8');
const { out, found } = scan(raw, { keepNbsp: argv.includes('--keep-nbsp') });
const text = out.replace(/[ \t]+$/gm, '');

const count = {};
const label = (f) => (f.kind === 'homoglyph' ? 'look-alike letters' : f.kind === 'unicode-bold' ? 'maths letters' : f.what);
for (const f of found) count[label(f)] = (count[label(f)] || 0) + 1;
const summary = Object.entries(count).map(([k, v]) => `${v} ${k}`).join(', ');

if (argv.includes('--write') && file !== '-') {
  if (text !== raw) writeFileSync(file, text);
  console.error(found.length ? `Cleaned ${file}: ${summary}.` : `${file} was already clean.`);
} else {
  process.stdout.write(text);
  console.error(found.length ? `Removed or replaced: ${summary}.` : 'Nothing to clean.');
}
