/*
 * planes.js: pictures as real sheets in space. Layouts: 'arc' (a curved wall in
 * front of you), 'tunnel' (fly past them), 'drift' (loose, at many depths).
 * The sheets bend with scroll speed. Keep the same pictures as a list in the HTML.
 */
import * as THREE from 'three';

export async function planes({ scene, images, layout = 'arc', height = 2, gap = 0.3, bend = 1, radius = 7 }) {
  const loader = new THREE.TextureLoader(); loader.setCrossOrigin('anonymous');
  const tex = await Promise.all(images.map((src) => (src.isTexture ? src : loader.loadAsync(src))));
  const g = new THREE.Group(), uBend = { value: 0 };
  const widths = tex.map((t) => (height * t.image.width) / t.image.height);
  const total = widths.reduce((a, b) => a + b + gap, 0);
  let x = 0;
  const sheets = tex.map((t, i) => {
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const mat = new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, toneMapped: false });
    mat.onBeforeCompile = (s) => {
      s.uniforms.uBend = uBend;
      s.vertexShader = 'uniform float uBend;\n' + s.vertexShader.replace('#include <begin_vertex>',
        'vec3 transformed = position; transformed.z -= uBend * sin(uv.x * 3.14159) * .55; transformed.y += uBend * sin(uv.x * 6.28318) * .06;');
    };
    const m = new THREE.Mesh(new THREE.PlaneGeometry(widths[i], height, 32, 1), mat);
    m.userData = { at: x + widths[i] / 2, i };
    x += widths[i] + gap; g.add(m);
    return m;
  });
  scene.add(g);

  const n = sheets.length;
  const place = (shift) => sheets.forEach((m) => {
    const { at, i } = m.userData;
    if (layout === 'tunnel') {
      const len = n * 2.6, z = (((i * 2.6 + shift * len) % len) + len) % len - len + 7;
      m.position.set((i % 2 ? 1 : -1) * (1.9 + (i % 3) * 0.35), ((i % 3) - 1) * 0.8, z);
      m.rotation.y = (i % 2 ? -1 : 1) * 0.35;
    } else if (layout === 'drift') {
      const d = (i * 0.618) % 1;
      m.position.set((((i * 0.381 + 0.1) % 1) - 0.5) * 9, (((i * 0.729) % 1) - 0.5) * 5 + shift * (2 + (1 - d) * 6), -d * 6);
    } else {
      const s = (((at + shift * total) % total) + total) % total - total / 2, a = s / radius;
      m.position.set(Math.sin(a) * radius, 0, (1 - Math.cos(a)) * radius);
      m.rotation.y = -a;
    }
  });
  place(0);
  return {
    group: g, sheets,
    update({ scroll, velocity, dt, drag }) {
      place(scroll - drag.x * 0.08);
      uBend.value = THREE.MathUtils.damp(uBend.value, THREE.MathUtils.clamp(velocity * 1.2 * bend, -1, 1), 6, dt || 0.016);
    },
  };
}
