/*
 * terrain.js: a landscape the camera crosses: 'dunes', 'peaks' or 'sea'.
 * Colour follows height, so it reads as ground and never as a wireframe.
 */
import * as THREE from 'three';
import { SimplexNoise } from 'three/addons/math/SimplexNoise.js';

export function terrain({ scene, kind = 'dunes', low = '#6f4a35', high = '#f0c79a', fog = '#f3dcc2', size = 60, detail = kind === 'sea' ? 110 : 300, seed = 3 }) {
  let s = seed;
  const n = new SimplexNoise({ random: () => { s = (s * 16807) % 2147483647; return s / 2147483647; } });
  const height = {
    dunes: (x, z) => (1 - Math.sqrt(n.noise(x * 0.07, z * 0.045) ** 2 + 0.004)) ** 2 * 2.6 + n.noise(x * 0.3, z * 0.22) * 0.16,
    peaks: (x, z) => { let a = 1, f = 0.06, o = 0; for (let i = 0; i < 6; i++) { o += a * (1 - Math.abs(n.noise(x * f, z * f))); a *= 0.42; f *= 2.05; } return Math.max(0, o - 0.8) ** 1.7 * 6; },
    sea: () => 0,
  }[kind];
  const geo = new THREE.PlaneGeometry(size, size, detail, detail); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position, col = new Float32Array(p.count * 3);
  const a = new THREE.Color(low), b = new THREE.Color(high), c = new THREE.Color();
  let max = 0.01;
  for (let i = 0; i < p.count; i++) { const y = height(p.getX(i), p.getZ(i)); p.setY(i, y); max = Math.max(max, y); }
  geo.computeVertexNormals();
  const up = geo.attributes.normal;
  for (let i = 0; i < p.count; i++) { // snow lies on gentle slopes, rock shows on steep ones; sand and water go by height
    const t = kind === 'sea' ? 0.3 : kind === 'peaks' ? THREE.MathUtils.smoothstep(up.getY(i), 0.45, 0.72) * Math.min(1, 0.35 + p.getY(i) / max * 1.6) : (Math.max(0, p.getY(i)) / max) ** 0.8;
    c.lerpColors(a, b, t); col.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: kind === 'sea' ? 0.18 : 1 }));
  mesh.receiveShadow = true; scene.add(mesh);
  scene.fog = new THREE.Fog(fog, size * 0.12, size * 0.48);
  return {
    mesh, height,
    update(time) {
      if (kind !== 'sea') return;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i);
        p.setY(i, Math.sin(x * 0.5 + time * 0.9) * 0.16 + Math.sin(z * 0.8 + x * 0.3 + time * 1.2) * 0.1 + n.noise(x * 0.35 + time * 0.1, z * 0.35) * 0.12);
      }
      p.needsUpdate = true; geo.computeVertexNormals();
    },
  };
}
