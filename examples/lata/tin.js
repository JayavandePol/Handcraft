/* A fish tin that opens: body, rim, a lid that rolls up round a key, five sardines in oil. */
import * as THREE from 'three';
import { finishes } from '../../plugins/design/skills/design/kit/objects.js';

const W = 3.7, H = 2.4, D = 0.78, R = 0.82;

function outline(w = W, h = H, r = R, Type = THREE.Shape) {
  const s = new Type(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0);
  s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI);
  s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}
const rim = (w, h, r, thick, z) => {
  const pts = outline(w, h, r).getSpacedPoints(160).map((p) => new THREE.Vector3(p.x, p.y, z));
  pts.pop();
  return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 220, thick, 10, true), finishes.aluminium());
};

/** The lid is a grid pressed into the outline, so it can roll. */
function lid(map) {
  const w = W - 0.12, h = H - 0.12, r = R - 0.06, geo = new THREE.PlaneGeometry(w, h, 120, 24), p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), over = Math.max(0, Math.abs(x) - (w / 2 - r)), half = h / 2 - r + Math.sqrt(Math.max(0, r * r - over * over));
    const y = (p.getY(i) / (h / 2)) * half;
    p.setY(i, y); uv.setXY(i, x / w + 0.5, y / h + 0.5);
  }
  const base = p.array.slice();
  const outside = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map, roughness: 0.42, metalness: 0.1, clearcoat: 0.45, clearcoatRoughness: 0.15, envMapIntensity: 0.4, side: THREE.FrontSide }));
  const inside = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: '#d9b56a', roughness: 0.3, metalness: 0.9, side: THREE.BackSide }));
  outside.castShadow = true;
  const g = new THREE.Group(); g.add(outside, inside);
  const key = new THREE.Group(), steel = finishes.aluminium();
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, H + 0.7, 16), steel);
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.05, 12, 40), steel); loop.position.y = -(H + 0.7) / 2 - 0.22;
  key.add(bar, loop); key.traverse((m) => { m.castShadow = true; }); g.add(key);

  const tight = 0.16, sheet = 0.011; // radius of the key, thickness added per radian
  const set = (open) => {
    const from = w / 2, line = from - open * (w - 0.25); // everything right of the line is on the roll
    const turns = (from - line);
    let a = 0; { let left = turns, r0 = tight; while (left > 0) { const st = 0.05; left -= r0 * st; a += st; r0 += sheet * st; } }
    const big = tight + a * sheet, cx = line, cz = big;
    for (let i = 0; i < p.count; i++) {
      const x = base[i * 3], y = base[i * 3 + 1], s = x - line;
      if (s <= 0 || open <= 0) { p.setXYZ(i, x, y, 0); continue; }
      let left = s, ang = 0, rad = big; while (left > 0) { const st = Math.min(0.06, left / rad); left -= rad * st; ang += st; rad = Math.max(tight, rad - sheet * st); if (st < 1e-4) break; }
      p.setXYZ(i, cx + Math.sin(ang) * rad, y, cz - Math.cos(ang) * rad);
    }
    p.needsUpdate = true; geo.computeVertexNormals();
    key.visible = open > 0.001; key.position.set(cx, 0, cz); key.rotation.y = open * 14;
  };
  set(0);
  return { group: g, set, outside };
}

function sardine() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 512); // once round the body: back, flank, belly, flank, back
  [[0, '#1f3a44'], [0.13, '#2f5a66'], [0.2, '#8fb0b5'], [0.28, '#e3e8e6'], [0.5, '#f5f2ea'], [0.72, '#e3e8e6'], [0.8, '#8fb0b5'], [0.87, '#2f5a66'], [1, '#1f3a44']].forEach(([a, b]) => g.addColorStop(a, b));
  x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
  x.fillStyle = 'rgba(24,44,52,.55)';
  for (const y of [118, 394]) for (let i = 0; i < 11; i++) { x.beginPath(); x.ellipse(90 + i * 80, y + Math.sin(i) * 4, 13, 9, 0, 0, 7); x.fill(); }
  x.strokeStyle = 'rgba(255,255,255,.2)'; x.lineWidth = 2; // scales
  for (let row = 0; row < 26; row++) for (let i = 0; i < 46; i++) { x.beginPath(); x.arc(i * 23 + (row % 2) * 11, row * 20, 11, -1.2, 1.2); x.stroke(); }
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.rotation = Math.PI / 2; map.center.set(0.5, 0.5);
  const pts = [[0.001, -1.56], [0.12, -1.55], [0.19, -1.46], [0.235, -1.1], [0.262, -0.5], [0.262, 0.1], [0.235, 0.7], [0.18, 1.2], [0.12, 1.45], [0.07, 1.55], [0.001, 1.56]];
  const curve = new THREE.CatmullRomCurve3(pts.map(([a, b]) => new THREE.Vector3(a, b, 0))).getPoints(60).map((v) => new THREE.Vector2(Math.max(0.001, v.x), v.y));
  return { geo: new THREE.LatheGeometry(curve, 40), mat: new THREE.MeshPhysicalMaterial({ map, roughness: 0.3, metalness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1 }) };
}

export function tin(map) {
  const g = new THREE.Group();
  const wall = outline(); wall.holes.push(outline(W - 0.07, H - 0.07, R - 0.035, THREE.Path));
  const side = new THREE.MeshPhysicalMaterial({ color: '#c9230f', roughness: 0.35, metalness: 0.1, clearcoat: 0.7 });
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(wall, { depth: D, bevelEnabled: false, curveSegments: 40 }), side); body.position.z = -D;
  const floor = new THREE.Mesh(new THREE.ShapeGeometry(outline(), 40), finishes.aluminium()); floor.position.z = -D + 0.02; floor.material.color.set('#d9b56a'); floor.receiveShadow = true;
  const under = new THREE.Mesh(new THREE.ShapeGeometry(outline(), 40), finishes.aluminium()); under.rotation.y = Math.PI; under.position.z = -D;
  const top = rim(W, H, R, 0.055, 0.01), foot = rim(W, H, R, 0.045, -D);
  g.add(body, floor, under, top, foot);
  const { geo, mat } = sardine();
  for (let i = 0; i < 5; i++) {
    const f = new THREE.Mesh(geo, mat), y = (i - 2) * 0.43, short = 1 - (Math.abs(i - 2) / 2) ** 3 * 0.24;
    f.position.set((i % 2 ? 0.05 : -0.05), y, -0.34 + (i % 2) * 0.03);
    f.rotation.set(0, 0, Math.PI / 2 * (i % 2 ? -1 : 1) + (i - 2) * 0.012); f.rotateY(1.2 + i * 0.5 * (i % 2 ? 1 : -1) * 0.35); f.scale.set(0.95, short, 0.95);
    f.castShadow = f.receiveShadow = true; g.add(f);
  }
  const oil = new THREE.Mesh(new THREE.ShapeGeometry(outline(W - 0.1, H - 0.1, R - 0.05), 40), new THREE.MeshPhysicalMaterial({ color: '#d99a1c', transparent: true, opacity: 0.4, roughness: 0.04, clearcoat: 1, depthWrite: false }));
  oil.position.z = -0.27; g.add(oil);
  const l = lid(map); l.group.position.z = 0.035; g.add(l.group);
  g.traverse((m) => { if (m.isMesh && m !== oil) m.castShadow = true; });
  return { group: g, open: l.set, paint(m, color) { l.outside.material.map = m; l.outside.material.needsUpdate = true; side.color.set(color); } };
}
