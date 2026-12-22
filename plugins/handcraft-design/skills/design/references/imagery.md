# Pictures: photo, person, built or drawn

Decide this for every element before you write code.

| It is | Then |
|---|---|
| A place, a person, food, an animal, work being done, a texture | **Photo.** Ask for it, or find one with a licence. Never fake it with CSS shapes, SVG blobs or 3D |
| Lettering, label, pattern, chart, map, plan, diagram, icon | **Built**, in HTML, SVG or canvas, with real content |
| A simple, hard object with a shape worth turning | **Built** in 3D, see `depth.md`. A photo is often still better |
| Something that moves over or behind something else | The movement is code, the thing itself often a photo with a cut-out |

## The photo leads

When there are good photos, the page is built around them, not the other way round. The themes `lido`, `foghorn`, `wheel` and `shade` are led by a photo; `petal`, `blackbox`, `heat` and `lens` by a person in one. Ways that work:

- **The whole first screen is the photo.** The name lies in its quiet part (sky, water, fog, shadow), the facts and the button on a small solid panel in a corner. No gradient veil: if no part is quiet enough, choose another photo or give the text its own ground.
- **Find the empty place.** Every photo has one, and it is somewhere else every time. Put the headline there, so each section sets its text differently.
- **Paper in the photo's colour.** Pick the page colour from the photo's background. The photo then has no edge and the page seems to continue it.
- **Crop to the shape it already has**: the round of a plate, wheel, drum or porthole. Let it run off the screen.
- **Type on a surface.** Set the name on the table, the wall or the plank: rotate it to that angle and use `mix-blend-mode: multiply`, so the grain shows through like a shadow. Only on light surfaces, and test the contrast.
- **The photo is the control.** Point at the photo to enlarge (`lens`), press a jar to choose its glaze (`wheel`), watch a face to start a test (`heat`). The same image, used.
- **Several photos in a row of time**: morning, noon, night (`foghorn`). Join them with a gradient in the colour of the previous one.

## A person as the picture

- **Cut out** a person on an even background: fit a smooth surface to the backdrop, keep what differs from it, soften the edge, save as `webp` with transparency. Then the person can stand in front of type, cross a border, or be a letter in the name (`petal`).
- **A photo on black** becomes a cut-out by turning brightness into opacity: the body made of light stands in front of giant letters (`blackbox`).
- **Never cover a face**, at any width. On phones, re-crop with `object-position` and move the text to its own ground below; check at 390 that eyes and mouth are free.
- One person per idea. Not a smiling stranger with a laptop: somebody doing the thing the page is about.
- Real people are never given invented names, quotes or opinions. Ask the user for their own people, with consent.

## When there are no photos

In this order:
1. Look in the project: `public`, `assets`, the old site, the CMS.
2. Choose a direction that does not need them: type, a table, a drawing, the working product, a 3D object. Better than a poor photo.
3. Ask for exactly what you need: "One photo of the counter in the morning, landscape, at least 2400px wide, quiet on the left because the text goes there."
4. Until then: a flat area in the surface colour, right size, with a line of text saying what comes here (`data-todo`). Visible, honest, and it does not shift later.
5. A product that exists only as a design or a file can be rendered: `studio.md`. Say that it is a render. Never a place, a person or food.
6. Free photos only with the user's agreement: CC0 or public domain, licence checked on the file's own page, source written down. No recognisable minors, no team shirts or logos. Never present a free photo as the real shop, team or customers.

Pictures made by an image model: only when the user agrees, never as proof (people, results, places that exist), and checked for hands, letters and reflections.

## Your own pictures from code

`kit/print.js` puts any picture through a press: a photo of the user's, a drawing, or a frame of your own 3D scene. `engrave` (banknote lines), `halftone` (dots), `dither` (two values), `duotone` (two inks) and `riso` (two inks slightly out of register). It pulls photos from different sources into one look. Make the still at build time and ship the picture, not the script.

A frame from your own 3D scene is also a picture: render it once, save it as `webp`, and use it where a live scene would cost too much.

## Using them well

- One kind of picture on a page: the same light, distance, colour temperature. Different sources? One treatment from `print.js` or one paper, and leave faces and products in their true colours.
- Crop boldly. The part says more than the whole, and an unexpected ratio (1:2, 5:2) does more than a filter.
- One picture carries the page. The others are clearly smaller.
- Set `object-position` per width so that the subject stays in view.
- Cut-outs are the cheapest way to depth: let them cross a border and give them a shadow.
- `<picture>` with AVIF and WebP, three or four widths in `srcset`, an honest `sizes`, always `width` and `height`. The first picture `fetchpriority="high"`, the rest `loading="lazy"`.
- `alt` says what matters here: "Oak chair, seat woven from paper cord". Decoration gets `alt=""`.

## Icons and drawings

One set, one line weight, taken from the project or drawn for it. Words are often better than an icon. Draw on a grid of 24, with strokes as thick as the stems of the text face. A drawing in SVG has to be good enough to stand at full size; if it is not, use type.

## Video

Muted, `playsinline`, with a poster, under 3 MB, with a pause button when it runs by itself. Nothing important exists only in the video. With reduced motion the poster stays.
