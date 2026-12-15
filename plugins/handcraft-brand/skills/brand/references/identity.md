# Identity

The parts, in the order they are made. Each comes from the brief, and each is tested with the swap test: put a competitor's name in. If it still works, choose again.

## Directions

Before building, show **two or three directions**, each a different idea and not the same idea in other colours. A direction is:

- one sentence: the idea, and how it comes from the one thing in the brief
- a wordmark in its font (`wordmark.mjs --sheet` for comparing fonts, then one set properly)
- three or four colours with their names
- one line on how it would look on the first place people meet it

Look at the sheet yourself before showing it. Ask the user to choose one, or to take parts from two. Then build only that one.

## The logo

**Start with the wordmark.** Most businesses need their name set well more than a symbol. A symbol comes later, when the name is known, or when a small square needs filling (an app icon, an avatar, a stamp).

**Choosing the font.** From the brief, not from fashion:
- What does the craft look like? A woodworker's letters are not a lawyer's. Look at the signs, tools, packaging and print of the field and its history.
- Weight follows where it lives: a shop sign at 20 metres needs weight; a letterhead can be fine.
- A wordmark must work at 16px wide and on a van. Test both.
- Licence: Google Fonts (OFL and Apache) may be used in logos. For any other font, check the licence allows a logo.
- Avoid the generated defaults unless the brand truly owns them: Montserrat, Poppins, Inter, Playfair Display, Space Grotesk, Raleway, Lato and Bebas Neue in all caps.

**Setting it.**
```bash
node "${CLAUDE_SKILL_DIR}/scripts/wordmark.mjs" "<name>" --font "Family:wght@600|Other:wght@700|…" --sheet 8 --out brand/wordmarks.svg
node "${CLAUDE_SKILL_DIR}/scripts/wordmark.mjs" "<name>" --font "Family:wght@600" --tracking -15 --kern "Ta:-30" --out brand/logo/logo.svg
```
Large type needs tighter spacing than text: try −10 to −30 for lowercase, +20 to +80 for capitals. Then look at every pair at a large size: round letters (o, e, c) sit closer, straight ones (l, i, n) further apart, and gaps such as "Ty", "Av", "rn", "LT" get their own `--kern`.

**One touch that belongs.** A good wordmark often has one change that comes from the subject: a letter extended like a dough hook, a dot replaced by a drop, a stroke cut like a saw tooth, two letters joined like a weld. Each letter is a `<path id="l3-k">` in the SVG: change that one path by hand. One touch, not three. If no touch is true to the subject, leave the letters alone; good spacing is enough.

**The versions**, all in `brand/logo/`:
- `logo.svg`: primary, in `currentColor` so it takes the colour around it
- `logo-ink.svg` and `logo-paper.svg`: fixed colours for places that do not inherit colour (documents, email)
- `mark.svg`: a square version: the initial, a monogram or the symbol, legible at 16px
- `favicon.svg`: the mark on its ground, with a `<style>` for `prefers-color-scheme: dark` when useful
- a stacked or short version only when the name is long and the places need it

**Rules to write in the book**: clear space (usually the height of one capital or of the x-height around the logo), minimum width (where it still reads, often 80 to 120px on screen and 20 to 30mm in print), and the logo on photos (only on a calm part, or on its own ground).

## Colour

Take colour from the subject: the material, the place, the light, the packaging, the uniform, the history. Name each colour after where it comes from ("flour", "rye crust", "oven black"), so people remember why it is there.

- **Paper and ink first**: the ground and the text. Neither has to be white or black; a paper and an ink with a colour of their own carry most of the brand.
- **One accent** that does the work: buttons, a highlight, the logo on paper. A second accent only if there is a job for it.
- Test every pair: `palette.mjs` gives the contrast and writes `brand/tokens.css` and `brand/brand.json`. Ink on paper at 7:1 or more for long text; text on the accent at 4.5:1.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/palette.mjs" paper=#… ink=#… accent=#… [accent-2=#…] --display "Family:wght@600" --body "Family" --name "<name>" --out brand/tokens.css --json brand/brand.json
```

## Type

Two families at most: one for the display (often the wordmark's font or a relative of it), one for running text. Or one family in two weights. Pick body type for reading: open shapes, a large x-height, real italics, the language's accents. Write the pairing and the sizes in the book: the scale for headings, body size and line height, what is set in capitals (as little as possible).

## Pictures

Write how the brand's pictures look, so photographers and anyone choosing stock can follow it: what is in them (the people, the hands, the product, the place), the light (morning, overcast, flash), the distance (close, at work, wide), what never appears (stock smiles, handshakes, laptops on beaches). If the brand has drawings or a pattern, draw one example in SVG from the subject, not from a generic set of shapes.

## In use

Make what the brand needs first, from "where it lives" in the brief. Usual first set:
- **Favicon and app icons**: `export.mjs brand/logo/mark.svg --icons --bg <ink> --out brand/icons`
- **Social avatar**: the mark on its ground, 400 × 400, legible as a circle
- **Email signature**: plain HTML, the name in text (not only an image), the logo as a small PNG (`export.mjs logo.svg --png 300`)
- **Business card**: an SVG at 85 × 55 mm with bleed, front and back
- Others when asked: a shop sign, a van, a menu, packaging, a letterhead. Mock them up in SVG or HTML; never pretend a mock-up is a photo.

## The brand book: `brand/book.html`

Copy `kit/book.html` to `brand/book.html` and fill in every `{{…}}` with the real content; remove the sections the brand does not have. It links `tokens.css` and the logo files, so it looks like the brand it describes. Then open it in a browser and look at it at 1440 and 390 px; with handcraft-design installed, its `look.mjs` takes the pictures for you. The book must not contain a `{{` when you hand over.
