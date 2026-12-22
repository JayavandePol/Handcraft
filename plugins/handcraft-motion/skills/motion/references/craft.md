# Craft

## An idea that can only move

Ask: what does this subject *do*? A clock turns, a tide comes in, dough rises, a zip opens, a page is turned, a train passes. Take one of those and let it change the scenes for the whole film. One device, used three or four times and once broken at the end, is a film. Six different transitions are a demo of a program.

Write three ideas down and throw away the first: it is the one everybody has.

## Timing

- **Something starts within 0.3 seconds.** The first picture is already worth looking at.
- **Reading:** 0.4 s and 0.3 s for each word, counted from when the words stand still. The tool measures it.
- **One thing at a time.** First the picture moves, then the words come, then nothing. The eye cannot read what moves next to something else that moves.
- **Fast in, long out.** Things arrive in 0.4 to 0.7 s with `out`. Whole scenes change in 0.6 to 1 s with `inOut`. `linear` is only for what never stops: a belt, a tide, a slow push of the camera.
- **Leave quicker than you come.** 0.2 to 0.3 s, with `in`.
- **Follow each other closely.** 0.03 to 0.07 s between words or strips. More is slow, less is a block.
- **Rest.** After something big, half a second of nothing. That is where it lands.
- **Work on a beat, also without music.** With `bpm` and `f.beat(n)` the changes get a rhythm. Break it once.
- **The last picture stands** at least two seconds, and it is the poster.

## Movement

- A thing has weight. Heavy things start slow and do not bounce. A small light thing may.
- `back` and `spring` for one or two things in a film, never for text that people have to read.
- Prepare a movement: a little back before it goes forward. Let a loose part come later than the body.
- Move along an arc, not a straight line, when a hand or a body does it.
- A camera goes one way at a time: in, or to the side. Slow is nearly always better.
- Photos live from a push of 3 to 6 percent over the whole scene. More looks like a slideshow program.
- Two things that change place touch the same edge or the same line. That is what makes a cut feel right.

## Type and colour

- One family, two at the most. Large: the main words are at least 8% of the short side, small words at least 3.5%.
- Words over a photo or a clip get a ground of their own, in a flat colour. No dark veil over the picture, no shadow behind letters.
- Text keeps its place in the whole film. The eye should not have to look for it each time.
- Three colours are enough, and one of them is for the moment that matters.
- In high films keep words between 14% and 65% of the height. Below that the app puts its caption and buttons.

## What gives a generated video away

- Everything fades in and slides up, at the same speed, one after the other.
- Glow, particles, floating shapes, a grid that moves, purple and blue light, gradient letters.
- A label above every title, a line that grows under it, one word in italics or another colour.
- Letters that fall in one by one in every scene. Text that zooms towards you.
- A phone that turns slowly on a gradient. Cards that float with nothing on them.
- A logo in the first two seconds, a "swoosh" at every change, a fade to black at the end.
- Words that are gone before you read them, and an empty second after.
- Everything in the middle.
- "Introducing…", three adjectives in a row, a question nobody asks.

Two of these in a film? Go back to the idea, not to the settings.

## A logo that moves

Look at the logo and ask what it is made of: dots, a fold, a hole, a letter that leans. That is the movement. It is built from its own parts, ends as exactly the logo they have (same proportions, same colours; put the original over the last frame) and then stands still. 2 to 4 seconds. One sound at the most that belongs to it. Never add a shine, a glitch or smoke.

## A loop for a website

- Everything returns: a movement fits a whole number of times in the length. The tool measures the seam.
- Slow and low in contrast, with a quiet place where the text of the site goes.
- No text in the video: a browser cannot translate it, search it or make it larger.
- Give the site the still picture for people who asked for less movement, and a way to stop anything that moves longer than five seconds:

```html
<video autoplay muted loop playsinline poster="dune-site.jpg" aria-hidden="true">
  <source src="dune-site.webm" type="video/webm"><source src="dune-site.mp4" type="video/mp4">
</video>
<button type="button" aria-pressed="false">Pause the film</button>
<script>
  const v = document.querySelector('video'), b = v.nextElementSibling, set = (stop) => { stop ? v.pause() : v.play(); b.setAttribute('aria-pressed', stop); b.textContent = stop ? 'Play the film' : 'Pause the film'; };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { v.removeAttribute('autoplay'); set(true); }
  b.onclick = () => set(!v.paused);
</script>
```
