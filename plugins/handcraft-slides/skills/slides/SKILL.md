---
name: handcraft-slides
description: Makes presentations that look made by a studio, as a PowerPoint file (.pptx) that stays fully editable - pitch and sales decks, talks on a stage, reports that are read without a speaker, workshops and lessons. Asks who listens and what they must decide, writes the story as one sentence per slide, waits for a yes, then builds it in one of eight complete deck styles or in the user's own brand, with real charts and tables, speaker notes and a check on every slide. Use when the user asks for a presentation, slides, a slide deck, a pitch deck, a PowerPoint, a keynote, a talk, a lesson, a training or a report in slides, or wants an existing deck restyled, shortened or made clearer. Not for a website (that is design) and not for a video (that is motion).
argument-hint: "[subject, document or old deck] [pitch | stage | report | workshop]"
---

# Slides

A presentation is a story somebody tells to get something decided. Find that story first, agree on it, and only then make slides. The tools and guides are in `${CLAUDE_SKILL_DIR}`; paths such as `references/…` start there.

## What is in here

- `references/story.md`: the questions, and the order of a pitch, a talk, a report and a workshop.
- `references/deck.md`: the shape of `deck.json`, all 19 kinds of slide, photos, charts, brand and fonts.
- `references/look.md`: choosing a style, what gives a generated deck away, how to look at the result, making a ninth style.
- `styles/`: eight deck styles, each with a picture (`styles/<name>.webp`).
- `scripts/deck.mjs` makes the PowerPoint file, takes a picture of each slide and checks it.

## The six steps

### 1. Ask
Together, with your question tool when you have one, and wait for the answers:

1. **What is it for?** A pitch or sale, a talk on a stage, a report that is read, a workshop or lesson.
2. **Who listens, and what do they have to decide or do at the end?** Offer what you expect as the first answer.
3. **How long, or how many slides?**
4. **Who opens the file, and where?** The user on their own computer (they install two fonts), or somebody else's computer (then `--safe`: fonts that are on every computer).

Ask only when it matters and you do not know: which numbers are certain, which photos there are, the language. Is there a document, a site or an old deck? Read it first and ask less.

### 2. Outline
With `references/story.md`. Show it in the chat: one numbered line per slide, a whole sentence that says what the slide proves, with the kind of slide behind it, and what is still missing (a number, a photo, a name). Somebody who reads only these lines should know the story and what is asked.

**Then stop and wait for a yes.** Change it as often as the user wants. No slides before that.

### 3. Style
```bash
node "${CLAUDE_SKILL_DIR}/scripts/deck.mjs" styles "words about the subject" --for pitch
```
Look at the pictures of the first two or three, choose one with `references/look.md` and say in one sentence why. The user sees a choice only if they asked for one. A `brand/` folder in the project? Then the style gives the composition and the brand gives colours and fonts (`--brand brand/tokens.css`).

### 4. Build
Write `deck.json` with `references/deck.md`, then:
```bash
node "${CLAUDE_SKILL_DIR}/scripts/deck.mjs" deck.json --out <name>.pptx        # --brand brand/tokens.css, --safe, --office
```
What the speaker says goes into `notes`, not on the slide.

### 5. Look
Every FIX goes, every LOOK gets an answer. Then open `.slides/sheet.jpg` and the slides that matter in `.slides/01.jpg` and on. Read the titles in a row: is it still the story? With `references/look.md`: is there a slide that looks like the one before it, one that is empty for no reason, one that nobody will read from the back row?

### 6. Hand over
The `.pptx`, and in the chat: how many slides and minutes, which two fonts to install from `fonts/` (double-click, then open the file again) or that none are needed, what is an assumption, and what you could not check: the file was not opened in PowerPoint itself. Remove `.slides/`; keep `deck.json`, so a change is a small one.

## Always

1. **Outline first, slides after the yes.**
2. **One thought per slide, and the title says it** as a sentence. "Results" is not a title. "Saturday earns as much as three weekdays" is.
3. **Nothing invented.** No made-up numbers, customers, quotes or logos. Missing? Ask, or leave a line in the hand-over. Every figure gets its `source`.
4. **The slide shows, the speaker tells.** Only a report has to stand on its own.
5. **Real charts, real tables, real text.** Never a picture of them: the user has to be able to change a number on the train.
6. **End with what you want from them**, not with "Thank you" or "Questions?".
7. **A photo shows the thing itself.** No handshakes, no puzzle pieces, no light bulbs.

## Restyling an existing deck

Read the text, the notes and the numbers out of the old file (a `.pptx` is a zip: `ppt/slides/slide1.xml` and on, `ppt/notesSlides/`, `ppt/charts/`, `ppt/media/`). Do step 1 and 2 as usual: show the new outline beside the old order and say what you drop. Never change a number or a quote. The old file stays as it is; the new one gets a new name.

## Order of authority

What the user says → the facts → the approved outline → `brand/` → House style → this skill.

## House style

Empty for now. What the user wants in every presentation goes here, one line each. Add something only when they ask for it.
