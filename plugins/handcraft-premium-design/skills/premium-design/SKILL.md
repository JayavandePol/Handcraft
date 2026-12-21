---
name: handcraft-premium-design
description: Designs and builds premium, cinematic websites - one directed idea, full-screen pictures or a product that really works, very large type, few words, and scroll that moves you through scenes. Comes with three complete designs, a scroll kit, a Blender studio that renders product pictures when there are no photos, and a browser check. Use when the user asks for a premium, high-end, luxury, cinematic, immersive or award-level (Awwwards, FWA) website, a brand or product launch page, a campaign site or a flagship page for a product or service, or gives a site of that kind as the example. Not for dashboards, app screens, emails, small fixes or a page that has to be ready in one go - that is handcraft-design.
argument-hint: "[the brand or product, with links, photos or a brief | review <path or url>]"
---

# Premium design

One page, directed like a short film: somebody decided what you see first, what happens next and what is left out. The files are in `${CLAUDE_SKILL_DIR}`; paths such as `references/…`, `designs/…`, `scripts/…` and `kit/…` start there.

What makes a page feel expensive is not decoration. It is **one idea carried to the end, pictures made for this page, and the nerve to leave things out.** Effects without those three make a page look cheaper.

## What is in here

| Design | Kind | The idea |
|---|---|---|
| `designs/morrow` | the **atmosphere** page: furniture, hotels, fashion, architecture | Scrolling is one evening in one room. Then the lamps are yours to switch |
| `designs/glou` | the **product** page: drinks, food, cosmetics, anything in a pack | One camera move past four rooms of one colour. Then you fill a box |
| `designs/cleat` | the **working** page: software, services, agencies | The first screen is the product: a scale model of a harbour you can use |

Each has `design.md` (the idea, the shots, what to take, what to leave) and `preview.webp`. They set the bar. **They are not templates**: never hand one back with other names, and never use the same idea again. A drink is not automatically a row of coloured rooms.

- `kit/base.css` and `kit/scene.js`: the reset, a header that becomes a full-screen phone menu, held scenes and entrances. No packages.
- `scripts/studio.py`: a photo studio in Blender for products that nobody has photographed.
- `scripts/look.mjs`: opens the page in Chrome at three widths, photographs every stop, measures contrast on the pixels behind the text.

## The steps

### 1. Get the material
Read the project first: brand folder, tokens, texts, pictures, prices. Then ask, in one message and at most three questions, only what changes the page: **what is the one thing they should remember, which pictures or product files exist, and what should the visitor do at the end?** If they gave a site as an example, open it, scroll all of it at 1440 and 390, and write down what it *does*, not what it looks like (`references/directing.md`, Reading an example).

### 2. Find the idea
Write three ideas, each in one sentence that a visitor could say to a friend: "it's the lamp site where scrolling is one evening". Every idea comes from something true about this subject: how it is used, made, chosen, or what changes over time. Throw away any idea that would fit a competitor. `references/directing.md` has the questions that produce them and the test they must pass.

Show the user the best two in a sentence each if they are around and the choice is open. Otherwise choose, and say so later.

### 3. Write the shot list
Before any code, 5 to 9 lines: what fills the screen, the words on it, what the scroll does, and what the visitor can do. One idea per shot. **Then cut a third.** Read `references/directing.md`, The shot list.

### 4. Make the pictures first
The pictures carry these pages, so they come before the layout. Real photos and films win. Without them: render the product, build it in the page, or choose an idea led by type or by the working product. Never a grey box, never a stock photo pretending to be theirs. `references/pictures.md` has all routes, and how to use `studio.py`.

Put the first picture on the screen with the real headline at 1440 and 390 and look at it. **If that one screen is not striking when it stands still, no movement will save it.** Go back to 2 or 4.

### 5. Build
Copy what you need from `kit/` into the project; in an existing codebase, take the values and the technique, not the files. Then in this order:

1. Every section in plain HTML, with the real words, in reading order. It must be a complete page here.
2. The first screen, finished at 1440 and 390.
3. The held scenes, one at a time: `references/scenes.md`.
4. The part the visitor can use. It really works: counts, checks, refuses, can be undone.
5. The phone. Not the same page made narrow, but the same idea framed again: `references/scenes.md`, The phone.

### 6. Check, with your own eyes
```bash
node "${CLAUDE_SKILL_DIR}/scripts/look.mjs" <page or url>      # --quick while building
```
Every FIX goes, every LOOK gets an answer. **Open the sheets** in `.look/`: they show the page the way a visitor meets it, stop by stop. Then use every control, also to its end, with the mouse, by touch and with the keyboard. Ask:

1. Freeze each stop: would it hold up as a poster?
2. Cover the logo: whose page is this?
3. Which shot is the weakest? Take it out and look again. Usually it was not needed.
4. Does the movement tell something, or only show that it can move?
5. Is the phone version somebody's first choice, or a leftover?

Two or three rounds is normal.

### 7. Hand over
Briefly: the idea in one sentence, how to open it, what you checked, and **what is not real yet**: rendered pictures of a real product, missing facts, forms that go nowhere, fonts that need a licence.

`review <path or url>`: run `look.mjs`, answer the five questions above, and give the three changes that matter most, the largest first. Change nothing.

## The rules

1. **One idea.** Everything that does not serve it goes, also when it is beautiful.
2. **Few words.** 20 to 60 per screen; a service page may go to 115. Large type says it, small type adds one thing. No label above the heading, no sentence that explains the page.
3. **Two sizes do the work**: one very large, one around 18px. What lies between is the exception.
4. **The picture has the whole screen, or the screen has no picture.** Cards with thumbnails are for shops with hundreds of products.
5. **Colour comes from the subject**, and changes only when the subject changes. No cream-with-serif, black-with-gold, or near-black-with-purple because it "looks premium".
6. **Scroll is the timeline, never the lock.** The page follows the hand at once, the wheel is never taken over, no scene lasts longer than about two screens per thing it shows, and every link in the menu lands where it says.
7. **No loading screen, no intro to sit through, no custom cursor, no sound by itself.** The headline is there at once and is readable before any script runs.
8. **Readable everywhere on the picture**: 4.5:1 for small text, 3:1 for large, at every stop. Fix it in the light of the picture or move the text. No dark veil over a photo.
9. **Everybody can use it**: keyboard, screen reader, 320px, controls of 44px. With reduced motion there is a complete page without held scenes; without script every word and picture is still there.
10. **Light enough**: under about 1.5 MB for the first screen on a phone, pictures in WebP or AVIF at the size they are shown, one canvas at most on screen, nothing drawn while it is out of view.
11. **Nothing invented as fact, nothing copied.** An example gives principles, never its text, pictures, logo or code. No made-up customers, awards, figures or quotes. A gap is marked and named.
