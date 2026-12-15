# Craft: type, colour, space, words, states

## Type

- **Two families**, three when one is for code or figures. The display face does the talking, so use it large and rarely. The text face is quiet.
- **Contrast in size is what makes a page look designed.** Between the hero line and body text: at least 4× for calm themes, 8× for loud ones. Drop the middle sizes; a page needs about five.
- Large type is set tighter and closer: tracking −0.02 to −0.05em, line height 0.85 to 1.05. Small type gets more room: 1.45 to 1.65. Capitals get a little extra tracking, lower case never does.
- Check every large line at 390, 820 and 1440px. Break it by hand with `<br class="wide">` when the meaning asks for it. No single word on the last line.
- Scripts and languages: check that the face has the letters (é, ß, ł, ñ, Ğ). Dutch and German words are long, so test with the real text and set `hyphens: auto` on body text with the right `lang`.
- Text columns 45 to 75 characters. Never justify on the web. Figures in tables: `font-variant-numeric: tabular-nums`.
- Pixel faces: `font-variant-ligatures: none`, or "Finger" becomes "Anger".
- A title over a photo with `mix-blend-mode: difference` turns muddy. Give it its own ground or a quiet part of the photo.
- Details people feel without naming them: real quotes and apostrophes, a narrow space in 1 200, × and not x, the hanging bullet, captions that align with the picture.
- Load at most two families and four files. Preload the display face when it is the LCP. `font-display: swap` with a fallback tuned by `size-adjust`.

## Colour

- Work from `tokens.css`. 70 to 90% paper, ink for text, the accent for what you can press and for one thing worth noticing. The second accent is seasoning.
- The paper may be a real colour. Yellow, blue, pink or green pages are remembered; white and near-black ones are not.
- Want more colour? Change the whole world per chapter or product (`worlds()` in `motion.js`), not five accents at once.
- Text 4.5:1, large text and controls 3:1, measured on the worst spot. Never colour alone to say something: add a word, shape or position.
- Dark themes: surfaces get lighter as they come closer, text is never pure white on pure black, pictures are toned down a little.

## Space

- A grid with a sideways-scrolling row needs `minmax(0, 1fr)`, or the whole page shifts on a phone.
- Notes outside an element that has a `mask` are cut off. Put the mask on a `::before`.
- Calculate what fits (dots in a rack, a coat on a cloth) at the extreme values; do not estimate it.

- Space shows what belongs together. The gap inside a group is at most half of the gap around it.
- Use the steps in the tokens. Large jumps look intended: 12 and 72, not 24 and 32.
- Align things to something you can see: the edge of the picture, the stem of a letter, the shoulder of the bottle. One strong left edge is better than three weak ones.
- Boxes are for things you can pick up, compare or press. Everything else is separated by space, a rule or another paper.
- One corner radius for controls and one for pictures, or the same one. Nested corners: inner radius = outer radius − padding.

## Words

Write the real text before the layout. Copy with facts makes layout easy; filler makes every layout look the same.

- **The headline** says something only this business can say: a fact, a claim with a number, a picture in words. Under nine words for loud themes. "Twelve rooms above a quiet street" and not "Experience comfort redefined".
- **Buttons** say what happens: "Book a table for tonight", "Download the plan (PDF, 2 MB)". The same action has the same name everywhere.
- **Plain verbs, short sentences, the visitor's words.** Read it out loud. If a person behind the counter would not say it, rewrite it.
- **Use what you know.** A street name, a weight, a year, the person who answers the phone.
- **Missing facts stay visible**: `<span data-todo>price</span>` with a dashed outline, listed in your closing message. Never invent them.
- Use the language of the site for everything, including alt texts, errors and the 404 page.

## States

Design these before calling a component finished: rest, hover, focus, pressed, loading, done, error, empty, disabled, and the longest and shortest real content.

- **Focus** is as designed as hover: a thick ring in ink, 3px away from the control.
- **Pressed** answers within 100ms: move 1 or 2px or shrink to 0.98.
- **Loading** keeps its size. The button stays as wide, the picture has its box. Longer than a second: say what is happening.
- **Errors** say what went wrong and how to fix it, beside the field, and keep what was typed. "That card has expired. Use another one or pay by bank."
- **Empty** shows what will be here and the first step.
- **Forms**: one column, label above the field, right `type`, `autocomplete` and `inputmode`, optional marked instead of required. Check on leaving the field, not while typing.

## Reach

- The right element: `<button>` acts, `<a>` goes somewhere, `<dialog>` for dialogs, `<details>` for fold-outs, real `<table>`. Then script on top.
- One `<h1>`, levels without gaps, landmarks (`header nav main footer`), a skip link, `lang`.
- Everything works with the keyboard, in reading order. Dialogs take the focus and give it back.
- Touch targets 44px with 8px in between; 24px is the hard floor. Everything on hover is also there on touch.
- Works at 320px wide and at 200% zoom.

## Speed

LCP under 2.5s, INP under 200ms, CLS under 0.1, on a mid-range phone. Hero picture: `fetchpriority="high"`, right size, AVIF or WebP, with width and height. Everything below the first screen: `loading="lazy"`. No library for what CSS does. 3D loads after the text (see `three.md`).

## Stack

Use what the project has: its framework, components, tokens and icons. Without a project: one HTML file with CSS and a module script, no build step. Tailwind projects: put the tokens in `@theme` and use them by name. React and Vue: keep the stage in one component that calls `dispose()` when it unmounts.
