/*
 * sheet.js: one piece of paper or cloth that hangs, waves and curls.
 * Posters, tickets, textiles, flags, letters. `curl` 0..1 rolls it up from the foot.
 */
import * as THREE from 'three';

export function sheet({ map = null, size = [2.6, 3.6], cloth = false, color = '#ffffff', wave = 0.06 }) {
  const [w, h] = size, geo = new THREE.PlaneGeometry(w, h, 60, 84), pos = geo.attributes.position, base = pos.array.slice();
  const mat = new THREE.MeshPhysicalMaterial({ map, color, side: THREE.DoubleSide, roughness: cloth ? 1 : 0.85, sheen: cloth ? 0.8 : 0, sheenRoughness: 0.5 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true; // it never receives: a thin sheet only shadows itself badly
  const R = 0.42;
  const set = (time, curl = 0, wind = 1) => {
    const line = -h / 2 + curl * h; // everything below this line is rolled towards you
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3], y = base[i * 3 + 1], free = 1 - (y + h / 2) / h;
      let ny = y;
      let nz = Math.sin(x * 1.7 + time * 1.3 + y * 0.8) * wave * wind * (0.25 + free * 1.4);
      if (cloth) nz += Math.sin(x * 5.2 + y * 0.6 + time * 0.5) * 0.05;
      if (curl > 0 && y < line) {
        const a = (line - y) / R, r = R * Math.max(0.55, 1 - a * 0.04);
        ny = line - Math.sin(a) * r; nz += (1 - Math.cos(a)) * r;
      }
      pos.setXYZ(i, x, ny, nz);
    }
    pos.needsUpdate = true; geo.computeVertexNormals();
  };
  set(0);
  return { mesh, set };
}
