# Files and checks

## A job

`print/<job>/index.html`, with `style.css`, `fonts/` and `img/` next to it. Every side is a `<section class="sheet" data-name="front">`. Inside it:

- `.in` is the paper after cutting. Things you place in it start at the cut edge; keep text `var(--safe)` away. It is a container, so on a poster you can give sizes in `cqw` (1cqw is 1% of the width) and the same poster works from A6 to A0.
- `.panels` is the same for something that folds: one child per panel, as wide as that panel really is.
- What runs off the paper goes beyond the edge: `class="bleed"` covers the sheet with the bleed, or use `calc(-1 * var(--b))`.

`print.mjs` writes the `<style id="format">` itself. Do not change it: change the settings.

```json
{ "format": "trifold", "for": ["printer", "mail"], "paper": "uncoated", "bleed": 3, "marks": false,
  "colour": "cmyk", "ink": 280, "inks": { "#c8102e": "0 100 80 5" } }
```

| Setting | |
|---|---|
| `format` | One of `print.mjs formats`. Own size: `"w": 120, "h": 120`, with `"folds": [[60],[60]]` per side when it folds |
| `for` | `printer`, `home`, `mail`: what `make` makes without `--for` |
| `paper` | `coated` (smooth, shiny or matt; FOGRA39) or `uncoated` (feels like writing paper; FOGRA47). Ask, it changes the colours |
| `bleed`, `marks` | What this printer wants. 3 mm without marks is usual |
| `colour` | `cmyk`, or `rgb` when the printer asks for it |
| `ink` | The most ink on one spot in percent, when the printer gives a number |
| `inks` | Exact values for a colour: from a brand book, or chosen by you. Any colour not in the list is converted |
| `free` | `true` when another number of sides is meant to be |

Marks on an element: `data-cut` for text that is cut off or crosses a fold on purpose, `data-over` for text that lies over other text on purpose, `data-edge` for a colour that has to stop at the edge.

## Letters

One font file per weight (`woff2`, `ttf` or `otf`), in `fonts/`, with `@font-face`. **Not a variable font**: the browser then draws the letters as shapes, and some printers refuse that. Free ones with static files: the packages `@fontsource/<name>` on npm, with the licence in it. A font the user bought: ask whether the licence covers print and PDF. No emoji: they are pictures.

## Pictures

At the size they are printed: 300 dots per inch is good for what you hold, 200 for a poster on the wall, 100 for a banner. `pixels = millimetres × dpi ÷ 25.4`: a full A5 with bleed needs about 1820 × 2550. Making a small picture larger adds no detail; use it smaller, or choose a layout in which it is small. Logos as SVG. Free pictures: note the maker, the address and the licence in `job.md`; a person on it who can be recognised should not seem to recommend something.

## QR codes

`<svg data-qr="https://…"></svg>`, and give it a size. `print.mjs` draws it, with the white edge that belongs to it. Dark on light, not over a picture. It is printed in black ink alone, so that it stays sharp; another colour with `--qr: #…` in the style. Short addresses give larger blocks. For contact details: the text of a vCard, with `&#10;` between the lines. The address is on paper for years: use one the user owns, not a service that can stop, and **let them scan it from a print** before two thousand are made.

## What the checks say

FIX is wrong. LOOK can be meant to be so; decide, and say it in the chat when it matters.

| Check | What to do |
|---|---|
| Too near the edge or a fold | Move it. Cutting and folding can be a millimetre off |
| Stops at the cut line | Let the colour or picture run on into the bleed |
| Does not fit, lies over another text | Shorten, or give it room. Not smaller letters |
| Dots per inch | Larger original, smaller picture, or another one |
| Hard to read | More contrast. On paper there is no light behind it, and paper drinks ink |
| Only on a screen | Bright green, blue, orange and pink do not exist in four inks. Choose the ink value yourself and look at `show`, or ask about a spot colour (that costs extra) |
| Small in several inks | Only black for small black text |
| Letters as drawings | See Letters |
| Not turned into ink | An effect the script does not know. Make it simpler, or a picture |

`show` gives the colours as ink on that paper, calculated. A screen still shines and paper does not.

## The files

- `<job>-print.pdf`: every page with bleed, the cut size stored in it, all colours in CMYK, letters embedded.
- `<job>-home.pdf`: for an own printer. Cards and other small things several on a sheet with cutting lines, a booklet in the order for folding and stapling.
- `<job>.pdf`: cut to size, colours of the screen, links work.
- `<job>-edit.html`: one file with everything in it. Click a text and type, click a picture (an `<img>`) to replace it, **Save**. What no longer fits gets a red line. `print.mjs make <that file>` makes the PDFs again. When the user changes the text there and you change `index.html`, one of the two gets lost: ask for their version first.

The folder `.work` is only for looking. Leave it out of git.
