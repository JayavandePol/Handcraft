# Style

## Reading references

```bash
node "${CLAUDE_SKILL_DIR}/scripts/look.mjs" photo.jpg folder.pdf https://… --out print/.work/look.json
```
It gives the colours with the room they take, how much is empty, the letters and their sizes (from a PDF or website) and a small map of where something happens. Then open every reference yourself, and write down in one line each:

1. **What do you see first, second, third?** And how much larger is the first than the second?
2. **Where is it empty?** The empty part is usually the design.
3. **The one move**: a shape that runs off the paper, one colour over a photograph, a word as large as the sheet. There is one, and the rest makes room for it.
4. **Letters**: narrow or wide, how heavy, how few sizes.
5. **Colour by room**, not by list. 90% white with one red word is another design than half red.
6. **What of this fits this business, and what does not?**

Several references: find what they share, that is what the user likes. When they contradict each other, ask which one wins.

## How close

| The user says | You keep | You change |
|---|---|---|
| Only the feeling | Mood, contrast, how loud or quiet | Layout, letters, colours |
| Same kind of layout and type | The grid, the proportions, the sort of letter, where it is empty | Colours, the move, every picture and drawing |
| As close as is allowed | All of that, and the colours when they are not the mark of somebody else | Logo, name, pictures, drawings, texts, slogans: always your own |

When the reference comes from a competitor in the same town, or is known by its design, say that it will look like theirs, and propose one thing that makes it different. An own old folder of the user may be followed completely. A font you see but do not have: take a free one that behaves alike, and say so.

## The user's own style

`style` makes it, a job uses it. It is a folder that has the same form as a ready-made one, `print/style/`:

- `style.css`: the fonts, the colours as `--names`, what a heading and a text look like, what the move is.
- `card.html`, `folder.html`, `poster.html`, `offer.html`: examples, only the ones that were made. A job that turned out well becomes the example.
- `fonts/`, `img/`: with the licence next to a font.
- `style.md`: half a page. The idea in one sentence, the move, colours with their ink values and what they are for, sizes, what it never does, and where it came from.

How: ask for references or for three things they like and one they hate, make **three directions as a card front and a poster**, let them choose, and finish the chosen one. A `brand/` folder in the project: ask once whether it counts.

Then ask once: "Only for this project, or for everything you make on this computer?" The second: put a copy in `~/.handcraft/print/style/`. Look for a style first in `print/style/`, then there. Use it with `--style print/style`. In the cloud the home folder is gone afterwards: say so, and keep it in the project.

A saved style is fixed: colours, letters and the move stay. The layout may follow the job. Change the style itself only when the user asks for it.

## The six ready-made styles

Show the pictures (`styles/<name>/preview.webp`) when the user has to choose. Each has a card, a trifold, a poster (which is also a flyer, in every A size) and a quote.

| Style | What it does | Good for | Not for |
|---|---|---|---|
| `plate` | Two inks, one heavy shape that runs off the paper, letters as heavy as the shape | Repair, trade, food, sport, anything with one clear object | Careful or expensive |
| `tide` | One photograph does the work, quiet serif letters in the space it leaves | Hospitality, travel, care, photographers. **Needs one really good picture with room in it** | When the pictures are poor |
| `stair` | A working drawing: one ink, thin and thick lines, measures | Makers, builders, architects, engineers | When there is nothing to draw |
| `stride` | Letters as tall as the paper allows, a face that looks back, one hot colour | Events, sport, music, campaigns | Long texts |
| `bulb` | Cut-paper shapes in flat inks, fat round letters | Shops, markets, children, food, neighbourhood | Law, money, sorrow |
| `sign` | A road sign: one board of colour, one drawing with numbers that come back in the text | Technique, energy, health, government, anything that needs explaining | Feeling |

A style is a way of working, not a picture to fill in. **Always make the drawing or picture new for this business**, and choose the colours again: a second bicycle on a second yellow card helps nobody. Two customers in the same trade do not get the same style.

Nothing fits? Start with `new` without `--style`, and make one with `craft.md`.
