# Motion

Motion explains, directs or answers. Everything that moves can say which of the three it does.

## What each step of the dial contains

| Motion | Contains |
|---|---|
| 0 Still | Hover, focus, pressed, loading. 90 to 200ms |
| 1 Alive | + one way of entering for headings **or** pictures on the first screen, and one interaction with character |
| 2 Directed | + one scroll scene that explains something, + page or state transitions |
| 3 Cinematic | + the page in chapters with one object or camera that travels through all of them |

For a whole page directed as one story, use `scenes.md` and `--kit scene` instead of the scroll scenes below. On any other page:

At most **one** scroll scene holds the page still per three screens of ordinary scrolling. Two strong effects never run on the same screen.

## Moving like the theme

`feel` in a palette (or the theme's own tokens) is the weight of its material. It sets `--dur-enter`, `--dur-state` and `--ease` in `tokens.css`.

| feel | Behaves like | Enter |
|---|---|---|
| still | ink, it is simply there | 240ms, or none |
| calm / slow | cloth, smoke, heavy curtain | long, soft landing |
| cinematic | a camera on rails | slow start, slow end |
| brisk / snappy | paper, cards, switches | quick, hard stop |
| springy | rubber, dough, toys | over the mark and back |
| mechanical | relays, flaps, stamps | short steps, no softness |

Leaving is quicker than arriving: about 60% of the time. Small things move faster than large ones. Siblings follow each other by 40 to 90ms, at most eight in a row.

## Entrances (`motion.css`, `enter()` and `split()`)

```html
<h1 data-rise>Twelve rooms above a quiet street</h1>
<img class="enter wipe" style="--i:1" …>
<script type="module">
  import { enter, split } from './motion.js';
  document.fonts.ready.then(() => { split('[data-rise]'); enter(); });   // split first, then enter
</script>
```

`rise` type out of a mask · `wipe` pictures and colour blocks · `develop` photographs coming up in the tray · `settle` objects dropping into place · `unfold` panels and tickets on a hinge · `stamp` prices and labels · `draw` lines (`pathLength="1"` on each path). A palette names one. Use it on 3 to 6 elements of the page, not on every section; text further down is simply there.

The hero headline must be readable within 600ms of the page appearing. Never wait for a loader of your own.

## Scroll scenes

All run on the compositor with `animation-timeline`, and are ordinary sections where that is missing. Give each a reason:

| Class | What happens | Good for |
|---|---|---|
| `stack` | cards pin and pile up | steps, a series, arguments that build |
| `rail-pin` | the page holds, a row travels sideways | a range, a route, a timeline |
| `grow` | a window grows to the full screen | entering a place, showing detail |
| `curtain` | the section sinks, the next slides over it | changing chapter |
| `depth` | layers at different speeds (`--z` −1 to 1) | landscapes, collages |
| `spin` | turns along with the page | a seal, a wheel, a dial |
| `chapters` | held scene, steps take turns | explaining a thing in 3 to 5 steps |

```html
<section class="rail-pin"><div class="rail-pin__hold"><h2>…</h2><ul class="rail-pin__row">…</ul></div></section>

<section class="chapters" id="story">
  <div class="chapters__hold">
    <div class="stage" id="can"><img class="stage__still" src="can.jpg" alt="…"></div>
    <ol><li data-step-item>…</li><li data-step-item>…</li><li data-step-item>…</li></ol>
  </div>
</section>
<script type="module">import { track } from './motion.js'; track('#story', { steps: 3 });</script>
```

`track()` writes `--p` (0 to 1) and `data-step`, and puts `.on` on the current step. Style the rest state so that **all steps are visible and stacked** without script and with reduced motion; hide the others only under `.js` and `(prefers-reduced-motion: no-preference)`.

`curtain` needs the following section to have a background, `position: relative` and at least the same height. An ancestor with `overflow: hidden` breaks every sticky scene: use `overflow: clip`.

**Change of world**: `worlds()` sets `data-world` on `<html>` as sections pass the middle. Register the colours with `@property` so they blend:

```css
@property --paper { syntax: "<color>"; inherits: true; initial-value: #fff; }
:root { transition: --paper .7s, --ink .7s; }
[data-world="plum"] { --paper: #3b1030; --ink: #ffe6f2; }
```
Every world passes contrast on its own, and so does each moment between two of them: go from light to light or dark to dark, or switch hard.

## Interactions worth the effort

Pick two that fit the subject and do them well: the button that really goes down · the drawer that pulls out with the goods in it · `morph()` from a picture in the list to the same picture on its page · the price that flips over when the size changes · the row that shows its picture next to the pointer · the dial you turn · `tilt()` on a card that is a card · the colour choice that changes picture, page and button together.

Feedback within 100ms, done within 300ms. Never delay an action for its animation: the item is in the cart at once, the animation tells it afterwards.

Hover is an extra. The same information is there on touch, without a detour.

## Loops

Only when the thing itself goes on for ever: steam, water, a running programme. Longer than 5 seconds needs a visible pause button (`data-marquee-pause="#id"`, `data-stage-pause="#id"`). Loops stop off screen; `marquee()` and `stage.js` do this.

## Tools

1. CSS: transitions, `@keyframes`, `@starting-style`, scroll timelines, view transitions, `linear()` springs.
2. `motion.js`, 8 kB, for the glue.
3. GSAP when there is a real sequence of many parts on one timeline, SVG morphing or complicated pinning (`gsap@3.15`, free including ScrollTrigger and SplitText). Wrap it in `gsap.matchMedia()` with the reduced-motion version.
4. Smooth scrolling libraries: only at Motion 3 with one continuous 3D world, and never on touch or with reduced motion.

Animate `transform`, `opacity`, `clip-path` and `filter` on small areas. `will-change` only while something moves.

## Reduced motion

Design it: same page, finished state. No travelling, scaling, parallax or loops; colour changes and short fades may stay. Everything that was told in movement is also there as text or a still. `look.mjs` opens this version too; look at `calm.jpg`.
