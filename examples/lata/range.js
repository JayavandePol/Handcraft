/* The six tins: words, price, colours, and the artwork printed on each lid. */
export const range = [
  { id: 'azeite', name: 'Sardines in olive oil', short: 'Olive oil', price: 5.5, g: 120, paper: '#f3c613', lid: '#c9230f', ink: '#ffe9c0', mark: '#f3c613', pattern: 'rays', fish: 'sardine' },
  { id: 'picante', name: 'Sardines, tomato and chilli', short: 'Tomato, chilli', price: 5.9, g: 120, paper: '#ff8a5c', lid: '#17614b', ink: '#ffe3c2', mark: '#ff6a3d', pattern: 'waves', fish: 'sardine' },
  { id: 'mostarda', name: 'Mackerel in mustard', short: 'Mustard', price: 6.4, g: 125, paper: '#a9d6cf', lid: '#e0a100', ink: '#1b1508', mark: '#17614b', pattern: 'scales', fish: 'mackerel' },
  { id: 'limao', name: 'Horse mackerel with lemon', short: 'Lemon', price: 5.9, g: 120, paper: '#f6b3bd', lid: '#f7ecd2', ink: '#1b1508', mark: '#c9230f', pattern: 'slices', fish: 'mackerel' },
  { id: 'atum', name: 'Tuna in its own juice', short: 'Tuna', price: 7.8, g: 140, paper: '#8ecbee', lid: '#16356b', ink: '#f7ecd2', mark: '#f08c3c', pattern: 'checks', fish: 'tuna' },
  { id: 'bacalhau', name: 'Cod with chickpeas', short: 'Cod, chickpeas', price: 8.2, g: 160, paper: '#c3dc8f', lid: '#7a1f2b', ink: '#f9e6bf', mark: '#c3dc8f', pattern: 'peas', fish: 'tuna' },
];

function pattern(c, w, h, t) {
  c.save(); c.fillStyle = c.strokeStyle = t.mark;
  if (t.pattern === 'rays') { c.translate(w / 2, h * 0.5); for (let i = 0; i < 36; i++) { c.rotate(Math.PI / 18); c.beginPath(); c.moveTo(0, 0); c.lineTo(w, -w * 0.045); c.lineTo(w, w * 0.045); c.fill(); } }
  if (t.pattern === 'waves') { c.lineWidth = h * 0.035; for (let y = -1; y < 13; y++) { c.beginPath(); for (let x = -20; x <= w + 20; x += 8) c.lineTo(x, y * h * 0.09 + Math.sin(x / w * 28 + y * 1.6) * h * 0.02); c.stroke(); } }
  if (t.pattern === 'scales') { c.lineWidth = h * 0.016; const r = h * 0.1; for (let y = 0; y < 13; y++) for (let x = -1; x < 20; x++) { c.beginPath(); c.arc(x * r * 2 + (y % 2) * r, y * r * 0.9, r, 0, Math.PI); c.stroke(); } }
  if (t.pattern === 'slices') for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) { const a = (x + 0.5 + (y % 2) * 0.5) * w / 6, b = (y + 0.5) * h / 4, r = h * 0.1; c.lineWidth = r * 0.16; c.beginPath(); c.arc(a, b, r, 0, 7); c.stroke(); for (let k = 0; k < 8; k++) { c.beginPath(); c.moveTo(a + Math.cos(k * 0.785) * r * 0.2, b + Math.sin(k * 0.785) * r * 0.2); c.lineTo(a + Math.cos(k * 0.785) * r * 0.72, b + Math.sin(k * 0.785) * r * 0.72); c.stroke(); } }
  if (t.pattern === 'checks') { const s = h / 10; for (let y = 0; y < 10; y++) for (let x = 0; x < 18; x++) if ((x + y) % 2) c.fillRect(x * s, y * s, s, s); }
  if (t.pattern === 'peas') for (let y = 0; y < 9; y++) for (let x = 0; x < 15; x++) { c.beginPath(); c.arc((x + (y % 2) * 0.5) * w / 14, (y + 0.5) * h / 9, h * 0.028, 0, 7); c.fill(); }
  c.restore();
}

function fish(c, x, y, l, kind, ink, gap) { // head to the left, l = length
  const fat = { sardine: 0.13, mackerel: 0.15, tuna: 0.2 }[kind] * l;
  c.save(); c.translate(x, y); c.fillStyle = ink;
  c.beginPath(); c.moveTo(-l / 2, 0); c.bezierCurveTo(-l * 0.3, -fat, l * 0.12, -fat, l * 0.36, -fat * 0.16); c.lineTo(l / 2, -fat * 0.85); c.quadraticCurveTo(l * 0.44, 0, l / 2, fat * 0.85); c.lineTo(l * 0.36, fat * 0.16); c.bezierCurveTo(l * 0.12, fat, -l * 0.3, fat, -l / 2, 0); c.fill();
  c.beginPath(); c.moveTo(-l * 0.02, -fat * 0.68); c.lineTo(l * 0.1, -fat * 1.15); c.lineTo(l * 0.14, -fat * 0.5); c.fill(); c.beginPath(); c.moveTo(0, fat * 0.68); c.lineTo(l * 0.1, fat * 1.05); c.lineTo(l * 0.12, fat * 0.5); c.fill();
  c.strokeStyle = c.fillStyle = gap; c.lineWidth = l * 0.011; c.beginPath(); c.arc(-l * 0.385, -fat * 0.16, l * 0.018, 0, 7); c.fill();
  c.beginPath(); c.arc(-l * 0.36, 0, fat * 0.66, -0.85, 0.85); c.stroke();
  if (kind === 'sardine') for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(-l * 0.17 + i * l * 0.066, -fat * 0.22, l * 0.011, 0, 7); c.fill(); }
  if (kind === 'mackerel') for (let i = 0; i < 9; i++) { const a = -l * 0.2 + i * l * 0.058; c.beginPath(); c.moveTo(a, -fat * 0.58 + i * fat * 0.03); c.quadraticCurveTo(a + l * 0.028, -fat * 0.3, a, -fat * 0.04); c.stroke(); }
  if (kind === 'tuna') { c.beginPath(); c.moveTo(-l * 0.24, fat * 0.12); c.quadraticCurveTo(l * 0.06, fat * 0.3, l * 0.34, 0); c.stroke(); for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(l * 0.2 + i * l * 0.035, -fat * 0.42 + i * fat * 0.09); c.lineTo(l * 0.215 + i * l * 0.035, -fat * 0.62 + i * fat * 0.1); c.stroke(); } }
  c.restore();
}

/** Draws one lid. Fonts must be loaded: 400 "Bowlby One" and 700 "Karla". */
export function lid(c, w, h, t) {
  c.fillStyle = t.lid; c.fillRect(0, 0, w, h); pattern(c, w, h, t);
  const oval = (k, color) => { c.fillStyle = color; c.beginPath(); c.ellipse(w / 2, h / 2, w * k, h * k * 1.02, 0, 0, 7); c.fill(); };
  oval(0.415, t.ink); oval(0.4, t.lid);
  fish(c, w / 2, h * 0.5, w * 0.56, t.fish, t.ink, t.lid);
  c.fillStyle = t.ink; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  c.font = `400 ${h * 0.15}px "Bowlby One"`; c.fillText('LATA', w / 2, h * 0.33);
  const words = t.short.toUpperCase(); let s = h * 0.085; c.font = `400 ${s}px "Bowlby One"`; const m = c.measureText(words).width; if (m > w * 0.46) { s *= (w * 0.46) / m; c.font = `400 ${s}px "Bowlby One"`; } c.fillText(words, w / 2, h * 0.735);
  c.font = `700 ${h * 0.052}px Karla`; c.fillText(`${t.g} g`, w / 2, h * 0.815);
}
