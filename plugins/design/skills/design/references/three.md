# Building the 3D

`kit/stage.js` takes care of size, sharpness, light, scroll, pointer, dragging, pausing off screen, reduced motion, lost contexts and clean-up. You write what stands on it. Serve the page over http; modules do not run from `file://`.

## Contents
1. The smallest stage · 2. What `update` gets · 3. Telling a story with scroll · 4. One object through the whole page · 5. Scenes · 6. Supplied models · 7. `model-viewer` · 8. The still · 9. Access · 10. Budget · 11. Looks wrong? · 12. React and friends

## 1. The smallest stage

```html
<script type="importmap">{"imports":{
  "three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js",
  "three/addons/":"https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/"}}</script>

<div class="stage" id="can" style="height:80svh">
  <img class="stage__still" src="can.webp" width="900" height="1200" alt="Red can with a plum on the label">
</div>

<script type="module">
  import { createStage } from './stage.js';
  import { can, artwork } from './objects.js';

  createStage(document.querySelector('#can'), {
    light: 'softbox', drag: true, track: '#story',
    async build({ scene, rig }) {
      const label = await artwork({ width: 2048, height: 1024, fonts: ['400 200px "Bowlby One"'], draw(c, w, h) {
        c.fillStyle = '#c9230f'; c.fillRect(0, 0, w, h);
        c.fillStyle = '#ffe9c9'; c.textAlign = 'center'; c.font = '400 300px "Bowlby One"'; c.fillText('PLUM', w / 2, h * .55);
      } });
      const o = can({ label }); scene.add(o); rig.floor(-1.97);
      return { update({ time, scroll, drag }) { o.rotation.y = drag.x + scroll * Math.PI * 2; } };
    },
  });
</script>
```

Versions are fixed on purpose. With a bundler: `npm i three` and drop the import map.

Options: `light`, `fov` 28, `distance` 10, `exposure` 1, `track` (the element whose scroll drives it), `drag`, `shadows`, `maxDpr` 2, `still` (scroll value shown with reduced motion), `background` (default transparent), `idle: false` (draw only when something changes: use it for objects without a movement of their own, it saves the battery).

## 2. What `update` gets

`time` seconds · `dt` · `scroll` 0 to 1, smoothed · `velocity` · `pointer.x/y` −1 to 1 and `pointer.inside` · `drag.x/y` in radians · `still` · `aspect` · `quality` `'low'` on phones and weak machines.

Return `resize({ aspect })` when the composition has to change on narrow screens. Move the object, not the camera: `o.position.x = aspect > 1.2 ? 1.6 : 0`.

## 3. Telling a story with scroll

`beat(p, from, to)` gives 0 to 1 between two moments, eased. Write the story as beats first, in words:

```js
import { beat } from './stage.js';
// 0–.3 shows the front · .3–.6 turns to the back · .6–1 the lid comes off
update({ scroll }) {
  o.rotation.y = beat(scroll, .3, .6) * Math.PI;
  lid.position.y = 1.4 + beat(scroll, .6, 1) * 1.2;
}
```

- One change per beat. The text for a beat appears after the movement has started and stays during the pause behind it.
- Leave pauses: 30 to 40% of the distance nothing moves, so people can read.
- 80 to 120vh per beat. More feels like treading water.
- Scrolling back runs it back. State follows from `scroll`, never from counters.

## 4. One object through the whole page

Lay a track over the full length of the journey and let the stage stick inside it; the sections scroll past. `<div class="journey"><div class="route"><div class="holder"><div class="stage">…</div></div></div><section>…</section></div>`

```css
.journey { position: relative; }
.route { position: absolute; inset: 0; z-index: 0; pointer-events: none; }
.holder { position: sticky; top: 0; height: 100svh; }
.journey > section { position: relative; z-index: 1; min-height: 100svh; }
.holder .stage { height: 100%; }
```
```js
createStage(el, { track: '.journey', build({ scene }) { …
  const stops = [ { x: 1.8, y: 0, r: -.3, s: 1 }, { x: -1.8, y: .2, r: 2.8, s: 1.1 }, { x: 0, y: -.4, r: 6.1, s: .8 } ];
  return { update({ scroll, aspect }) {
    const t = scroll * (stops.length - 1), i = Math.min(Math.floor(t), stops.length - 2), u = beat(t - i, .2, .8), mix = (k) => stops[i][k] + (stops[i + 1][k] - stops[i][k]) * u;
    o.position.set(aspect > 1 ? mix('x') : 0, mix('y') + (aspect > 1 ? 0 : 1), 0); o.rotation.y = mix('r'); o.scale.setScalar(mix('s') * (aspect > 1 ? 1 : .7));
  } }; } });
```
`designs/tin` (an object) and `designs/mesa` (a place, with the sky as the page's own colour) work this way. Leave the side empty where the object stands. Text never runs over it on a phone: there the object takes the top half.

## 5. Scenes

- `letters({ text, font, size, depth, finish, color, side })`: one mesh per letter, `m.userData.home` is its place. `font` is a TTF: `https://cdn.jsdelivr.net/fontsource/fonts/<font-id>@latest/latin-<weight>-normal.ttf`. Fit: `w.scale.setScalar(6 / w.userData.width)`. Keep the same word as real text in the page.
- `swarm({ geometry, material, count, arrangements, colors })` → `set(t)`. `arrange.grid / heap / ring / ball / cloud / stack / shape`. `shape` draws any word or mark on a canvas. 400 to 1500 pieces, 500 on phones.
- `planes({ scene, images, layout })` → return it as it is from `build`. Keep the pictures as a list of links in the HTML too.
- `sheet({ map, size, cloth })` → `mesh`, `set(time, curl, wind)`.
- `field({ scene, kind, paper, shade, light })` → return it as it is. `recolor()` for other colours.
- `terrain({ scene, kind, low, high, fog })` → move the camera yourself; `fog` equals the page's colour so that the horizon disappears into the page; for an exact match set `renderer.toneMapping = THREE.NoToneMapping` in `build`. For the sea call `update(time)`.
- `points({ forms, colors })` → `mesh`, `set(scroll, time)`, `resize`.

`kit/lab.html` shows all of them at once; open it to see what a setting does.

## 6. Supplied models

`const thing = await product('/model.glb', { size: 3 })`. Draco, meshopt and animations work. Make it light first:

```
npx @gltf-transform/cli optimize in.glb out.glb --texture-compress webp --texture-size 1024
```
Aim for under 2 MB on a page, 4 MB when the product is the page, under 100,000 triangles. Check before using: is the origin in the middle, do the materials have names, is there baked-in light (remove it)? Only use models the user owns or that have a licence for it, and note the source.

## 7. `model-viewer` instead

For one product in a shop that people turn and look at in AR, `<model-viewer>` is less work and has AR on phones. Use it when the 3D does not have to do anything with the page.

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@google/model-viewer@4.4.0/dist/model-viewer.min.js"></script>
<model-viewer src="chair.glb" poster="chair.webp" alt="Oak chair with a woven seat" camera-controls touch-action="pan-y" ar loading="lazy" shadow-intensity="1" style="width:100%;height:480px"></model-viewer>
```

## 8. The still

Every stage has a picture underneath that search engines, old phones, reduced data and failed contexts see. It is also the LCP. Make it from the stage itself: run the page, then `look.mjs`, or save `stage.renderer.domElement.toDataURL('image/webp')` right after `stage.seek(0)`. Same framing, so that the switch cannot be seen. No picture yet? Then use markup that says the same: the name, the colour, the facts.

## 9. Access

The canvas is `aria-hidden`; the still's `alt` and the text say what it shows. When turning matters, give the host `tabindex="0"`, `role="group"` and an `aria-label`, so that the arrow keys work, and add two buttons that call `stage.turn(±.6)`. Moves by itself for more than 5 seconds: `<button data-stage-pause="#can" aria-pressed="false">Pause</button>`. Price, choice and buy button are always ordinary HTML beside it.

## 10. Budget

- One live stage in view, two on a page. A third becomes a still or joins the first scene.
- Under 100 draw calls, 150,000 triangles, 4 textures of 2048. Many equal things: `swarm`.
- Real glass (`transmission`) once per scene and not at `quality: 'low'`.
- The text is readable before three.js (about 180 kB compressed) has arrived. Load the module at the end of the body; start stages below the fold when they come near, with `IntersectionObserver` and a dynamic `import()`.
- Walls and floors in 3D turn grey quickly. A little `emissive` helps; the `window` light colours them warm.
- Objects look like plastic until you push them out of round and give them a drawn skin (see `designs/orchard/apples.js`).
- Text the scene shows must also be in the HTML without script; render a still for the poster.
- Post-processing only when the theme's light asks for it. Good light is cheaper than bloom.

## 11. Looks wrong?

| You see | Do |
|---|---|
| Grey, flat, plastic | Use a rig, lower the `fill`, more difference in `roughness`, add a bevel |
| Colours differ from the CSS | Textures need `SRGBColorSpace` (`artwork` does this). `matte` comes closest; gloss adds light |
| Dark printed colours look milky | The lid or label mirrors the softbox: `envMapIntensity: 0.4` on that material, or more `roughness` |
| Floats | `rig.floor(y)` exactly at the bottom of the object |
| Cut off | Raise `distance`, or move and scale per `aspect` |
| Jagged pattern in shadows | Raise `normalBias` a little, or let a thin sheet only cast |
| Label sits at the back | The middle of the artwork faces the camera at `rotation.y = 0`; check for leftover rotation |
| Looks like a demo | The object does not belong to the subject, or it moves without reason |
| Empty | Host without height, or opened from `file://`. `look.mjs` reports both |

## 12. React, Vue, Svelte

Keep the kit as it is. Create in the mount effect, `dispose()` on unmount, and do not create twice in strict mode:

```jsx
useEffect(() => { let s, off = false; createStage(ref.current, options).then((x) => (off ? x?.dispose() : (s = x))); return () => { off = true; s?.dispose(); }; }, []);
```
Project already on React Three Fiber? Then use its components and take over the light, the still, the pixel cap and the reduced-motion frame from here.
