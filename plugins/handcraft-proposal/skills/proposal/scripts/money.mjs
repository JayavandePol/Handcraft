/* money.mjs: every sum, in cents, so that nothing is lost in rounding. Nobody types a total by hand. */
import { createHash } from 'node:crypto';

const cents = (x) => Math.round(Number(x) * 100), PER = ['once', 'hour', 'piece', 'month', 'year'];

export function checkPrices(P) {
  const bad = [], you = P.you || {}; if (!you.name) bad.push('"you.name" is empty: who sends the proposal?'); if (!you.email) bad.push('"you.email" is empty: where does the yes go?');
  if (!/^[A-Z]{3}$/.test(P.currency || '')) bad.push('"currency" is a code of three letters, such as EUR.'); if (!P.locale) bad.push('"locale" is missing, such as nl-NL.'); if (!['excl', 'incl'].includes(P.prices)) bad.push('"prices" says whether the amounts below are "excl" or "incl" VAT.');
  if (typeof P.vat !== 'number') bad.push('"vat" is a percentage, or 0 with a "vatNote" that says why.'); if (P.vat === 0 && !P.vatNote) bad.push('No VAT: say why in "vatNote", in the words the tax office wants there.');
  const ids = new Set(); for (const i of P.items || []) { if (!i.id || !i.name) bad.push(`An item without "id" or "name": ${JSON.stringify(i).slice(0, 80)}`); if (ids.has(i.id)) bad.push(`"${i.id}" is in the list twice.`); ids.add(i.id); if (i.per && !PER.includes(i.per)) bad.push(`${i.id}: "per" is ${PER.join(', ')}.`); if (typeof i.price !== 'number' && !(i.per === 'hour' && P.hour)) bad.push(`${i.id}: no "price".`); }
  const pay = P.terms?.pay || [], sum = pay.reduce((n, p) => n + (p.part || 0), 0); if (pay.length && sum !== 100) bad.push(`The parts to pay add up to ${sum}%, not 100%.`); return bad;
}

export function sums(P, Q) {
  const bad = [], notes = [], consumer = !!Q.client?.consumer, tr = (x) => (x && typeof x === 'object' ? x[Q.lang] ?? Object.values(x)[0] : x) ?? '';
  const line = (l, kind) => {
    const i = l.item ? (P.items || []).find((x) => x.id === l.item) : null; if (l.item && !i) { bad.push(`"${l.item}" is not in the price list.`); return null; }
    const price = l.price ?? i?.price ?? (i?.per === 'hour' ? P.hour : undefined), n = l.n ?? 1, rate = l.vat ?? i?.vat ?? P.vat ?? 0, per = l.per || i?.per || 'once', name = tr(l.name) || tr(i?.name);
    if (typeof price !== 'number' || !Number.isFinite(price) || price < 0) { bad.push(`${name || l.item || 'A line'}: no price.`); return null; } if (!(n > 0)) { bad.push(`${name}: "n" has to be more than 0.`); return null; } if (!name) bad.push('A line without a name.');
    if (!i && !l.why) bad.push(`${name}: not from the price list. Say in "why" where this price comes from; it does not go into the proposal.`); if (i && l.price != null && l.price !== i.price && !l.why) bad.push(`${name}: the list says ${i.price}, here it is ${l.price}. Say in "why" who decided that.`);
    if (kind !== 'running' && kind !== 'extra' && ['month', 'year'].includes(per)) bad.push(`${name} is per ${per}. It belongs under "running".`); if (kind === 'running' && !['month', 'year'].includes(per)) bad.push(`${name}: under "running" it needs "per": month or year.`);
    const raw = Math.round(cents(price) * n), net = P.prices === 'incl' ? Math.round(raw / (1 + rate / 100)) : raw, gross = P.prices === 'incl' ? raw : Math.round(raw * (1 + rate / 100));
    return { name, note: tr(l.note) || tr(i?.about), n, per, unit: price, rate, net, gross, show: consumer ? gross : net, item: l.item || null };
  };
  const lines = (Q.price || []).map((l) => line(l, 'price')).filter(Boolean), extras = (Q.extras || []).map((l) => line(l, 'extra')).filter(Boolean), running = (Q.running || []).map((l) => line(l, 'running')).filter(Boolean);
  let off = null; if (Q.discount) { const a = cents(Q.discount.amount); if (!(a > 0)) bad.push('"discount.amount" is a positive number.'); else { if (!Q.discount.why) bad.push('A discount without a reason makes the first price look made up. Say why in "discount.why".'); off = { name: tr(Q.discount.name), why: tr(Q.discount.why), show: a }; } }
  /* VAT per rate over the sum, and the discount shared out over the rates */
  const base = lines.reduce((n, l) => n + l.show, 0); if (off && off.show > base) bad.push('The discount is more than the price.'); const total = base - (off?.show || 0), rates = [...new Set(lines.map((l) => l.rate))].sort((a, b) => b - a); let left = off?.show || 0;
  const vat = rates.map((r, k) => { const part = lines.filter((l) => l.rate === r).reduce((n, l) => n + l.show, 0), cut = k === rates.length - 1 ? left : Math.round(((off?.show || 0) * part) / (base || 1)); left -= cut; const b = part - cut; return { rate: r, amount: consumer ? Math.round(b - b / (1 + r / 100)) : Math.round((b * r) / 100) }; }).filter((v) => v.rate);
  const tax = vat.reduce((n, v) => n + v.amount, 0), pays = consumer ? total : total + tax; let rest = pays; const pay = (Q.pay || P.terms?.pay || []).map((p, k, all) => { const a = k === all.length - 1 ? rest : Math.round((pays * p.part) / 100); rest -= a; return { part: p.part, when: tr(p.when), amount: a }; }); if (pay.length && pay.reduce((n, p) => n + p.part, 0) !== 100) bad.push('The parts to pay do not add up to 100%.');
  const all = { lines, off, extras, running, base, total, vat, tax, pays, pay, consumer }, code = createHash('sha256').update(JSON.stringify([lines, off, extras, running, vat, pay, consumer, P.currency].map((x) => (Array.isArray(x) ? x.map((y) => ({ ...y, note: undefined })) : x)))).digest('hex').slice(0, 5).toUpperCase();
  const whole = [...lines, ...extras, ...running].every((l) => l.show % 100 === 0) && [total, ...vat.map((v) => v.amount), pays, off?.show || 0].every((x) => x % 100 === 0);
  const make = (d) => new Intl.NumberFormat(Q.locale || P.locale || 'en-GB', { style: 'currency', currency: P.currency || 'EUR', minimumFractionDigits: d, maximumFractionDigits: d }); let f, f2; try { f = make(whole ? 0 : 2); f2 = make(2); } catch { bad.push(`"${P.locale}" or "${P.currency}" is not known.`); f = f2 = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR' }); }
  return { ...all, code, bad, notes, tr, money: (c) => (c % 100 ? f2 : f).format(c / 100) };
}
