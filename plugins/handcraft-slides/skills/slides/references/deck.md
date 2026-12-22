# deck.json

```json
{
  "title": "Lane Eight for the City Sports Fund",
  "name": "Lane Eight",
  "author": "Lane Eight",
  "lang": "en",
  "style": "placard",
  "use": "pitch",
  "slides": [
    { "kind": "cover", "title": "Nobody runs lane eight", "sub": "A running club for people who came last", "by": "June 2026",
      "photo": { "src": "photo/track.webp", "alt": "Running track from above", "focus": [50, 60] } },
    { "kind": "statement", "title": "Half of all beginners quit in week three", "notes": "Tell them about Anna. [pause]" }
  ]
}
```

- `use`: pitch, stage, report or workshop. It sets the size of the text, how many words fit and what is checked. Without it: what the style is best at.
- `name`: short name for the edge of the page, where the style has one.
- `lang`: `en`, `nl`, `de` or a full code such as `fr-FR`. PowerPoint checks spelling with it.
- `colors`, `fonts`: change single values of the style, for example `"colors": { "accent": "#0a58a8" }`. Better: `--brand`.
- Paths are read from the folder of `deck.json`.

## On every slide

`title` (always), `notes` (what the speaker says), `source` (whose number, from when), `**bold**` in a text for the few words that matter.

A photo is a path or `{ "src", "alt", "focus": [x, y] }`. `alt` says in one sentence what is on it. `focus` is the point in percent that has to stay in view when the photo is cut. Any of jpg, png, webp, avif and svg; 1600 pixels wide or more for a full slide.

## The kinds

**Drawn by each style in its own way**

| Kind | Fields |
|---|---|
| `cover` | `title`, `sub`, `by`, `photo`; dossier also `date` |
| `section` | `n`, `title`; dossier also `sub` as a summary |
| `statement` | `title`, `sub`, `bg: "paper"` for the quiet version. For the sentence they have to remember |
| `photo` | `title`, `photo`, `at: "t"` or `"b"` (text at the top or bottom, in placard and spotlight), `caption` (dossier) |
| `number` | `value` ("84%", "€96k"), `title` that goes on where the number stops, `source`; dossier also `sub` |
| `quote` | `title` (the words themselves), `who`, `photo`. Only real quotes |
| `pause` | `title`, `until` |
| `closing` | `title` (what you ask), `sub` (one to three lines, numbered decisions in dossier), `contact` |

**The same shape in the clothes of the style**

| Kind | Fields |
|---|---|
| `split` | `title`, `photo`, `text` or `points`, `side: "left"`, `wide: true` |
| `points` | `title`, `points` (text, or `{ "head", "text" }`), `numbered: true`. At most five |
| `text` | `title`, `text` (paragraphs, or `{ "head", "text" }`) or `columns`. For a report |
| `numbers` | `title`, `items: [{ "value", "label" }]`, two to four, `pick` for the one that counts (from 0) |
| `compare` | `title`, `left` and `right`: `{ "head", "points" }`. The right one is yours |
| `steps` | `title`, `steps: [{ "head", "text" }]`, two to five, `now` for where you are (from 1) |
| `chart` | see below |
| `table` | `title`, `head`, `rows`, `highlight` (row, from 0), `widths`, `right: false` for text to the left |
| `people` | `title`, `people: [{ "name", "role", "photo" }]`, up to five |
| `price` | `title`, `items: [{ "name", "price", "what": [], "pick": true }]`, up to four |
| `exercise` | `title`, `time`, `unit`, `with`, `steps`, `out` |

## Charts

```json
{ "kind": "chart", "title": "Saturday earns as much as three weekdays",
  "chart": { "type": "col", "labels": ["Mon", "Tue", "Sat"], "values": [38, 41, 131], "highlight": 2, "format": "#,##0" },
  "say": ["Loaves per hour."], "source": "Till, 2025" }
```

- `type`: `col` (over time, few steps), `bar` (comparing things with names), `line` (over time, many steps), `share` (parts of one whole, as one bar; this replaces the pie).
- One series: `values`. More: `series: [{ "name", "values" }]`.
- `highlight`: the bar (one series) or the series that the title is about. The rest turns quiet. A chart without a highlight has nothing to say yet.
- `format`: as in Excel: `0%`, `€#,##0`, `0.0`, `#,##0" kg"`.
- Bars always start at zero. A line may start higher with `floor`; then write that on the slide.
- `say`: one or two short remarks beside the chart.

In PowerPoint: right-click the chart, *Edit data*. The numbers are in there.

## Brand and fonts

`--brand brand/tokens.css` reads `--paper`, `--paper-2`, `--ink`, `--ink-2`, `--accent`, `--accent-2`, `--rule`, `--font-display` and `--font-body`, as handcraft-brand writes them. Where a brand colour cannot be read on another one, that text gets a colour that can. Look whether it is still the brand. A logo goes on the cover and the closing only: make a copy of the style file next to `deck.json`, put a `pic` in those two kinds, and name that file in `"style"`.

The colours and fonts are theme colours and theme fonts. In PowerPoint, *Design → Variants → Colours* (or *Fonts*) changes the whole deck at once, and *New slide* offers the same layouts.

Fonts are fetched from Google Fonts into `fonts/` beside the file. PowerPoint only shows them when they are installed; without them it takes another font and the lines break elsewhere. So: the user installs them, or you use `--safe`. Going to an unknown computer at an event? `--safe`, and bring a PDF as well (*File → Export*).
