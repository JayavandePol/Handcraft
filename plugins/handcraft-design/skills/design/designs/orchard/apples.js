/* Apples that look grown: each one is turned from a profile, pushed out of round, and gets its own skin. */
import * as THREE from 'three';
const noise = (() => { const h = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); }, f = (t) => t * t * (3 - 2 * t), m = (a, b, t) => a + (b - a) * t;
  return (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = f(x - X), v = f(y - Y), w = f(z - Z); return m(m(m(h(X, Y, Z), h(X + 1, Y, Z), u), m(h(X, Y + 1, Z), h(X + 1, Y + 1, Z), u), v), m(m(h(X, Y, Z + 1), h(X + 1, Y, Z + 1), u), m(h(X, Y + 1, Z + 1), h(X + 1, Y + 1, Z + 1), u), v), w); }; })();

export const kinds = [
  { name: 'Red Tail', size: 1, tall: 1, lean: .04, base: '#d9b64a', blush: '#b3161d', over: .92, stripe: .55, russet: .04, page: '#f3b7a6', ink: '#3b0a0c', taste: 'Crisp, then sweet, then gone', eat: 'From the tree', pick: 'mid September' },
  { name: 'Old Copper', size: .86, tall: .84, lean: .02, base: '#a98a35', blush: '#8d4a1c', over: .5, stripe: .1, russet: .95, page: '#e3bd7a', ink: '#33200a', taste: 'Dry and nutty, like cider that stayed in', eat: 'With hard cheese', pick: 'late October' },
  { name: 'Green Aunt', size: 1.16, tall: .9, lean: .07, base: '#9cc23a', blush: '#c9cf57', over: .25, stripe: 0, russet: .06, page: '#d3e08c', ink: '#1d2a0a', taste: 'Sharp enough to wake you', eat: 'In a pie, never raw', pick: 'early October' },
  { name: 'Lantern', size: .94, tall: 1.14, lean: .03, base: '#f2c53c', blush: '#f08a3c', over: .42, stripe: .12, russet: .05, page: '#ffd978', ink: '#3a2503', taste: 'Honey and a little pear', eat: 'With your coat on', pick: 'the first week of October' },
  { name: 'Nightcap', size: .9, tall: .96, lean: .05, base: '#7a2230', blush: '#3d0a1c', over: 1, stripe: .25, russet: .02, page: '#d7a9bd', ink: '#2c0716', taste: 'Plum skin, white flesh, a bit of wine', eat: 'After dinner, in the dark', pick: 'mid November' },
];

function skin(k, seed) {
  const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), d = g.createImageData(W, H), b = new Uint8ClampedArray(W * H * 4), A = new THREE.Color(k.base).convertLinearToSRGB(), B = new THREE.Color(k.blush).convertLinearToSRGB(), R = new THREE.Color('#94703c').convertLinearToSRGB(), pale = new THREE.Color('#d8d79a').convertLinearToSRGB(), o = new THREE.Color();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W * Math.PI * 2, v = y / H, cx = Math.cos(u), cz = Math.sin(u), i = (y * W + x) * 4, big = noise(cx * 1.6 + seed, v * 2.2, cz * 1.6), fine = noise(cx * 9 + seed, v * 16, cz * 9);
    const streak = noise(cx * 26 + seed * 3, v * 2.4, cz * 26) * .6 + noise(cx * 60, v * 3.5 + seed, cz * 60) * .4, side = .5 + .5 * Math.cos(u - 1.2);
    let a = THREE.MathUtils.smoothstep(side * .55 + big * .75 + (streak - .5) * k.stripe * 1.7, 1 - k.over, 1.35 - k.over); o.copy(A).lerp(pale, .28 * noise(cx * 3, v * 4 + seed, cz * 3)).lerp(B, a * .96);
    o.lerp(pale, .6 * Math.exp(-((v - .02) ** 2) / .004)); const rus = THREE.MathUtils.smoothstep(noise(cx * 5 + seed, v * 7, cz * 5) * .7 + fine * .3 + (v < .1 ? .24 : 0), 1.02 - k.russet * .75, 1.2 - k.russet * .75); o.lerp(R, rus * .85); o.multiplyScalar(.93 + fine * .12);
    d.data[i] = o.r * 255; d.data[i + 1] = o.g * 255; d.data[i + 2] = o.b * 255; d.data[i + 3] = 255; b[i + 1] = 70 + rus * 130 + fine * 22; b[i + 3] = 255;
  }
  g.putImageData(d, 0, 0); let r = seed * 99 + 7; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 520; i++) { const y = H * (.08 + rnd() * .86); g.fillStyle = `rgba(240,225,170,${.25 + rnd() * .4})`; g.beginPath(); g.ellipse(rnd() * W, y, (1 + rnd() * 1.1) / Math.max(.3, Math.sin(y / H * Math.PI)), 1 + rnd(), 0, 0, 7); g.fill(); }
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; const q = document.createElement('canvas'); q.width = W; q.height = H; q.getContext('2d').putImageData(new ImageData(b, W, H), 0, 0); const rough = new THREE.CanvasTexture(q); for (const t of [map, rough]) { t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; } return { map, rough };
}

export function apple(i) {
  const k = kinds[i], seed = i * 3.7 + 1.3, g = new THREE.Group(), P = new THREE.SplineCurve([[.001, .62], [.07, .64], [.16, .78], [.32, .93], [.58, .95], [.84, .78], [.99, .42], [1, .05], [.9, -.36], [.7, -.7], [.48, -.89], [.3, -.95], [.17, -.9], [.07, -.8], [.001, -.78]].map(([x, y]) => new THREE.Vector2(x, y)));
  const geo = new THREE.LatheGeometry(P.getSpacedPoints(90), 128), p = geo.attributes.position, v = new THREE.Vector3();
  for (let n = 0; n < p.count; n++) { v.fromBufferAttribute(p, n); const a = Math.atan2(v.z, v.x), low = THREE.MathUtils.smoothstep(-v.y, .2, 1), r = 1 + Math.cos(a * 5 + seed) * (.012 + low * .045) + (noise(Math.cos(a) * 1.3 + seed, v.y * 1.2, Math.sin(a) * 1.3) - .5) * .14; v.x *= r; v.z *= r; v.y *= k.tall; v.x += v.y * k.lean; p.setXYZ(n, v.x, v.y, v.z); }
  geo.computeVertexNormals(); const N = geo.attributes.normal, ring = 91; for (let j = 0; j < ring; j++) { const a = j, b = 128 * ring + j, s = new THREE.Vector3().fromBufferAttribute(N, a).add(new THREE.Vector3().fromBufferAttribute(N, b)).normalize(); N.setXYZ(a, s.x, s.y, s.z); N.setXYZ(b, s.x, s.y, s.z); }
  const { map, rough } = skin(k, seed), body = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map, roughnessMap: rough, roughness: 1, clearcoat: .5 * (1 - k.russet), clearcoatRoughness: .28, sheen: .15 })); body.castShadow = body.receiveShadow = true; g.add(body);
  const bark = new THREE.MeshStandardMaterial({ color: '#4d3018', roughness: .9 }), curve = new THREE.CatmullRomCurve3([[0, .55, 0], [.02, .85, .01], [.07, 1.12, .02], [.17, 1.34, .02]].map(([x, y, z]) => new THREE.Vector3(x + y * k.tall * k.lean, y * k.tall, z))), stem = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, .035, 10), bark); stem.castShadow = true; g.add(stem);
  const end = curve.getPoint(1), knob = new THREE.Mesh(new THREE.SphereGeometry(.052, 14, 10), bark); knob.position.copy(end); knob.scale.y = .7; g.add(knob);
  if (i % 2 === 0) { const L = new THREE.PlaneGeometry(1, .5, 24, 12), q = L.attributes.position; for (let n = 0; n < q.count; n++) { const x = q.getX(n) + .5, y = q.getY(n), w = Math.sin(Math.PI * x ** .8) * .98; q.setXYZ(n, x * .82, y * w, -Math.sin(x * 2.6) * .16 + Math.abs(y) * .5 * w + Math.sin(x * 24) * .008); } L.computeVertexNormals(); const leaf = new THREE.Mesh(L, new THREE.MeshStandardMaterial({ color: '#4c7a2a', roughness: .55, side: THREE.DoubleSide })); leaf.position.copy(curve.getPoint(.62)); leaf.rotation.set(-1.15, .25, .3); leaf.castShadow = true; g.add(leaf); }
  g.scale.setScalar(k.size); return g;
}
