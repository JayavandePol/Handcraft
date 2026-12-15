/*
 * stage.js: one 3D stage, done properly.
 *
 * Give it an element that already holds a still (an <img>, or any markup). The
 * still is what search engines, old phones and failed contexts get. The canvas
 * only takes over once a first frame has been drawn.
 *
 *   import { createStage } from './stage.js';
 *   createStage(document.querySelector('#can'), {
 *     light: 'softbox', track: '#story', drag: true,
 *     build({ THREE, scene, camera }) {
 *       const mesh = ...; scene.add(mesh);
 *       return { update({ time, scroll, pointer, drag }) { mesh.rotation.y = drag.x + scroll * 6.28; } };
 *     },
 *   });
 *
 * Needs an import map for "three" and "three/addons/". See references/three.md.
 */
import * as THREE from 'three';
import { lightRig } from './light.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const coarse = matchMedia('(pointer: coarse)');
export const damp = (a, b, lambda, dt) => THREE.MathUtils.damp(a, b, lambda, dt);
export const clamp01 = (v) => Math.min(1, Math.max(0, v));
/** Progress of p inside [a, b], eased. Slice one scroll value into beats. */
export const beat = (p, a, b, ease = (t) => t * t * (3 - 2 * t)) => ease(clamp01((p - a) / (b - a)));

export async function createStage(host, options = {}) {
  const {
    build, light = 'softbox', fov = 28, distance = 10, exposure = 1,
    track = null, drag = false, shadows = true, maxDpr = 2, still = 0, background = null,
    idle = true, // false: draw only when something changed (scroll, pointer, drag)
  } = options;
  if (!host) throw new Error('createStage: no host element');
  host.dataset.stage = 'poster';

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: background === null, powerPreference: 'high-performance' });
  } catch {
    host.dataset.stage = 'failed'; // the still stays, nothing else to do
    return null;
  }

  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true'); // the still or its text carries the meaning
  canvas.className = 'stage__canvas';
  host.append(canvas);

  renderer.toneMapping = THREE.NeutralToneMapping; // keeps a brand colour the brand colour
  renderer.toneMappingExposure = exposure;
  renderer.shadowMap.enabled = shadows;
  renderer.shadowMap.type = THREE.VSMShadowMap; // soft edges

  const scene = new THREE.Scene();
  if (background !== null) scene.background = new THREE.Color(background);
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 100);
  camera.position.set(0, 0, distance);

  const rig = lightRig(THREE, renderer, scene, light, { shadows });
  const quality = coarse.matches || (navigator.hardwareConcurrency || 8) <= 4 ? 'low' : 'high';

  const state = {
    time: 0, dt: 0, scroll: 0, velocity: 0,
    pointer: { x: 0, y: 0, inside: false },
    drag: { x: 0, y: 0, active: false },
    still: false, aspect: 1, quality,
  };
  const target = { scroll: 0, px: 0, py: 0, dx: 0, dy: 0, vx: 0 };

  let parts;
  try {
    parts = (await build({ THREE, scene, camera, renderer, rig, quality, state, host })) || {};
  } catch (error) {
    console.error('stage build failed, keeping the still', error);
    renderer.dispose(); canvas.remove();
    host.dataset.stage = 'failed';
    return null;
  }

  /* ---------- size ---------- */
  let dpr = Math.min(devicePixelRatio || 1, quality === 'low' ? Math.min(1.5, maxDpr) : maxDpr);
  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    state.aspect = w / h;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Keep the subject whole on narrow screens: widen the view instead of cropping it.
    camera.fov = w / h < 1 ? 2 * THREE.MathUtils.radToDeg(Math.atan(Math.tan(THREE.MathUtils.degToRad(fov) / 2) / Math.max(w / h, 0.55))) : fov;
    camera.updateProjectionMatrix();
    parts.resize?.({ width: w, height: h, aspect: w / h });
    draw(0);
  };

  /* ---------- input ---------- */
  const trackEl = typeof track === 'string' ? document.querySelector(track) : track;
  const readScroll = () => {
    if (!trackEl) return;
    const r = trackEl.getBoundingClientRect();
    const span = r.height - innerHeight;
    target.scroll = span > 0 ? clamp01(-r.top / span) : clamp01((innerHeight - r.top) / (innerHeight + r.height));
    wake();
  };
  const onPointer = (e) => {
    const r = host.getBoundingClientRect();
    target.px = ((e.clientX - r.left) / r.width) * 2 - 1;
    target.py = -(((e.clientY - r.top) / r.height) * 2 - 1);
    state.pointer.inside = Math.abs(target.px) <= 1 && Math.abs(target.py) <= 1;
    if (!state.pointer.inside) { target.px = 0; target.py = 0; }
    wake();
  };
  let last = null;
  const down = (e) => { last = { x: e.clientX, y: e.clientY }; state.drag.active = true; target.vx = 0; canvas.setPointerCapture?.(e.pointerId); };
  const move = (e) => {
    if (!last) return;
    const dx = (e.clientX - last.x) * 0.01, dy = (e.clientY - last.y) * 0.01;
    target.dx += dx; target.dy = THREE.MathUtils.clamp(target.dy + dy, -0.6, 0.6); target.vx = dx;
    last = { x: e.clientX, y: e.clientY }; wake();
  };
  const up = () => { last = null; state.drag.active = false; };
  /** Arrow keys and buttons use this, so turning the object never needs a drag. */
  const turn = (radians) => { target.dx += radians; target.vx = 0; wake(); };

  /* ---------- loop ---------- */
  let raf = 0, prev = 0, inView = true, visible = true, paused = false, settled = 0, slow = 0, frames = 0;
  const still1 = () => reduced.matches || paused;

  function draw(dt) {
    state.dt = dt;
    parts.update?.(state);
    parts.render ? parts.render(state) : renderer.render(scene, camera);
  }
  function step(now) {
    raf = 0;
    const dt = Math.min((now - prev) / 1000 || 0.016, 0.05);
    prev = now;
    const before = state.scroll;
    state.time += dt;
    state.scroll = damp(state.scroll, target.scroll, 9, dt);
    state.velocity = (state.scroll - before) / Math.max(dt, 0.001);
    state.pointer.x = damp(state.pointer.x, target.px, 5, dt);
    state.pointer.y = damp(state.pointer.y, target.py, 5, dt);
    if (!state.drag.active) { target.dx += target.vx; target.vx *= 0.94; target.dy *= 0.97; }
    state.drag.x = damp(state.drag.x, target.dx, 12, dt);
    state.drag.y = damp(state.drag.y, target.dy, 12, dt);
    draw(dt);

    // Too slow for two seconds: give up pixels, never frames.
    if (++frames > 30) { slow = dt > 0.024 ? slow + dt : Math.max(0, slow - dt); if (slow > 2 && dpr > 1) { dpr = Math.max(1, dpr - 0.5); slow = 0; resize(); } }

    const moving = Math.abs(state.scroll - target.scroll) + Math.abs(state.pointer.x - target.px) + Math.abs(state.pointer.y - target.py)
      + Math.abs(state.drag.x - target.dx) + Math.abs(target.vx) > 0.0008;
    settled = moving ? 0 : settled + 1;
    if (visible && !still1() && (idle || settled < 8)) raf = requestAnimationFrame(step);
  }
  function wake() {
    if (raf || !visible || still1()) return;
    settled = 0; prev = performance.now(); raf = requestAnimationFrame(step);
  }
  function freeze() { // reduced motion: one composed frame, no input, no loop
    cancelAnimationFrame(raf); raf = 0;
    state.still = true; state.scroll = still; state.velocity = 0;
    state.pointer.x = state.pointer.y = state.drag.x = state.drag.y = 0;
    draw(0);
  }

  const seen = new IntersectionObserver(([e]) => {
    inView = e.isIntersecting; visible = inView && !document.hidden;
    if (visible) wake(); else { cancelAnimationFrame(raf); raf = 0; }
  }, { rootMargin: '10%' });
  const onHide = () => { visible = inView && !document.hidden; if (visible) wake(); else { cancelAnimationFrame(raf); raf = 0; } };
  const onReduce = () => { if (reduced.matches) freeze(); else { state.still = false; readScroll(); wake(); } };
  const onLost = (e) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; host.dataset.stage = 'failed'; };
  const onBack = () => { rig.bake(); host.dataset.stage = 'live'; resize(); wake(); };
  const onKey = (e) => {
    if (e.key === 'ArrowLeft') { turn(-0.4); e.preventDefault(); }
    if (e.key === 'ArrowRight') { turn(0.4); e.preventDefault(); }
  };

  const sizes = new ResizeObserver(resize);
  sizes.observe(host); seen.observe(host);
  document.addEventListener('visibilitychange', onHide);
  reduced.addEventListener('change', onReduce);
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onBack);
  addEventListener('scroll', readScroll, { passive: true });
  if (!coarse.matches) addEventListener('pointermove', onPointer, { passive: true });
  if (drag) {
    canvas.style.touchAction = 'pan-y'; // the page still scrolls under a thumb
    canvas.style.cursor = 'grab';
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
    if (host.tabIndex >= 0) host.addEventListener('keydown', onKey);
  }

  readScroll(); state.scroll = target.scroll;
  try { await renderer.compileAsync(scene, camera); } catch { /* compiles on first draw instead */ }
  resize();
  if (reduced.matches) freeze(); else wake();
  requestAnimationFrame(() => { host.dataset.stage = 'live'; });

  const api = {
    THREE, scene, camera, renderer, state, parts, wake, turn,
    get paused() { return paused; },
    pause(on = !paused) { paused = on; if (!on) wake(); else { cancelAnimationFrame(raf); raf = 0; } return paused; },
    /** Jump to a fixed scroll value, for screenshots and tests. */
    seek(p) { target.scroll = state.scroll = p; draw(0); },
    dispose() {
      cancelAnimationFrame(raf); sizes.disconnect(); seen.disconnect();
      document.removeEventListener('visibilitychange', onHide);
      reduced.removeEventListener('change', onReduce);
      removeEventListener('scroll', readScroll); removeEventListener('pointermove', onPointer);
      removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
      parts.dispose?.();
      scene.traverse((o) => {
        o.geometry?.dispose();
        for (const m of [o.material].flat().filter(Boolean)) { for (const v of Object.values(m)) v?.isTexture && v.dispose(); m.dispose(); }
      });
      rig.dispose(); renderer.dispose(); canvas.remove();
      host.dataset.stage = 'poster';
    },
  };
  // Any button with data-stage-pause="#id" pauses that stage.
  if (host.id) for (const b of document.querySelectorAll(`[data-stage-pause="#${host.id}"]`)) {
    b.addEventListener('click', () => { const on = api.pause(); b.setAttribute('aria-pressed', String(on)); });
  }
  host.stage = api;
  return api;
}
