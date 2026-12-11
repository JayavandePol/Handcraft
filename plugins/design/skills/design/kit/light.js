/*
 * light.js: five studio set-ups, built in code so no HDR file is needed.
 * Light is what separates a product shot from a grey blob: every rig has one
 * big key, something dark to reflect, and an edge.
 */
const RIGS = {
  // big soft key top left, strip on the right, dark floor: the packshot
  softbox: { env: 0.9, key: [-3.5, 5, 4], keyPower: 3.2, fill: 1, ambient: '#5a5c60',
    boxes: [[[-5, 4, 3], [5, 4], 9], [[6, 1.5, 1], [1.2, 7], 8], [[0, 7, -1], [6, 2], 3], [[0, -5, 0], [10, 10], 0.15]] },
  // low sun through a window: warm, hard, long shadow
  window: { env: 0.75, key: [5, 3.2, 3], keyPower: 4.4, fill: 1.5, keyColor: '#ffe2b8', ambient: '#77726a',
    boxes: [[[6, 3, 2], [2, 5], 10, '#ffdcae'], [[6, 3, -1.4], [1.2, 5], 10, '#ffdcae'], [[-6, 2, 2], [6, 6], 1.1, '#b9cbe6'], [[-1, 1.5, 9], [9, 6], 2.2, '#fff3e2']] },
  // black room, two edges: watches, bottles, anything glossy
  rim: { env: 1, key: [4, 4, -3], keyPower: 3, fill: 0.9, ambient: '#121213',
    boxes: [[[-5, 1, -2], [0.8, 8], 16], [[5, 1, -2], [0.8, 8], 16], [[0, 6, 1], [5, 0.7], 5], [[0, 1, 10], [7, 5], 1.5]] },
  // overcast sky: matte things, paper, clay, landscapes
  overcast: { env: 1.05, key: [-2, 7, 3], keyPower: 2, fill: 0.5, ambient: '#b9bfc6',
    boxes: [[[0, 8, 0], [16, 16], 1.8, '#f2f6ff'], [[0, -6, 0], [16, 16], 0.5, '#8a8378']] },
  // two coloured sources, pass them in: posters, night, music
  gels: { env: 1, key: [-4, 3, 4], keyPower: 1.2, fill: 0.5, ambient: '#1c1c26',
    boxes: [[[-6, 1, 2], [3, 6], 9, 'a'], [[6, 0, 1], [3, 6], 9, 'b'], [[0, 7, 2], [4, 1], 4], [[0, 0, 10], [6, 6], 1.1]] },
};

export function lightRig(THREE, renderer, scene, name = 'softbox', { shadows = true, a = '#ff5a36', b = '#3d6bff' } = {}) {
  const opts = typeof name === 'object' ? name : { name };
  const spec = RIGS[opts.name] || RIGS.softbox;
  const gel = { a: opts.a || a, b: opts.b || b };
  const room = new THREE.Scene();
  room.background = new THREE.Color(opts.ambient || spec.ambient);
  const trash = [];
  for (const [pos, size, power, color] of spec.boxes) {
    const geo = new THREE.PlaneGeometry(...size);
    const mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    mat.color.set(gel[color] || color || '#ffffff').multiplyScalar(power);
    const box = new THREE.Mesh(geo, mat);
    box.position.set(...pos); box.lookAt(0, 0, 0);
    room.add(box); trash.push(geo, mat);
  }
  let env = null;
  const bake = () => { // lives on the graphics card only, so a lost context means baking it again
    env?.dispose();
    const pmrem = new THREE.PMREMGenerator(renderer);
    env = pmrem.fromScene(room, 0.035);
    scene.environment = env.texture;
    pmrem.dispose(); trash.forEach((t) => t.dispose());
  };
  bake();
  scene.environmentIntensity = spec.env;

  const key = new THREE.DirectionalLight(opts.keyColor || spec.keyColor || '#ffffff', spec.keyPower);
  key.position.set(...spec.key);
  key.castShadow = shadows;
  key.shadow.mapSize.set(512, 512);
  key.shadow.radius = 9; key.shadow.blurSamples = 20; key.shadow.bias = -0.0005; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 0.5, far: 25 });
  scene.add(key);

  // a weak light beside the camera, so the face the visitor reads is never the dark one
  const fill = new THREE.DirectionalLight('#ffffff', opts.fill ?? spec.fill);
  fill.position.set(-1, 1.5, 9); scene.add(fill);

  return {
    key, fill, bake, get env() { return env.texture; },
    /** A floor that shows only the shadow, so the object sits on the page itself. */
    floor(y = -1.5, opacity = 0.28) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity }));
      m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true;
      scene.add(m); return m;
    },
    dispose() { env.dispose(); key.dispose?.(); },
  };
}
export const rigs = Object.keys(RIGS);
