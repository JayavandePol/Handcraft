/*
 * chars.mjs: finds and removes characters nobody sees, odd spaces, look-alike letters
 * and maths letters used as bold. Shared by check.mjs and clean.mjs. Node 22, no packages.
 * Emoji stay whole: joiners between emoji, the emoji variation selector, keycaps and
 * flag tag sequences are kept.
 */

// Cyrillic and Greek letters that look Latin, only replaced inside words that also hold Latin letters
export const LOOKALIKE = {
  'а': 'a', 'е': 'e', 'о': 'o', 'р': 'p', 'с': 'c', 'х': 'x', 'у': 'y', 'і': 'i', 'ј': 'j', 'ѕ': 's', 'ԁ': 'd', 'һ': 'h', 'ӏ': 'l', 'ԛ': 'q', 'ԝ': 'w', 'ь': 'b',
  'А': 'A', 'В': 'B', 'Е': 'E', 'К': 'K', 'М': 'M', 'Н': 'H', 'О': 'O', 'Р': 'P', 'С': 'C', 'Т': 'T', 'Х': 'X', 'У': 'Y', 'І': 'I', 'Ј': 'J', 'Ѕ': 'S',
  'ο': 'o', 'α': 'a', 'ν': 'v', 'ι': 'i', 'κ': 'k', 'ρ': 'p', 'υ': 'u',
  'Α': 'A', 'Β': 'B', 'Ε': 'E', 'Ζ': 'Z', 'Η': 'H', 'Ι': 'I', 'Κ': 'K', 'Μ': 'M', 'Ν': 'N', 'Ο': 'O', 'Ρ': 'P', 'Τ': 'T', 'Υ': 'Y', 'Χ': 'X',
};

const HIDDEN = new Set([0x200B, 0x200C, 0x2060, 0x00AD, 0x180E, 0x2061, 0x2062, 0x2063, 0x2064, 0x200E, 0x200F, 0x202A, 0x202B, 0x202C, 0x202D, 0x202E, 0x2066, 0x2067, 0x2068, 0x2069, 0x034F, 0x115F, 0x1160, 0x3164, 0xFFA0, 0x061C, 0xFFF9, 0xFFFA, 0xFFFB]);
const ODD = new Set([0x202F, 0x2000, 0x2001, 0x2002, 0x2003, 0x2004, 0x2005, 0x2006, 0x2007, 0x2008, 0x2009, 0x200A, 0x205F, 0x3000, 0x1680]);
const NAMES = { 0x200B: 'zero-width space', 0x200C: 'zero-width non-joiner', 0x200D: 'zero-width joiner', 0x2060: 'word joiner', 0xFEFF: 'byte order mark', 0x00AD: 'soft hyphen', 0x200E: 'left-to-right mark', 0x200F: 'right-to-left mark', 0x202F: 'narrow no-break space', 0x00A0: 'no-break space', 0x2009: 'thin space', 0x200A: 'hair space', 0x2002: 'en space', 0x2003: 'em space', 0x2007: 'figure space', 0x2008: 'punctuation space', 0x205F: 'maths space', 0x3000: 'ideographic space' };

const pict = /\p{Extended_Pictographic}/u, letter = /\p{L}/u;
const isPict = (cp) => cp != null && pict.test(String.fromCodePoint(cp));
const isSkin = (cp) => cp >= 0x1F3FB && cp <= 0x1F3FF;
const isVS = (cp) => (cp >= 0xFE00 && cp <= 0xFE0F) || (cp >= 0xE0100 && cp <= 0xE01EF);
const isTag = (cp) => cp >= 0xE0000 && cp <= 0xE007F;

export const nameOf = (cp) => NAMES[cp] || (isTag(cp) ? 'tag character' : isVS(cp) ? 'variation selector' : cp >= 0x202A && cp <= 0x2069 ? 'direction control' : `U+${cp.toString(16).toUpperCase().padStart(4, '0')}`);

/**
 * Walks the text once. Returns the cleaned text and what was found:
 * { kind: 'hidden-char' | 'odd-space' | 'unicode-bold' | 'homoglyph', at (index in the input) or atClean (index in the
 * cleaned text, for look-alikes; lines are the same in both), what }
 */
export function scan(text, { keepNbsp = false } = {}) {
  const cps = [...text], found = [];
  let out = '', at = 0, inFlag = false;
  for (let i = 0; i < cps.length; i++) {
    const ch = cps[i], cp = ch.codePointAt(0), prev = i ? cps[i - 1].codePointAt(0) : null, next = i + 1 < cps.length ? cps[i + 1].codePointAt(0) : null;
    let keep = ch, kind = null;
    if (cp === 0x1F3F4) inFlag = true;
    else if (!isTag(cp)) inFlag = false;

    if (cp === 0xFEFF) { keep = ''; if (i) kind = 'hidden-char'; }
    else if (HIDDEN.has(cp)) { keep = ''; kind = 'hidden-char'; }
    else if (cp === 0x200D) { if (!((isPict(prev) || isSkin(prev) || prev === 0xFE0F) && isPict(next))) { keep = ''; kind = 'hidden-char'; } }
    else if (cp === 0xFE0E || cp === 0xFE0F) { if (prev == null || isVS(prev) || isTag(prev) || (letter.test(cps[i - 1]) && !isPict(prev))) { keep = ''; kind = 'hidden-char'; } }
    else if (isVS(cp)) { keep = ''; kind = 'hidden-char'; }
    else if (isTag(cp)) { if (!inFlag) { keep = ''; kind = 'hidden-char'; } if (cp === 0xE007F) inFlag = false; }
    else if (ODD.has(cp)) { keep = ' '; kind = 'odd-space'; }
    else if (cp === 0x00A0) {
      const p = cps[i - 1] || '', n = cps[i + 1] || '';
      if (!keepNbsp && !(/[\d€$£%]/.test(p) || /[\d€$£%]/.test(n))) { keep = ' '; kind = 'odd-space'; }
    }
    else if (cp >= 0x1D400 && cp <= 0x1D7FF) { keep = ch.normalize('NFKC'); kind = 'unicode-bold'; }
    if (kind) found.push({ kind, at, what: kind === 'unicode-bold' ? ch : nameOf(cp) });
    out += keep; at += ch.length;
  }
  // look-alike letters, only inside words that also hold Latin letters
  const lookRe = new RegExp(`[${Object.keys(LOOKALIKE).join('')}]`, 'u');
  out = out.replace(/[\p{L}\p{M}]+/gu, (w, idx) => {
    if (!/[A-Za-z]/.test(w) || !lookRe.test(w)) return w;
    const fixed = [...w].map((c) => LOOKALIKE[c] || c).join('');
    found.push({ kind: 'homoglyph', atClean: idx, what: `${w} → ${fixed}` });
    return fixed;
  });
  return { out, found };
}
