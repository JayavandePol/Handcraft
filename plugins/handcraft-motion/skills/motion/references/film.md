# The film page

A film is an ordinary web page: HTML and CSS for how it looks, one call to `film()` for when. Every picture is worked out from the time alone, so any moment can be shown in any order. That is why three things are forbidden: `Math.random()` (use `f.random(seed)`), the clock (`Date`, `setTimeout`, `requestAnimationFrame`), and anything that remembers the frame before.

```html
<!doctype html><html lang="en"><meta charset="utf-8"><title>Name of the film</title>
<style>
  .film { background: #ffe169; color: #141414; font: 700 calc(var(--u) * 12)/1 "Familjen Grotesk", sans-serif }
  h1 { position: absolute; left: 7%; top: 30%; margin: 0; font-size: 1em }
</style>
<div class="film"><h1>You are at work.</h1></div>
<script src="film.js"></script>
<script>
film({ length: 10, bpm: 120, for: ['reel'], cover: 9 }, (f) => {
  f.scene('h1', 0, 4);
  f.to(f.words('h1'), -0.4, 0.6, { y: ['108%', '0%'] }, 'out', 0.06);
  f.cue(0.1, 'whoosh');
});
</script>
```

Open it in a browser to watch it: space plays and stops, the arrows go one picture on or back, S shows where the apps put their buttons.

**Sizes.** Write everything in `var(--u)`: 1% of the short side. Then one film fits every size. The page gets the class `tall`, `post`, `square` or `wide`, for what has to stand elsewhere. Use `position: absolute` with `%`.

## Options

`length` seconds · `fps` 30 (24 looks like cinema, 60 for a screen with scrolling) · `bpm` · `for` the sizes it is made for · `cover` the second that becomes the still picture · `loop: true` · `alpha: true` for a transparent ground (give `.film` no background) · `w`, `h` for a size of your own · `bed: { mood: 'warm' | 'light' | 'dark', gain: 0.25 }` for music made by code.

## What `f` can do

| | |
| --- | --- |
| `f.scene(el, from, to)` | It stands in the picture between these moments. One element can have more than one |
| `f.to(el, at, seconds, { … }, ease, stagger)` | Moves something. `{ x: [0, 200] }` from and to, or `{ x: 200 }` from where it was. `x y z scale scaleX scaleY rotate rotateX rotateY skewX skewY opacity blur clip`, a `--variable`, or any CSS property. Numbers are pixels; `'50%'` works too. The stagger is a number, or `(i, el) => seconds` |
| `f.set(el, { … })` | Puts it there from the start |
| `f.words(el)`, `f.letters(el)` | Cuts text in pieces, each in a box that hides what sticks out. Move them with `y: ['108%', '0%']` |
| `f.draw('path', at, seconds)` | Draws an SVG line as with a pen |
| `f.count(el, at, seconds, 0, 340)` | Counts. A seventh argument writes the number: `(v) => '€ ' + Math.round(v)` |
| `f.type(el, at, perLetter)` | Types the text that is in the element |
| `f.tick((t) => { … })` | Everything else: a canvas, a camera, a clock. Same time in, same picture out |
| `f.cue(at, 'hit')` | A sound. See `sound.md` |
| `f.beat(n)`, `f.bar(n)` | The time of a beat, or of a bar of four. Follows the user's music when there is some |
| `f.random(seed)`, `f.clamp`, `f.lerp`, `f.ease.inOut(x)` | For your own movements |
| `f.w f.h f.u f.tall f.wide f.length` | To put things elsewhere in another size |

**Eases:** `out` to arrive, `in` to leave, `inOut` for a whole scene, `soft` calm, `snap` very quick, `back` a little too far, `spring`, `bounce`, `linear`, `hold`, or four numbers as in CSS: `[0.2, 0.8, 0.2, 1]`.

CSS animations work too; the kit puts them at the right moment.

A `transform` in your own CSS is replaced as soon as `f.to` moves that element. Use `translate`, `scale` or `rotate` in the CSS, or put a box around it.

## Clips

```html
<video src="clips/kitchen.mov" data-from="3.2" data-speed="0.5"></video>
<video src="clips/oven.mov" data-from="11"></video>
<style>video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 60% 50% }</style>
<script>
  const cuts = [0, f.beat(4), f.beat(8)];                             // in film(): on the beat
  document.querySelectorAll('video').forEach((v, i) => { v.dataset.at = cuts[i]; v.dataset.to = cuts[i + 1] ?? f.length; });
</script>
```
`data-at` and `data-to`: when it stands in the film. `data-from`: where in the clip it begins. The sound of a clip is not used. Slower than half speed only when it was filmed at 60 pictures a second or more. A phone clip in HDR gets dull colours: say so, and ask for the clip in SDR or turn it into one with ffmpeg first.

## Fonts and pictures

Fonts from Google Fonts with `display=block`, or files beside the page. Pictures as `<img>`: the film waits for those, not for CSS backgrounds. Everything beside `film.html`, so it can be made again.

## Marks for the check

`data-quiet` on text that is a picture and not a message: the small print of an app screen, large letters that run behind something. `data-bleed` on text that is meant to run off the picture. Do not use them to silence something people should read.

## The tool

```bash
node film.mjs film.html --look                    # check and twelve pictures, no video
  --for reel,post,square,wide,site,gif,alpha      # sizes; without it the film's own
  --sound silent | made | song.mp3
  --draft                                         # half size, half the pictures, quick
  --from 3 --to 5                                 # only a part
  --blur                                          # soft movement, as with a camera. Takes four times as long
  --out name                                      # where the files go
  --workers 2                                     # fewer browsers at once, for a small computer
```

| It says | Do |
| --- | --- |
| Nobody can read … words in that time | Fewer words, or a longer scene. Not smaller |
| stands in the lowest fifth | Move it up. The app covers it |
| is hard to read | Give the words a flat ground, or another colour |
| It flashes … times | Change less often, or between colours that are equally light |
| The loop jumps | Count the movements: each a whole number of times in `length` |
| Nothing moves for … seconds | Fine at the end. In the middle: shorter, or a slow push |
| The first picture is empty | Let something stand there from 0, or start a movement before 0 (`at: -0.3`) |
