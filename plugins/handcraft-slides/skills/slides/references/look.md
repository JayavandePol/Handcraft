# The look

## Choosing a style

| Style | Good at | Feels like | Not for |
|---|---|---|---|
| `placard` | pitch, stage | a poster in the street: loud, one claim | much text, bad news, care |
| `ledger` | pitch, report | an account book: calm, tall numbers | a party, children |
| `spotlight` | stage, pitch | one lamp in a dark room | a light room, printing |
| `cutout` | stage, workshop, pitch | cut paper: warm, a little clumsy | figures of a bank |
| `dossier` | report, pitch | a good newspaper's research page | a large hall |
| `almanac` | report, stage | a year book: everything on the middle line | long lists |
| `index` | workshop, report | ruled cards on a desk: clear, patient | a stage |
| `wayfinding` | workshop, pitch | signs in a station: where are we, where to | feelings |

Choose by three things, in this order: how it is shown (dark hall, light room, laptop, paper), how much is on a slide, and what the subject feels like. Then check the obvious choice: a bakery does not need the brown one. Did you make a deck for this user before? Take another style, unless they want a series.

## What gives a generated deck away

The script finds some of these. The rest is for your eyes.

- A label where a sentence should be: Introduction, Our Solution, Key Takeaways.
- Three icons in circles with three words under them. Icons before every point.
- A small line in capitals above each title.
- Every slide the same: title at the top, points on the left, picture on the right.
- A purple to blue gradient, glowing edges, glass, floating 3D shapes.
- One word of the title in another colour or in italics.
- Photos of nobody: a team that laughs at a laptop, hands on hands, a mountain top.
- Round numbers without a source: "10x faster", "95% satisfied".
- Pairs of three with a full stop: "Fast. Simple. Reliable."
- A last slide with "Thank you".

## Rhythm

Lay out the order like music. After three slides with content comes one with almost nothing: a `statement`, a `photo`, a `number`. The strongest image is not on the cover but where the story turns. Never the same kind three times in a row. One slide in the deck may break the rule of the rest; choose which one.

## Looking at the result

Open `.slides/sheet.jpg` and then the single slides:

1. **From the back row.** Make the sheet small. What can you still read? That is what the room sees.
2. **Two seconds.** Do you know what the slide says? If you have to look for it, there is too much on it.
3. **The titles in a row.** Is it the outline that the user approved?
4. **The turning point.** Is the most important slide also the strongest one to look at?
5. **Photos.** Is a head cut off, does text cover what it is about? Move `focus`.
6. **Empty on purpose.** White space beside a strong thing is good. A small list in the corner of a large slide is not: another kind, or a photo.

Smaller type is never the answer to "it does not fit". Fewer words, two slides, or the notes.

`--office` opens the finished file in LibreOffice, when that is installed, and makes a PDF in `.slides/`. Compare a few pages. It is not PowerPoint, but what breaks there breaks elsewhere too.

## A ninth style

For a brand that deserves its own, or when none fits. Copy the nearest file from `styles/` next to `deck.json` and give its name in `"style": "./mine.mjs"`; point its `import` to `styles/kit.mjs` in this skill. Decide first, in words: one thing from the world of the subject (a ticket, a sheet of music, a measuring tape), where the title stands, what a full slide does, one move that comes back. Then draw the eight kinds of its own: cover, section, statement, photo, number, quote, pause, closing. The rest follows from `frame()`.

- 1280 × 720 pixels. Margins of 48 or more. Text sizes: stage 34, pitch and workshop 28, report 19.
- Colours by name (`ink`, `paper`, `ink2`, `paper2`, `accent`, `accent2`, `accent3`, `rule`, `mute`, `on`), so the theme keeps working. `on` is text on `accent`.
- `deco: true` puts a shape on the layout, behind everything. What has to cover a photo stands after that photo.
- Text over a photo gets a ground of its own.
- Two families from Google Fonts with a Regular and a Bold, or one weight for a display face, and a `safe` pair.
