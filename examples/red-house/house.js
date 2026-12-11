/* The house: three stacked volumes of red earth, six windows, a blue door, roof beams. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function house() {
  const g = new THREE.Group(), earth = new THREE.MeshStandardMaterial({ color: '#a8391f', roughness: 1 }), wood = new THREE.MeshStandardMaterial({ color: '#4a2a18', roughness: 0.9 });
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const block = (w, h, d, x, y, z) => add(new RoundedBoxGeometry(w, h, d, 5, 0.12), earth, x, y, z);
  block(4.6, 4.2, 2.6, 0, -0.75, 0); block(2.5, 1.35, 2.2, -0.75, 1.9, -0.1); block(1.5, 3.2, 1.9, 2.85, -0.9, 0.2);
  block(4.6, 0.22, 2.6, 0, 1.42, 0); block(0.5, 0.9, 0.5, -1.5, 2.9, -0.4);
  for (let i = 0; i < 9; i++) { const b = add(new THREE.CylinderGeometry(0.055, 0.055, 0.5, 10), wood, -2 + i * 0.5, 1.12, 1.4); b.rotation.x = Math.PI / 2; }
  for (let i = 0; i < 5; i++) { const b = add(new THREE.CylinderGeometry(0.05, 0.05, 0.45, 10), wood, -1.7 + i * 0.48, 2.34, 1.08); b.rotation.x = Math.PI / 2; }
  // ladder to the roof
  for (const x of [1.3, 1.62]) { const b = add(new THREE.CylinderGeometry(0.03, 0.03, 2.5, 8), wood, x, 0.75, 1.62); b.rotation.x = -0.14; }
  for (let i = 0; i < 7; i++) { const b = add(new THREE.CylinderGeometry(0.022, 0.022, 0.34, 8), wood, 1.46, -0.2 + i * 0.32, 1.755 - i * 0.045); b.rotation.z = Math.PI / 2; }
  add(new THREE.BoxGeometry(0.62, 1.25, 0.08), new THREE.MeshStandardMaterial({ color: '#0b5d63', roughness: 0.7 }), 0.35, -0.02, 1.3);
  const frame = new THREE.MeshStandardMaterial({ color: '#e9b98c', roughness: 1 });
  const places = [[-1.75, 0.35, 1.3], [-0.8, 0.35, 1.3], [2.0, 0.45, 1.31], [2.9, 0.05, 1.16], [-1.35, 1.98, 1.01], [-0.2, 1.98, 1.01]];
  const windows = places.map(([x, y, z]) => {
    add(new THREE.BoxGeometry(0.52, 0.64, 0.05), frame, x, y, z);
    const m = add(new THREE.PlaneGeometry(0.38, 0.5), new THREE.MeshStandardMaterial({ color: '#1a1014', emissive: '#ffb454', emissiveIntensity: 0, roughness: 0.4 }), x, y, z + 0.03); m.castShadow = false;
    for (const [w, h] of [[0.025, 0.5], [0.38, 0.025]]) add(new THREE.BoxGeometry(w, h, 0.02), wood, x, y, z + 0.04);
    return m;
  });
  const lamp = new THREE.PointLight('#ffa64d', 0, 9, 1.6); lamp.position.set(0.3, 0.9, 3.1); g.add(lamp);
  return { group: g, windows, lamp };
}
