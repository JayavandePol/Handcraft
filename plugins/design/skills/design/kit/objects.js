/*
 * objects.js: products you can build without a model file.
 * Real proportions, real edges, and a label drawn with the page's own type.
 * A supplied GLB always beats these: see product() at the bottom.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const physical = (o) => new THREE.MeshPhysicalMaterial(o);
export const finishes = {
  aluminium: () => physical({ color: '#d9dadb', metalness: 1, roughness: 0.28 }),
  gloss: (color) => physical({ color, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 }),
  satin: (color) => physical({ color, roughness: 0.48, clearcoat: 0.25, clearcoatRoughness: 0.5 }),
  matte: (color) => physical({ color, roughness: 0.92 }),
  rubber: (color) => physical({ color, roughness: 0.78, sheen: 0.5, sheenRoughness: 0.6 }),
  glass: (color = '#ffffff', quality = 'high') => quality === 'high'
    ? physical({ color, roughness: 0.04, transmission: 1, thickness: 0.6, ior: 1.5, attenuationColor: color, attenuationDistance: 1.2 })
    : physical({ color, roughness: 0.06, transparent: true, opacity: 0.45, clearcoat: 1 }),
  chrome: () => physical({ color: '#f4f5f6', metalness: 1, roughness: 0.05 }),
  brass: () => physical({ color: '#c9a05a', metalness: 1, roughness: 0.3 }),
  clay: (color = '#b9674a') => physical({ color, roughness: 1 }),
  velvet: (color) => physical({ color, roughness: 1, sheen: 1, sheenRoughness: 0.35, sheenColor: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.45) }),
};

/**
 * Artwork on a canvas. draw(ctx, w, h) uses the page's fonts, so list them in
 * `fonts` ("700 80px Anton") and they are loaded before the first stroke.
 */
export async function artwork({ width = 2048, height = 1024, fonts = [], draw }) {
  await Promise.all(fonts.map((f) => document.fonts.load(f).catch(() => null)));
  const c = document.createElement('canvas');
  c.width = width; c.height = height;
  const ctx = c.getContext('2d');
  draw(ctx, width, height);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  t.redraw = (fn) => { ctx.clearRect(0, 0, width, height); fn(ctx, width, height); t.needsUpdate = true; };
  return t;
}

const lathe = (pts, seg = 96) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);

/** Rounds a polyline profile so every edge catches light. */
function soften(pts, r = 0.05, steps = 5) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const [p, c, n] = [pts[i - 1], pts[i], pts[i + 1]];
    const la = Math.hypot(p[0] - c[0], p[1] - c[1]), lb = Math.hypot(n[0] - c[0], n[1] - c[1]);
    const k = Math.min(r, la / 2, lb / 2);
    const a = [c[0] + ((p[0] - c[0]) / la) * k, c[1] + ((p[1] - c[1]) / la) * k];
    const b = [c[0] + ((n[0] - c[0]) / lb) * k, c[1] + ((n[1] - c[1]) / lb) * k];
    for (let s = 0; s <= steps; s++) {
      const t = s / steps, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]);
    }
  }
  out.push(pts.at(-1));
  return out;
}

function finish(group) {
  group.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return group;
}

function wrap(radius, height, map, { arc = Math.PI * 2, finish: f = 'satin', y = 0 } = {}) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 128, 1, true, -arc / 2, arc), finishes[f]('#ffffff'));
  m.material.map = map; m.position.y = y;
  return m;
}

/** Drinks can. Label art is 2048 x 1024 and its centre faces the camera. */
export function can({ label, color = '#e8e8e8', slim = true } = {}) {
  const g = new THREE.Group(), r = slim ? 0.86 : 1, h = slim ? 3.9 : 3.3, t = h / 2;
  const metal = finishes.aluminium(); metal.side = THREE.DoubleSide;
  const profile = [[0, -t + 0.16], [r * 0.66, -t + 0.12], [r * 0.74, -t], [r * 0.8, -t + 0.04], [r, -t + 0.3], [r, t - 0.42], [r * 0.83, t - 0.1],
    [r * 0.83, t - 0.04], [r * 0.87, t], [r * 0.83, t + 0.02], [r * 0.79, t - 0.02], [r * 0.77, t - 0.12], [0, t - 0.12]];
  g.add(new THREE.Mesh(lathe(soften(profile, 0.07)), metal));
  const sleeve = wrap(r * 1.003, h - 0.74, label || null, { y: -0.06 });
  if (!label) sleeve.material.color.set(color);
  g.add(sleeve);
  const tab = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.045, 12, 32), metal);
  tab.rotation.x = Math.PI / 2; tab.scale.set(0.85, 1.35, 0.6); tab.position.set(0, t - 0.08, 0.14);
  const rivet = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.05, 24), metal); rivet.position.set(0, t - 0.08, -0.06);
  g.add(tab, rivet);
  g.userData.label = sleeve; g.userData.height = h;
  return finish(g);
}

/** Bottle: 'bordeaux', 'sauce' or 'apothecary'. Wine, oil, sauce, skincare. */
export function bottle({ label, glass = '#1d2b1c', cap = '#191919', shape = 'bordeaux', quality = 'high', clear = false } = {}) {
  const p = {
    bordeaux: { pts: [[0, -2.1], [0.6, -2.1], [0.68, -2], [0.68, 0.7], [0.52, 1.05], [0.24, 1.3], [0.22, 2.1], [0.26, 2.12], [0.26, 2.22], [0.2, 2.24]], lab: [0.683, 1.5, -0.8], cap: [0.245, 0.62, 1.95] },
    sauce: { pts: [[0, -1.8], [0.72, -1.8], [0.8, -1.7], [0.8, 0.35], [0.66, 0.75], [0.36, 1.05], [0.32, 1.5], [0.36, 1.52], [0.36, 1.6], [0.3, 1.62]], lab: [0.803, 1.5, -0.7], cap: [0.4, 0.42, 1.66] },
    apothecary: { pts: [[0, -1.5], [0.8, -1.5], [0.9, -1.4], [0.9, 0.5], [0.8, 0.78], [0.4, 0.92], [0.36, 1.2], [0.4, 1.22], [0.36, 1.26]], lab: [0.903, 1.25, -0.42], cap: [0.42, 0.55, 1.4] },
  }[shape];
  const g = new THREE.Group();
  g.add(new THREE.Mesh(lathe(soften(p.pts, 0.14, 8)), clear ? finishes.glass(glass, quality) : finishes.gloss(glass)));
  if (label) { const l = wrap(p.lab[0], p.lab[1], label, { arc: Math.PI * 1.25, finish: 'matte', y: p.lab[2] }); g.add(l); g.userData.label = l; }
  const c = new THREE.Mesh(lathe(soften([[0, -p.cap[1] / 2], [p.cap[0], -p.cap[1] / 2], [p.cap[0], p.cap[1] / 2], [0, p.cap[1] / 2]], 0.04)), finishes.satin(cap));
  c.position.y = p.cap[2]; g.add(c);
  return finish(g);
}

/** Carton. faces: { front, back, left, right, top, bottom } textures; `color` for the rest. */
export function box({ size = [2, 2.8, 0.9], color = '#e9e4da', faces = {}, radius = 0.03 } = {}) {
  const mats = ['right', 'left', 'top', 'bottom', 'front', 'back'].map((f) => {
    const m = finishes.matte(faces[f] ? '#ffffff' : color);
    if (faces[f]) m.map = faces[f];
    return m;
  });
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new RoundedBoxGeometry(...size, 4, radius), mats));
  return finish(g);
}

/** Hardback: cover art on the front, cloth spine, a real page block. */
export function book({ cover, color = '#8d2b20', size = [2.2, 3.1, 0.42] } = {}) {
  const [w, h, d] = size, g = new THREE.Group(), board = 0.05;
  const side = (z, map) => {
    const mats = Array.from({ length: 6 }, () => finishes.matte(color));
    if (map) { mats[4] = finishes.satin('#ffffff'); mats[4].map = map; }
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, board), mats); m.position.z = z;
    return m;
  };
  const spine = new THREE.Mesh(new THREE.BoxGeometry(board, h, d), finishes.matte(color)); spine.position.x = -w / 2 + board / 2;
  const pages = new THREE.Mesh(new THREE.BoxGeometry(w - 0.12, h - 0.14, d - board), finishes.matte('#efe9dc')); pages.position.x = -0.02;
  g.add(side(d / 2, cover), side(-d / 2), spine, pages);
  return finish(g);
}

/** Card, ticket, phone or print: rounded corners and real thickness. */
export function slab({ front, back, size = [2.2, 3.2, 0.06], radius = 0.12, edge = '#f2f2f0', finish: f = 'satin' } = {}) {
  const [w, h, d] = size, r = Math.min(radius, w / 2, h / 2), s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.absarc(w / 2 - r, -h / 2 + r, r, -Math.PI / 2, 0);
  s.lineTo(w / 2, h / 2 - r); s.absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2);
  s.lineTo(-w / 2 + r, h / 2); s.absarc(-w / 2 + r, h / 2 - r, r, Math.PI / 2, Math.PI);
  s.lineTo(-w / 2, -h / 2 + r); s.absarc(-w / 2 + r, -h / 2 + r, r, Math.PI, Math.PI * 1.5);
  const face = (map, z, flip) => {
    const geo = new THREE.ShapeGeometry(s, 24), p = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
    const m = new THREE.Mesh(geo, finishes[f]('#ffffff'));
    if (map) m.material.map = map; else m.material.color.set(edge);
    m.position.z = z; if (flip) m.rotation.y = Math.PI;
    return m;
  };
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 24 }), finishes.satin(edge));
  body.position.z = -d / 2;
  const g = new THREE.Group();
  g.add(body, face(front, d / 2 + 0.002), face(back, -d / 2 - 0.002, true));
  return finish(g);
}

/** Cup, bowl, vase or any turned form, from a profile of [radius, y] pairs. */
export function turned({ profile, finish: f = 'matte', color = f === 'clay' ? '#b9674a' : '#d8d2c6', soft = 0.08 } = {}) {
  const pts = profile || [[0, -1], [0.62, -1], [0.7, -0.9], [0.95, 0.9], [0.97, 1], [0.91, 1], [0.64, -0.82], [0, -0.84]];
  const m = finishes[f](color); m.side = THREE.DoubleSide;
  const g = new THREE.Group();
  g.add(new THREE.Mesh(lathe(soften(pts, soft, 8), 128), m));
  return finish(g);
}

/** 12 inch record with grooves that catch the light. */
export function record({ label, color = '#0d0d0e' } = {}) {
  const g = new THREE.Group(), pts = [[0.06, 0]];
  for (let r = 0.62; r < 1.9; r += 0.016) pts.push([r, 0], [r + 0.008, 0.006]);
  pts.push([1.95, 0], [1.95, -0.03], [0.06, -0.03]);
  const disc = new THREE.Mesh(lathe(pts, 160), physical({ color, roughness: 0.26, anisotropy: 0.9, anisotropyRotation: Math.PI / 2, clearcoat: 0.5, side: THREE.DoubleSide }));
  const mid = new THREE.Mesh(new THREE.CircleGeometry(0.6, 64), finishes.matte('#ffffff'));
  if (label) mid.material.map = label;
  mid.rotation.x = -Math.PI / 2; mid.position.y = 0.012;
  g.add(disc, mid);
  return finish(g);
}

/** A supplied model: centred, scaled to `size`, shadows on. Draco and meshopt both work. */
export async function product(url, { size = 3 } = {}) {
  const [{ GLTFLoader }, { MeshoptDecoder }, { DRACOLoader }] = await Promise.all([
    import('three/addons/loaders/GLTFLoader.js'),
    import('three/addons/libs/meshopt_decoder.module.js'),
    import('three/addons/loaders/DRACOLoader.js'),
  ]);
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  loader.setDRACOLoader(new DRACOLoader().setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/'));
  const { scene, animations } = await loader.loadAsync(url);
  const bounds = new THREE.Box3().setFromObject(scene), dim = bounds.getSize(new THREE.Vector3()), mid = bounds.getCenter(new THREE.Vector3());
  scene.position.sub(mid);
  const g = new THREE.Group();
  g.add(scene); g.scale.setScalar(size / Math.max(dim.x, dim.y, dim.z));
  g.userData.animations = animations;
  return finish(g);
}
