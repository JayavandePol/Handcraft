---
name: handcraft-brand
description: Makes a brand identity that belongs to one business and could not be mistaken for another - the brief, a name when needed, a wordmark as real SVG outlines, a mark and favicon, colours tested for contrast, type, a voice, picture rules and a one-page brand book, all in a brand/ folder that handcraft-design and handcraft-writing read. Use when the user asks for a logo, a brand, a huisstijl, a visual identity, a name for a business, brand colours or fonts, a favicon, a style guide or brand book, or a rebrand. Not for one page or one post: that is design or writing.
argument-hint: "[the business, and what is needed | name <business> | logo <name> | review <brand folder or site>]"
---

# Brand

Find the one true thing about this business and make every part of the brand from it, so well that nobody could put another name on it. The tools and guides are in `${CLAUDE_SKILL_DIR}`; paths such as `references/…`, `scripts/…` and `kit/…` start there.

## What is in here

- `references/discovery.md`: the questions, the brand sentence, and the formats of `brand.md` and `voice.md`.
- `references/naming.md`: making and testing names, and what you cannot check for the user.
- `references/identity.md`: directions, the wordmark, the mark, colour, type, pictures, applications and the book.
- `references/tells.md`: what makes a brand look generated.
- `scripts/wordmark.mjs` sets a name in any Google Font or .ttf and writes it as SVG outlines, one path per letter, with the font's kerning. `--sheet` compares fonts.
- `scripts/palette.mjs` tests colours for contrast and generated looks, and writes `tokens.css` and `brand.json`.
- `scripts/export.mjs` makes favicon.ico, app icons and PNGs from the SVGs with the installed browser.
- `kit/book.html`: the brand book, which takes the brand's own tokens and logo.

## Which job

| The user wants | Do |
|---|---|
| A whole brand | The six steps below |
| Only a name | Step 1 briefly, then `references/naming.md` |
| Only a logo | Step 1 briefly, then the logo part of step 3 and 4, and the icons |
| Colours or fonts for an existing brand | `palette.mjs` with their colours; fix what fails, keep what works |
| `review`, "what do you think of our brand" | Read the brand or site against `tells.md` and the swap test. Change nothing |
| A rebrand | Find out what people know and like now (the name, a colour, the sign) and keep it, then the steps |

## The six steps

### 1. Discover
Ask the questions in `references/discovery.md` in one message, after reading what the project, site or conversation already says. Is there a `market.md` from handcraft-compare? Then the brand must not look or sound like what it lists. Find **the one true, specific thing**, write the **brand sentence**, and get a yes on it before anything is drawn. Write `brand/brand.md`.

### 2. Name, if needed
Only when there is none or the user asks: `references/naming.md`. Show 8 to 12 in groups, recommend three, and say plainly that you cannot check whether a name is free, and where they can.

### 3. Directions
Two or three directions, each a different idea that comes from the one thing. For each: one sentence, the wordmark in its font, three or four colours with names, and how it looks where people meet it first.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/wordmark.mjs" "<name>" --font "A:wght@600|B:wght@700|C|D" --sheet 8 --out brand/wordmarks.svg
```

**Open the sheet and look at it** before showing it. Ask the user to choose. Build only the chosen one.

### 4. Build
In `brand/`, following `references/identity.md`:

1. **Wordmark**: set it with tracking and kerning, look at every pair large, add one touch that belongs or none. `logo.svg` (currentColor), `logo-ink.svg`, `logo-paper.svg`.
2. **Mark**: a square version legible at 16px, `mark.svg` and `favicon.svg`.
3. **Colour and type**: `palette.mjs … --out brand/tokens.css --json brand/brand.json`. Every FIX goes; every LOOK gets an answer.
4. **Voice**: `brand/voice.md` from the personality, in the card format of `discovery.md`.
5. **Pictures**: what is in them, the light, the distance, what never appears.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/palette.mjs" paper=#… ink=#… accent=#… --display "…" --body "…" --name "<name>" --out brand/tokens.css --json brand/brand.json
node "${CLAUDE_SKILL_DIR}/scripts/export.mjs" brand/logo/mark.svg --icons --bg "<ink or accent>" --out brand/icons
node "${CLAUDE_SKILL_DIR}/scripts/export.mjs" brand/logo/logo-ink.svg --png 600,1200 --out brand/logo
```

### 5. Apply and book
Make what the brand needs first (icons, avatar, email signature, business card; others when asked), then the book: copy `kit/book.html` to `brand/book.html`, fill every `{{…}}`, keep only the sections the brand has. **Open it at 1440 and 390 px and look**: is the logo crisp, does every swatch read, does the book look like this brand and no other? With handcraft-design installed, `look.mjs` takes the pictures.

### 6. Hand over
In a few sentences: the one thing and how the brand comes from it, the files in `brand/` and what each is for, how to open the book, and **what is not checked**: name availability, trademark, domain, font licences outside Google Fonts. Tell them handcraft-design and handcraft-writing will pick up `tokens.css` and `voice.md` by themselves.

## Always

1. **From the subject.** Every choice of letter, colour, symbol and word has a reason in the brief. If it fits a competitor, choose again.
2. **Copy nobody.** A reference gives a principle, never its logo, letters, colours or name. No look-alikes of existing marks.
3. **Invent nothing.** No made-up history, awards, founding years, customers or claims in the book or the copy. Gaps are marked and named.
4. **None of the generated look**: no swooshes, blobs, rockets or lightbulbs, no letter in a gradient circle, no indigo and cyan, no Montserrat in capitals, no "modern, clean, trustworthy". `references/tells.md`.
5. **Real files.** Logos are outlines, not fonts; colours have tested contrast; icons are the sizes browsers ask for. Everything works when the user opens it tomorrow without you.
6. **Small and sure** beats big and vague: a name set beautifully in one colour is a brand; ten half-made applications are not.

## Order of authority

What the user says → what people already know of the business → the brief → House style → this skill.

## House style

Empty for now. What the user wants in every brand goes here, one line each. Add something only when they ask for it.
