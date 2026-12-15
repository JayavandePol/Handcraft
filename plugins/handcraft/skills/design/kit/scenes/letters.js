/*
 * letters.js: a word as solid objects, one mesh per letter so each can move.
 * Needs a TTF, not a woff2:
 *   https://cdn.jsdelivr.net/fontsource/fonts/<font-id>@latest/latin-<weight>-normal.ttf
 */
import * as THREE from 'three';
import { TTFLoader } from 'three/addons/loaders/TTFLoader.js';
import { Font } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { finishes } from '../objects.js';

export async function letters({ text, font, size = 1, depth = 0.4, bevel = 0.02, tracking = 0, finish = 'satin', color = '#ffffff', side } = {}) {
  const face = new Font(await new TTFLoader().loadAsync(font));
  const g = new THREE.Group();
  const front = typeof finish === 'function' ? finish() : finishes[finish](color);
  const edge = side ? finishes.satin(side) : front;
  const scale = size / face.data.resolution;
  let x = 0;
  for (const ch of text) {
    const advance = (face.data.glyphs[ch]?.ha ?? face.data.resolution * 0.3) * scale;
    if (ch.trim()) {
      const geo = new TextGeometry(ch, { font: face, size, depth, curveSegments: 10, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel * 0.7, bevelSegments: 4 });
      geo.computeBoundingBox();
      const mid = geo.boundingBox.getCenter(new THREE.Vector3());
      geo.translate(-mid.x, -mid.y, -mid.z); // each letter turns around its own middle
      const m = new THREE.Mesh(geo, [front, edge]);
      m.position.set(x + mid.x, mid.y, 0);
      m.castShadow = m.receiveShadow = true;
      m.userData.home = new THREE.Vector3();
      g.add(m);
    }
    x += advance + tracking * size;
  }
  const bounds = new THREE.Box3().setFromObject(g), c = bounds.getCenter(new THREE.Vector3());
  for (const m of g.children) { m.position.sub(c); m.userData.home.copy(m.position); }
  g.userData.width = bounds.max.x - bounds.min.x;
  return g;
}
