# Scenes

How to make scroll tell something on a directed page, and still let everybody through. Uses `scene.css` and `scene.js`; for one scroll effect on an ordinary page, `motion.md` is enough. Never both on the same section.

## A held scene

A tall section with a screen that sticks. The section's length is time; `on(p)` gets the progress from 0 to 1.

```html
<section class="hold" style="--length: 400vh"><div class="hold__view">…</div></section>
```
```js
import { hold, only, ramp, $, $$ } from './scene.js';
const scene = hold($('.hold'), (p) => {
  only(lines, Math.min(3, Math.floor(p * 4)));     // one text on, the others off and out of reach
  picture.style.scale = 1 + ramp(p, .1, .4) * .2;  // 0 before .1, 1 after .4, eased in between
});
scene.to(.5);                                      // a button or menu link that goes to a moment
```

Rules that keep it pleasant:

- **About 80 to 120vh per thing that happens.** Longer feels stuck, shorter feels thrown.
- **Wait, then move.** Give every moment a stretch where nothing changes, so it can be read, and hurry in between. In `glou` that is `stride()`: the camera waits in each room and rushes through the wall.
- **One thing moves at a time**, and it moves the way it would: a camera travels, a light fades up, a boat follows the water.
- Follow the hand with a little smoothing (`smooth`, .12 to .2). Never take over the wheel, never snap.
- Do the same in the other direction: scrolling back plays it back.
- Only `transform`, `opacity`, `clip-path` and a canvas change per frame. Read sizes on resize, not while scrolling.
- Stop drawing when the scene is out of view.
- At most two held scenes on a page, and something still between them.

## Kinds of scroll

| It does | Good for | In |
|---|---|---|
| **Time passes** in one fixed picture | light, seasons, before and after | morrow |
| **The camera travels** past sets side by side | flavours, collections, rooms | glou |
| **The camera flies** over one large picture or plan | places, products with parts, maps | cleat |
| **It opens**: a picture grows from a window to the whole screen | the step into a world | glou |
| **It swaps**: one name leaves through a mask, the next comes in | collections, chapters | morrow |
| **It passes by**, plainly | text, facts, prices, questions | all three |

The last one is most of the page. Text that has to be read never moves while you read it.

## The turn: give them the controls

The strongest moment is when the visitor can do what they were just watching.

- It starts where the scene ended, on the same picture.
- It obeys real rules, and says so: a boat of 13.2 m does not go in a berth of 9.6 m, a box has twelve places.
- It answers within a tenth of a second, in words too (`aria-live="polite"`).
- Mouse, touch and keyboard reach the same result. Dragging always has a second way: choose the thing, then choose the place.
- It can be undone, and there is a button that shows how for people who will not try.
- It ends in the thing you want them to do.

## The first second

- The headline and the first picture are plain HTML and CSS. They are never hidden until a script says so.
- Put `document.documentElement.classList.add('js')` in the head, before the stylesheet applies its scene layout. Otherwise the page jumps when the module arrives. Take the class away again if the module fails (`onerror`).
- `fetchpriority="high"` on the first picture, `loading="lazy"` on everything below, width and height on all of them.
- An entrance, if any, is one movement under 800ms and does not hide the headline.

## Reduced motion, and no script

- `prefers-reduced-motion`: `scene.css` lets every held scene go to its natural height, so each moment stands under the last as a normal section. Give each one its own still picture where the scene had only one.
- No script: the same layout, plus whatever needs a script is not shown. A row of dead buttons is worse than none.
- Look at both. `look.mjs` saves them as `calm.jpg` and `no-script.jpg`.

## The phone

Most visitors come here first. Frame the idea again for a tall screen:

- **A picture made for a tall screen.** Render or photograph it upright; a wide one cut to its middle loses the subject. *Morrow has a second camera position; Cleat stands the harbour on its side, so the piers cross the screen.*
- **The object keeps its whole self.** If text covers its foot or its name, lift the picture and give the text its own ground below. *Glou.*
- Headlines at 13 to 20vw, so they are as brave as on a desk. Check the longest word at 320px.
- Fewer words on the picture, or none. Text goes above or below it.
- Touch: tap instead of drag when dragging would stop the page from scrolling. Targets of 44px, with air between them.
- `svh`, not `vh`, for anything that must fit under the browser's bar.
- The menu is a full screen with large links, and has all of them.
- Test one weak phone. A canvas is drawn at a pixel ratio of 1.5 at most.

## Text on a picture

Compose the picture so there is room: a plain wall, sky, water. Then:

1. Move the text to the quiet part.
2. Change the light in the picture itself: a darker corner, a shadow, the edge of a lens, as in Morrow.
3. Give the text its own solid ground: a strip in the colour of the set, a label. As in Cleat.

Not: a dark gradient or veil over all of it, a blur behind the text, a shadow round the letters. And measure while the picture changes: text that reads at noon may vanish at dusk.
