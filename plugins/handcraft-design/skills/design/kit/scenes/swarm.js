/*
 * swarm.js: hundreds of one real thing, rearranged by scroll.
 * An arrangement is (i, n) => ({ p: [x, y, z], r: [x, y, z], s }). Pass two or more.
 */
import * as THREE from 'three';

const rand = (i, k = 1) => { const s = Math.sin(i * 127.1 * k + k * 311.7) * 43758.5453; return s - Math.floor(s); };
const TAU = Math.PI * 2;

export const arrange = {
  grid: ({ cols = 20, gap = 0.5, tilt = 0 } = {}) => (i, n) => ({
    p: [((i % cols) - (cols - 1) / 2) * gap, (Math.floor(i / cols) - (Math.ceil(n / cols) - 1) / 2) * -gap, 0], r: [tilt, 0, 0], s: 1 }),
  heap: ({ spread = 2.4, height = 1.6, y = -1.5 } = {}) => (i) => {
    const a = rand(i) * TAU, d = Math.sqrt(rand(i, 2)) * spread;
    return { p: [Math.cos(a) * d, y + (1 - d / spread) ** 1.3 * height * rand(i, 3), Math.sin(a) * d], r: [rand(i, 4) * TAU, rand(i, 5) * TAU, rand(i, 6) * TAU], s: 1 };
  },
  ring: ({ radius = 2.2, rows = 3, gap = 0.4 } = {}) => (i, n) => {
    const per = Math.ceil(n / rows), a = ((i % per) / per) * TAU;
    return { p: [Math.cos(a) * radius, (Math.floor(i / per) - (rows - 1) / 2) * gap, Math.sin(a) * radius], r: [0, -a, 0], s: 1 };
  },
  ball: ({ radius = 1.9 } = {}) => (i, n) => {
    const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996;
    return { p: [Math.cos(a) * r * radius, y * radius, Math.sin(a) * r * radius], r: [a, y * 3, 0], s: 1 };
  },
  cloud: ({ size = [9, 5, 5] } = {}) => (i) => ({
    p: size.map((s, k) => (rand(i, k + 7) - 0.5) * s), r: [rand(i, 1) * TAU, rand(i, 2) * TAU, 0], s: 0.6 + rand(i, 3) * 0.8 }),
  stack: ({ per = 24, gap = 0.12, spread = 0.8, y = -1.5 } = {}) => (i, n) => {
    const c = Math.floor(i / per), side = Math.ceil(Math.sqrt(Math.ceil(n / per)));
    return { p: [((c % side) - (side - 1) / 2) * spread, (i % per) * gap + y, (Math.floor(c / side) - (side - 1) / 2) * spread], r: [0, rand(i) * 0.5, 0], s: 1 };
  },
  /** Spells a word or a mark. draw(ctx, w, h) paints it in black on clear. */
  shape: ({ draw, width = 6, res = 160, scale = 0.8, turn = [0, 0, 0] } = {}) => {
    const c = document.createElement('canvas'); c.width = res; c.height = Math.round(res / 2.4);
    const x = c.getContext('2d', { willReadFrequently: true });
    draw(x, c.width, c.height);
    const d = x.getImageData(0, 0, c.width, c.height).data, on = [];
    for (let i = 3; i < d.length; i += 4) if (d[i] > 128) { const k = (i - 3) / 4; on.push([k % c.width, Math.floor(k / c.width)]); }
    return (i, n) => {
      const [px, py] = on[Math.floor((i / n) * on.length)] || [0, 0], k = width / c.width;
      return { p: [(px - c.width / 2) * k, -(py - c.height / 2) * k, (rand(i) - 0.5) * 0.15], r: turn, s: scale };
    };
  },
};

export function swarm({ geometry, material, count = 400, arrangements, stagger = 0.35, colors }) {
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
  const e = new THREE.Euler(), m = new THREE.Matrix4(), size = new THREE.Vector3(), p = new THREE.Vector3(), q = new THREE.Quaternion();
  const sets = arrangements.map((f) => Array.from({ length: count }, (_, i) => {
    const a = f(i, count);
    return { p: new THREE.Vector3(...a.p), q: new THREE.Quaternion().setFromEuler(e.set(...a.r)), s: a.s ?? 1 };
  }));
  if (colors) { const c = new THREE.Color(); for (let i = 0; i < count; i++) mesh.setColorAt(i, c.set(colors[i % colors.length])); }
  let last = -1;
  /** t runs from 0 to arrangements.length - 1. Pieces leave one after another and arc on the way. */
  const set = (t) => {
    if (Math.abs(t - last) < 1e-4) return;
    last = t;
    const k = Math.max(0, Math.min(Math.floor(t), sets.length - 2)), f = Math.min(Math.max(t - k, 0), 1), A = sets[k], B = sets[k + 1];
    for (let i = 0; i < count; i++) {
      let u = Math.min(Math.max((f - rand(i, 9) * stagger) / (1 - stagger), 0), 1); u = u * u * (3 - 2 * u);
      p.lerpVectors(A[i].p, B[i].p, u); p.z += Math.sin(u * Math.PI) * 0.9 * (rand(i, 4) - 0.2);
      q.slerpQuaternions(A[i].q, B[i].q, u); size.setScalar(A[i].s + (B[i].s - A[i].s) * u);
      mesh.setMatrixAt(i, m.compose(p, q, size));
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  set(0);
  return { mesh, set };
}
