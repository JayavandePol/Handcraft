import * as THREE from 'three';
import { createStage, beat } from '../../kit/stage.js';
const $ = (s) => document.querySelector(s);

/* A weave is one question: does the warp lie on top here? Picture, bump and 3D threads all follow from it. */
const cloths = [
  { name: 'Madder', price: 38, warp: '#c98a72', weft: '#a5352a', dye: '#a5352a', over: (i, j) => (i + j) % 4 < 2, title: 'Two over, two under', text: 'Each thread steps one to the side. That makes the slanted line, and it makes rain run off.' },
  { name: 'Harbour', price: 46, warp: '#8fa3b8', weft: '#24406b', dye: '#24406b', over: (i, j) => ((i % 16 < 8 ? i : 15 - i % 16) + j) % 4 < 2, title: 'It turns every eight', text: 'A slanted weave that changes its mind every eight threads. The zigzag hides a lot of soup.' },
  { name: 'Moss', price: 29, warp: '#94a06a', weft: '#4d5f2c', dye: '#4d5f2c', over: (i, j) => (i + j) % 2 === 0, title: 'One over, one under', text: 'The oldest way there is. It wears evenly and you can tear it in a straight line.' },
  { name: 'Undyed', price: 34, warp: '#d9d4c6', weft: '#a49d8c', dye: '#6b665a', over: (i, j) => ((i >> 1) + (j >> 1)) % 2 === 0, title: 'Pairs that stay together', text: 'Two threads travel as one. The cloth stays loose, so it falls in heavy folds.' },
];
let now = 0, len = 18;

const shade = (hex, f) => { const c = new THREE.Color(hex); return `#${c.multiplyScalar(f).getHexString()}`; };
function weave(k, n = 16, s = 32) {
  const make = (bump) => { const c = document.createElement('canvas'); c.width = c.height = n * s; const g = c.getContext('2d'); g.fillStyle = bump ? '#000' : shade(k.weft, .25); g.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const up = k.over(i, j), col = up ? k.warp : k.weft, x = i * s, y = j * s, g2 = up ? g.createLinearGradient(x, 0, x + s, 0) : g.createLinearGradient(0, y, 0, y + s), v = .9 + ((i * 7 + j * 13) % 5) * .05; for (const [o, b] of [[0, .35], [.25, .95], [.5, 1.12], [.75, .95], [1, .35]]) g2.addColorStop(o, bump ? `rgb(${[0, 0, 0].fill(Math.min(255, b * 210)).join()})` : shade(col, b * v)); g.fillStyle = g2; up ? g.fillRect(x + 1.5, y - 2, s - 3, s + 4) : g.fillRect(x - 2, y + 1.5, s + 4, s - 3);
      g.strokeStyle = bump ? 'rgba(0,0,0,.35)' : 'rgba(0,0,0,.16)'; g.lineWidth = 2; for (let q = 0; q < 4; q++) { g.beginPath(); up ? (g.moveTo(x + 3, y + q * 8 + 8), g.lineTo(x + s - 3, y + q * 8)) : (g.moveTo(x + q * 8, y + 3), g.lineTo(x + q * 8 + 8, y + s - 3)); g.stroke(); } }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; if (!bump) t.colorSpace = THREE.SRGBColorSpace; return t; };
  return [make(false), make(true)];
}

/* four lengths on a rail, with a window open somewhere */
createStage($('#rail'), { light: { name: 'window', fill: .7 }, fov: 30, distance: 12, build({ scene, camera, rig, host, quality }) {
  scene.background = new THREE.Color('#c9cfce'); scene.environmentIntensity = .75; const W = 3.35, H = 8.4, NX = 72, NY = 48;
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 30, 20), new THREE.MeshStandardMaterial({ color: '#3a3f40', metalness: .9, roughness: .35 })); rod.rotation.z = Math.PI / 2; rod.position.set(0, 3.0, 0); scene.add(rod);
  const all = cloths.map((k, i) => { const [map, bump] = weave(k); for (const t of [map, bump]) t.repeat.set(9, 22); const geo = new THREE.PlaneGeometry(W, H, NX, NY), m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map, bumpMap: bump, bumpScale: 1.4, roughness: .92, sheen: .6, sheenRoughness: .5, sheenColor: new THREE.Color(k.warp), side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; m.i = i; m.lift = i ? 0 : 1; m.gust = 0; m.base = geo.attributes.position.array.slice(); scene.add(m); return m; });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), new THREE.MeshStandardMaterial({ color: '#a9b4b6', roughness: 1 })); rig.key.color.set('#fff6ea'); wall.position.z = -2.2; wall.receiveShadow = true; scene.add(wall); rig.key.position.set(-8, 6, 9); Object.assign(rig.key.shadow.camera, { left: -11, right: 11, top: 8, bottom: -8, far: 40 }); rig.key.shadow.mapSize.set(2048, 2048);
  const ray = new THREE.Raycaster(), v = new THREE.Vector2(), hit = (e) => { const r = host.getBoundingClientRect(); v.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(v, camera); return ray.intersectObjects(all)[0]?.object; };
  host.addEventListener('pointermove', (e) => { const m = hit(e); if (m) m.gust = Math.min(1, m.gust + .12); }); host.addEventListener('click', (e) => { const m = hit(e); if (m) choose(m.i); });
  return { update({ time, dt, aspect, still }) {
    const wide = aspect > 1, t = still ? 1.5 : time; camera.position.set(0, -.2, wide ? 12 : 13.5); camera.lookAt(0, wide ? -.55 : -.9, 0);
    all.forEach((m, i) => { const k = still ? 1 : 1 - Math.exp(-dt * 4); m.lift += ((i === now ? 1 : 0) - m.lift) * k; m.gust *= still ? 0 : Math.exp(-dt * 1.1); const gap = wide ? 2.92 : 1.7, o = wide ? i - 1.5 : i - now; m.position.x += ((o * gap) - m.position.x) * (m.set ? k : 1); m.set = true; m.position.z = m.lift * .7; m.position.y = 3 - H / 2;
      const p = m.geometry.attributes.position, b = m.base, g = .05 + m.gust * .3 + m.lift * .05; for (let n = 0; n < p.count; n++) { const x = b[n * 3], y = b[n * 3 + 1], d = (H / 2 - y) / H, u = x / W; const fold = Math.sin(u * 17 + i * 2.1 + Math.sin(d * 2.4 + i) * .8) * (.17 + d * .1) + Math.sin(u * 7.3 + i * 4 + d * 1.6) * .13 * d, wave = Math.sin(d * 5 - t * 1.5 + u * 3 + i) * g * d * 1.6 + Math.sin(d * 9 - t * 2.3 + i * 2) * g * .3 * d; p.setXYZ(n, x * (.86 + d * .12 - m.gust * .03 * d) + Math.sin(t * .7 + i + d * 2) * .05 * d, y + Math.abs(fold) * .05 + m.gust * d * d * .25, fold + wave + m.gust * d * d * .6); }
      p.needsUpdate = true; m.geometry.computeVertexNormals(); });
  } };
} });

/* the same weave again, but now every thread is a tube */
let threads; createStage($('#threads'), { light: { name: 'lamp', fill: .5 }, fov: 32, distance: 10, track: '#close', build({ scene, camera, rig }) {
  const N = 26, D = .34, R = .165, group = new THREE.Group(); scene.add(group); scene.background = new THREE.Color('#15191a'); scene.fog = new THREE.Fog('#15191a', 7, 17); scene.environmentIntensity = .55;
  const twist = document.createElement('canvas'); twist.width = twist.height = 64; const g = twist.getContext('2d'); g.fillStyle = '#999'; g.fillRect(0, 0, 64, 64); g.lineWidth = 7; for (let i = -2; i < 6; i++) { g.strokeStyle = i % 2 ? '#333' : '#fff'; g.beginPath(); g.moveTo(i * 21, 0); g.lineTo(i * 21 + 42, 64); g.stroke(); } const tw = new THREE.CanvasTexture(twist); tw.wrapS = tw.wrapT = THREE.RepeatWrapping; tw.repeat.set(N * 1.6, 2); tw.anisotropy = 8;
  Object.assign(rig.key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, far: 40 }); rig.key.shadow.mapSize.set(2048, 2048); rig.key.shadow.normalBias = .02; rig.key.position.set(-7, 5, 6);
  threads = () => { for (const m of [...group.children]) { m.geometry.dispose(); m.material.dispose(); group.remove(m); } const k = cloths[now], half = (N - 1) / 2;
    const mats = [k.warp, k.weft].map((c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: .9, bumpMap: tw, bumpScale: 5, sheen: .8, sheenColor: new THREE.Color(c), sheenRoughness: .4 }));
    for (let a = 0; a < N; a++) for (const warp of [true, false]) { const pts = []; for (let b = -1; b <= N; b++) { const up = warp ? k.over(a, (b + N * 4) % 16) : !k.over((b + N * 4) % 16, a), z = (up ? 1 : -1) * R * .62; pts.push(warp ? new THREE.Vector3((a - half) * D, (half - b) * D, z) : new THREE.Vector3((b - half) * D, (half - a) * D, z)); } const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), N * 5, R, 9), mats[warp ? 0 : 1].clone()); m.material.color.multiplyScalar(.9 + (a * 7 % 5) * .05); m.castShadow = m.receiveShadow = true; group.add(m); } };
  threads(); return { update({ scroll: p, pointer, aspect }) { const a = beat(p, .05, .5), b = beat(p, .58, .95), wide = aspect > 1; $('#hold').dataset.at = p < .22 ? 0 : p < .62 ? 1 : 2; group.rotation.set(-a * .95 + pointer.y * .03, 0, a * .5 + b * .55 + pointer.x * .04); camera.position.set(0, 0, 8.6 - a * 4.2 - b * 1.1); camera.lookAt(wide ? -a * .45 : 0, wide ? 0 : -a * .5, 0); } };
} });

/* what fits on the length: pattern pieces on a cloth of 1.4 metres wide */
const things = [[5, 'a cushion', 1], [8, 'a pair of cushions', 2], [12, 'a skirt', 3], [16, 'a shirt', 4], [18, 'a shirt, and a cushion from what is left', 5], [23, 'a pair of trousers and a hat', 6], [28, 'a coat without a collar', 7], [35, 'a coat with a collar', 8], [40, 'one curtain, to the floor', 9], [48, 'a pair of curtains, if the window is small', 10]];
const PIECES = [[0, 42, 'M8 0H42V180H8Z'], [5, 112, 'M0 10q35-14 70 0l8 60 34 16v70H-34V86L-8 70Z'], [10.8, 96, 'M0 0h70l26 170H-26Z'], [16, 80, 'M0 0q34 20 70 0l10 170H-10Z'], [22, 74, 'M0 0h62l12 190H44L31 60 18 190H-12Z'], [29, 106, 'M0 14q40-28 80 0l26 170H-26Z'], [35, 74, 'M0 0h74v190H0Z'], [42, 74, 'M0 0h74v190H0Z']];
function measure() {
  const k = cloths[now], x = len * 27, s = 27, fit = [...things].reverse().find(([m]) => len >= m); const ink = now === 3 ? '#1c2224' : '#fff';
  $('#tape').innerHTML = `<defs><pattern id="w" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="${k.weft}"/>${Array.from({ length: 16 }, (_, n) => [n % 4, n >> 2]).filter(([i, j]) => k.over(i, j)).map(([i, j]) => `<rect x="${i * 4}" y="${j * 4}" width="4" height="4" fill="${k.warp}" opacity=".45"/>`).join('')}</pattern><clipPath id="cp"><rect width="${x}" height="330" x="25"/></clipPath></defs>
  <path d="M25 40H${25 + 50 * s}" stroke="#1c2224" stroke-opacity=".35" stroke-dasharray="3 9" stroke-width="2"/><path d="M25 370H${25 + 50 * s}" stroke="#1c2224" stroke-opacity=".35" stroke-dasharray="3 9" stroke-width="2"/>
  <path d="M25 40H${25 + x}${Array.from({ length: 22 }, (_, i) => `l${i % 2 ? 9 : -9} 15`).join('')}H25Z" fill="url(#w)"/><path d="M25 46H${22 + x}M25 364H${22 + x}" stroke="#fff" stroke-width="3" stroke-opacity=".8"/>
  <g fill="none" stroke="${ink}" stroke-width="2.5" stroke-dasharray="9 6">${PIECES.filter(([at, w]) => len >= at + (37 + w) / 27).map(([at, w, d]) => `<path transform="translate(${62 + at * s} ${110})" d="${d}"/>`).join('')}</g>
  ${Array.from({ length: 51 }, (_, i) => `<path d="M${25 + i * s} 382v${i % 10 ? i % 5 ? 8 : 14 : 22}" stroke="#1c2224" stroke-width="2"/>${i % 10 ? '' : `<text x="${25 + i * s}" y="${420 + 8}" text-anchor="${i === 50 ? 'end' : 'middle'}" class="${i % 20 ? 's' : ''}">${i / 10} m</text>`}`).join('')}`;
  const m = (len / 10).toFixed(1); $('#fits').textContent = `${m} metres of ${k.name} is ${fit[1]}.`; $('#sum').textContent = `€${Math.round(len / 10 * k.price)}`; $('#len').setAttribute('aria-valuetext', `${m} metres`); $('#done').textContent = '';
}
function choose(i) { now = i; const k = cloths[i]; document.documentElement.style.setProperty('--dye', k.dye); document.querySelectorAll('#pick [data-i]').forEach((b, j) => b.setAttribute('aria-pressed', String(i === j))); $('#wname').textContent = k.title; $('#wtext').textContent = k.text; threads?.(); measure(); }
document.querySelectorAll('#pick [data-i]').forEach((b, i) => { b.style.setProperty('--c', cloths[i].dye); b.onclick = () => choose(i); });
$('#len').oninput = (e) => { len = +e.target.value; measure(); }; $('#add').onclick = () => { $('#done').textContent = 'The scissors are out. This is a sample, so nothing was cut.'; }; measure();
