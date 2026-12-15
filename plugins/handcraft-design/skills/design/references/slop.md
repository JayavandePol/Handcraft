# What makes a page look generated

A page looks generated when its choices could have been made without knowing the subject. Every item below is fine somewhere; the problem is that it arrives by default. Ids match the output of `scripts/check.mjs` and `scripts/look.mjs`. **FIX** has to go. **LOOK** is a question: keep it when you can say in one sentence why this subject needs it, and note that with `handcraft-allow: <id> <reason>` in a comment.

## The swap test

Put the name of a random other company on the page. If the page still works, it is not designed yet. Do this for the page, then for every section, picture, heading and animation.

## Colour and surface

| id | | Instead |
|---|---|---|
| `purple-gradient` | FIX | Indigo to purple, in any amount. Take the colour from the subject |
| `gradient-text` | FIX | One solid colour. Or a photo inside letters at 200px and up |
| `rainbow-gradient` | LOOK | Gradients that light, ink or weather would really make |
| `cream-terracotta` | FIX | Cream paper with a rust accent and a refined serif. Warm does not have to be beige |
| `black-and-neon` | LOOK | Near-black with one acid accent. Give the dark a colour: oxblood, bottle green, night blue |
| `glow-blob`, `neon-glow` | FIX | Blurred colour behind content, coloured glow around a box. Light falls on things; use `depth.md` |
| `glass` | LOOK | Frosted panels, except a bar over moving content |
| `default-card` | LOOK | Rounded, bordered and shadowed at once. Keep one of the three, or drop the box |
| `side-stripe` | FIX | A coloured stripe on one side of a box |
| `colour-drift` | LOOK | Only tokens. A new colour is a decision, so it goes in `tokens.css` |

Also, by eye: grain laid over everything, a faint grid or dots behind the hero, mesh gradients, shadows that all have the same softness, every corner 12 to 16px.

## Type

| id | | Instead |
|---|---|---|
| `default-font` | FIX/LOOK | Inter, Poppins, Playfair Display, Space Grotesk, Instrument Serif and the like. Fine when the brand owns it |
| `accent-word` | FIX | One word in the headline in italics or another colour. Emphasis comes from the sentence |
| `eyebrow` | FIX | Small spaced capitals above each heading. Put the fact in the heading |
| `numbered-heading` | LOOK | 01, 02, 03 where the order does not matter |
| `clipped-pair` | LOOK | "Built fast. Built right." Write one full sentence |
| `size-drift` | LOOK | Sizes outside the scale |

Small spaced capitals are allowed in a menu, a table head or a caption when they carry a fact. Monospace is for code, measurements and things that line up, not for a technical mood.

## Layout

| id | | Instead |
|---|---|---|
| `icon-cards` | FIX | Three or more boxes with icon, heading, sentence. One strong example, a table, or a picture with notes |
| `hero-pill` | FIX | A small pill above the headline ("New: version 2") |
| `all-centred` | LOOK | Everything on one axis. Centre one thing so that it counts |
| `emoji-icon` | FIX | Emoji as icons. Draw a set, or use words |
| `filler-section` | LOOK | "How it works", "Why choose us", "Trusted by". Title it with the answer |

Also, by eye: headline left and picture right as every section, left and right alternating down the page, a bento grid where the boxes have nothing to do with each other, a dashboard screenshot tilted in space, a browser window around every picture, a big call-to-action band with a gradient at the end, sections that are all the same height.

## Words

| id | | Instead |
|---|---|---|
| `slop-word` | FIX | elevate, seamless, unlock, empower, curated, bespoke, cutting-edge and family. Say what it does |
| `not-but` | FIX | "Not just a chair, but a statement". Say what it is |
| `dash` | LOOK/FIX | Dashes as glue between half sentences. Full stop, comma or colon |
| `empty-cta` | LOOK | "Learn more", "Get started". Name what happens: "See the 12 rooms" |
| `vague-number` | LOOK | 10,000+ customers, 99.9%, 24/7. Only real, with a source |
| `placeholder` | FIX | Lorem ipsum, Jane Doe, Acme, random photos |

Also, by eye: three adjectives in a row, every paragraph with three sentences of the same length, a question as a heading that the next line answers, quotes nobody would say out loud.

Invented proof is worse than no proof. Never write a customer, quote, rating, logo, award, price or result that you were not given. Leave a marked gap and tell the user.

## Motion and 3D

| id | | Instead |
|---|---|---|
| `same-entrance` | LOOK | Everything fades up. Let a few things enter, each in the way the theme moves |
| `idle-motion` | LOOK | Floating, pulsing, shimmering decoration |
| `scroll-jack` | FIX | Taking the scroll wheel away from the visitor |
| `cursor` | LOOK | A replaced pointer, unless dragging or aiming is the point |
| `demo-shape` | LOOK | The glossy knot, the distorted sphere, the floating icosahedron. Model something the subject owns |
| `wireframe` | FIX | Glowing wireframes, particle globes, networks of dots and lines |
| `3d-no-still`, `3d-no-calm`, `3d-dpr`, `3d-always-on` | FIX | See `three.md` |
| `transition-all`, `layout-motion` | FIX/LOOK | Name the properties; move with transform |

Also, by eye: objects that float and bob for no reason, plastic-looking models in flat grey light, a 3D thing that says nothing the photo did not, numbers that count up.

## Broken

`no-alt`, `no-focus`, `fake-button`, `nameless-control`, `nameless-frame`, `no-zoom`, `no-calm`, `no-select`, `one-h1`, `no-lang`, `no-viewport`, `no-title`, `no-description`, `no-main`, `dead-link`, `no-size`, `vh`, `z-war`: each message says what to do. These have nothing to do with taste.

## When taste and the rule disagree

The user's explicit wish wins from everything here except invented facts and broken access. Do it, do it well, and say in one line what you would have done. An existing brand also wins. Otherwise, do not argue a FIX away: if it keeps coming back, the idea is probably missing, so go back to `direction.md`, step 4.
