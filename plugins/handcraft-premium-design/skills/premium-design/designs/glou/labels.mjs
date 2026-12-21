// The can labels, set in a browser and wrapped around the cans by scene.py. node labels.mjs <out folder>
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const out = process.argv[2] || '.';
const cans = [
  ['orange', 'blood orange', 'assam', '#f26a2e', '#fff1df', '#b8280f'],
  ['cherry', 'sour cherry', 'hibiscus', '#d8203c', '#ffe3e0', '#7c0a24'],
  ['lemon', 'lemon', 'sencha', '#f4c81f', '#fff9da', '#3f6b2a'],
  ['plum', 'damson plum', 'oolong', '#6a4bb0', '#eee6ff', '#2c1660'],
];
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 2100, height: 1412 } });
for (const [id, name, tea, bg, ink, deep] of cans) {
  // two fronts, half a turn apart; the word runs off the front and round the can
  const face = (x) => `<g transform="translate(${x} 0)">
    <text x="0" y="0" font-size="650" text-anchor="middle" fill="${ink}" class="w" transform="translate(150 706) rotate(-90)">glou</text></g>`;
  await p.setContent(`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Climate+Crisis&family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,800&display=swap">
  <style>body{margin:0}svg{display:block}.w{font-family:'Bricolage Grotesque';font-weight:800;letter-spacing:-.06em}.s{font:500 34px 'Bricolage Grotesque'}</style>
  <svg width="2100" height="1412"><rect width="2100" height="1412" fill="${bg}"/>
  <rect y="0" width="2100" height="46" fill="${deep}"/>
  ${[525, 1575].map((x) => `${face(x - 120)}<text class="s" x="${x + 215}" y="150" fill="${ink}" style="font-weight:800;font-size:58px">${name}</text><text class="s" x="${x + 215}" y="205" fill="${ink}" style="font-size:42px">${tea} tea, bubbles</text><text class="s" x="${x + 270}" y="1330" fill="${ink}">250 ml</text>`).join('')}</svg>`);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
  await p.screenshot({ path: `${out}/${id}.png` });
}
// a cut orange and a cut lemon, drawn once and laid on the fruit
for (const [id, rind, pith, flesh, vein] of [['cut-orange', '#e8541c', '#ffe9cf', '#c62a16', '#ffb48a'], ['cut-lemon', '#f0c419', '#fffbe6', '#f7dc4a', '#fffbe0']]) {
  const seg = Array.from({ length: 10 }, (_, i) => `<path transform="rotate(${i * 36} 500 500)" d="M500 478 L388 132 Q500 84 612 132 Z" fill="${flesh}" stroke="${flesh}" stroke-width="26" stroke-linejoin="round"/>` + Array.from({ length: 9 }, (_, k) => `<path transform="rotate(${i * 36 - 12 + k * 3} 500 500)" d="M500 ${400 - (k % 3) * 40} L500 ${150 + (k % 4) * 18}" stroke="${vein}" stroke-width="3" opacity=".5"/>`).join('')).join('');
  await p.setContent(`<style>body{margin:0}</style><svg width="1000" height="1000" viewBox="0 0 1000 1000"><rect width="1000" height="1000" fill="${rind}"/><circle cx="500" cy="500" r="478" fill="${pith}"/>${seg}</svg>`);
  await p.screenshot({ path: `${out}/${id}.png`, clip: { x: 0, y: 0, width: 1000, height: 1000 } });
}
await b.close();
