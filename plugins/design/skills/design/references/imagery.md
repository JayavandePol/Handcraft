# Pictures: image or built?

Decide this for every element before you write code.

| It is | Then |
|---|---|
| A photo, a person, food, a place, an animal, a texture | **Image.** Ask for it, or find one with a licence. Never fake it with CSS shapes, SVG blobs or 3D |
| Lettering, label, pattern, chart, map, plan, diagram, icon | **Built**, in HTML, SVG or canvas, with real content |
| A simple, hard object from the subject's world | **Built** in 3D, see `depth.md` |
| Something that moves over or behind something else | The movement is code, the thing itself often an image with a cut-out |

## When there are no pictures

In this order:
1. Look in the project: `public`, `assets`, the old site, the CMS.
2. Choose a direction that does not need them: type, a table, a drawing, a 3D object, a map. Better than a poor photo.
3. Ask for exactly what you need: "One photo of the counter in the morning, landscape, at least 2400px wide, quiet on the left because the text goes there."
4. Until then: a flat area in the surface colour, right size, with a line of text saying what comes here (`data-todo`). Visible, honest, and it does not shift later.
5. Stock photos only with the user's agreement, with a free licence you have checked, and with the source noted. Never present stock as the real shop, team or customers.

Pictures made by an image model: only when the user agrees, never as proof (people, results, places that exist), and checked for hands, letters and reflections.

## Using them well

- One kind of picture on a page: the same light, distance, colour temperature. Different sources? Pull them together with one treatment that fits the theme (duotone, halftone, one paper), and leave faces and products in their true colours.
- Crop boldly. The part says more than the whole, and an unexpected ratio (1:2, 5:2) does more than a filter.
- One picture carries the page. The others are clearly smaller.
- Text goes on its own ground or on a really quiet part of the photo. Set `object-position` per width so that the subject stays in view.
- Cut-outs (`webp` or `avif` with transparency) are the cheapest way to depth: let them cross a border and give them a shadow.
- `<picture>` with AVIF and WebP, three or four widths in `srcset`, an honest `sizes`, always `width` and `height`.
- `alt` says what matters here: "Oak chair, seat woven from paper cord". Decoration gets `alt=""`.

## Icons and drawings

One set, one line weight, taken from the project or drawn for it. Words are often better than an icon. Draw on a grid of 24, with strokes as thick as the stems of the text face. A drawing in SVG has to be good enough to stand at full size; if it is not, use type.

## Video

Muted, `playsinline`, with a poster, under 3 MB, with a pause button when it runs by itself. Nothing important exists only in the video. With reduced motion the poster stays.
