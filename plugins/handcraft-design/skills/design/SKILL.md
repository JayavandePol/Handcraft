---
name: handcraft-design
description: Designs and builds websites, landing pages, shops, product pages, portfolios, dashboards and app screens that look made by a studio, up to premium, cinematic pages that scroll like a short film. Starts from 68 complete designs (photo-led, type-led, drawn, data dashboards, working tools, app screens, directed scenes and real-time 3D) plus 86 palettes, renders product pictures when there are no photos, and checks the result against generated-looking design. Use when the user asks to design, build, restyle, redesign or review the look of a page, dashboard, component, web app or online shop (also Shopify, WooCommerce and PrestaShop), wants a premium, luxury, immersive or award-level (Awwwards) site, a brand, launch or campaign page, or asks for photos used well, animation, 3D, a theme, or something that does not look like AI made it. Not for backend work or for visual changes of one line.
argument-hint: "[what to design, optionally with links or screenshots | review <path> | redesign <path> | themes <words>]"
---

# Design

Make one page that could only belong to this subject, and build it so well that nothing distracts from it. The tools and guides are in `${CLAUDE_SKILL_DIR}`; paths such as `references/…`, `designs/…`, `scripts/…` and `kit/…` start there.

## What is in here

- **68 themes** in `designs/`. Each is a complete, working page for an invented business, with `design.md` (what it is for, what to take, what never to do) and `preview.webp`. 30 are led by photos, five of them with a person as the picture. 13 are led by data: dashboards, a status page and a team's week in cards. Others are led by type, by drawing, by a working tool such as a bot, an API, an app or an app screen (a sidebar, a top bar, a CRM record, a tree of pages, settings), or by 3D. Three are **directed pages**, made like a short film: `morrow` (a room through one evening), `glou` (a walk through four rooms of one colour) and `cleat` (a harbour you can use). They set the quality bar and give parts worth taking. They are not templates: never hand back a theme with the names changed.
- **86 palettes** in `palettes/`: colour and type only, for a theme of your own.
- **Checks**: `check.mjs` reads the code, `look.mjs` opens the page in Chrome, photographs it stop by stop and measures the contrast of text on the pixels behind it.
- **Kit**: tokens and `base.css`, motion, an app shell (sidebar, icon rail, flyout menus, phone drawer), scenes that hold while you scroll, a print press for pictures, and a three.js stage. Take only what the page uses.
- **A photo studio**: `studio.py` renders product pictures in Blender when nobody has photographed the product.

## Which job

| The user wants | Do |
|---|---|
| Something new | The seven steps below |
| Something premium, cinematic, immersive or award-level; a launch, campaign or flagship page that has to carry a brand | `references/directing.md`: the same seven steps, with one idea, a shot list and the pictures first |
| `review`, "what do you think" | `references/redesign.md`, Review. Change nothing |
| "nicer", "more modern", "fix the design" | `references/redesign.md`, Improve |
| `redesign`, "start over" | `references/redesign.md`, Redesign, then the steps |
| `themes`, "show me some styles" | `theme.mjs pick`, then show the three pictures |
| Something like a link or screenshot they give | `references/redesign.md`, With references, then the steps |
| One component | Read the project's tokens, then steps 4, 5 and 6 for that part |
| A small change in a page made with this | Change it, run both checks, done |

## The dials

**Motion** 0 to 3 and **Depth** 0 to 3. "Calm", "more wow", "no animation" or "in 3D" from the user sets them directly. Otherwise `references/direction.md` gives starting points. A directed page is Motion 3, mostly at Depth 0. **Depth 0 is a normal choice, not a lesser one**: most good pages are photos and type. 3D comes in only when it shows what a photo cannot. Say in your closing message where the dials stand.

## The seven steps

### 1. Ask for the material
Read the project first: framework, tokens, components, content, pictures, `CLAUDE.md`. Then find out what there is to show, because that decides the page more than any style:

- **Photos?** Of the place, the people, the product, the work. How many, how good, which way round.
- **People** who want to be seen? A portrait can carry a whole page.
- **A product** that can be used right on the page: a tool, a calculator, a booking.
- **Facts**: prices, hours, numbers, names, dates.
- **A brand**: a `brand/` folder from handcraft-brand gives the logo, `tokens.css` (the same token names as the themes) and `voice.md`. It wins from any theme.
- **The market**: a `market.md` from handcraft-compare says how the competitors look and what they all say. Choose another colour family, letter and opening than the one most of them share, on purpose.

Ask at most two questions, and only when the answer changes the whole page. Otherwise decide and say what you assumed. `references/direction.md` has the rest.

### 2. Choose what leads, then a theme
One thing leads the first screen: **a photo, a person, type, a drawing, the data, the working product, or a 3D object**. Pick it from the material, not from what is impressive. Good photos of the subject? They lead. No pictures at all? Type, a drawing or the product leads. A dashboard or status page is led by its data, stated as a sentence. 3D comes only when the subject is a thing with a shape worth turning.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/theme.mjs" pick "<what, for whom, where>"       # three themes, two palettes
node "${CLAUDE_SKILL_DIR}/scripts/theme.mjs" pick "<…>" --lead photo,person     # only themes led by these
node "${CLAUDE_SKILL_DIR}/scripts/theme.mjs" show <name>                         # the design book
```

**Open the three `preview.webp` files and look at them** before choosing. Then read the chosen theme's `index.html`: the parts worth taking are in the code. An existing brand wins from any theme. Nothing fits? Make your own: `direction.md` shows how in eight lines, and a palette is a good start.

### 3. Plan
Find the one thing people will describe ("it's the site where…"). Pick the opening from `references/compositions.md`, and a different form for each section: never two neighbours with the same skeleton. Write the plan of at most 12 lines from `direction.md`.

### 4. Write and collect
Write the real text before the layout: `references/craft.md`, Words. One idea per screen, about 80 words at most. Decide per element whether it is a photo, built or drawn: `references/imagery.md`. List the facts and pictures you do not have.

### 5. Build
```bash
node "${CLAUDE_SKILL_DIR}/scripts/theme.mjs" add <name> <dir> --kit motion       # or none, motion,3d, scene for a directed page, shell for an app
```
This writes `tokens.css` and copies `base.css` and what you name in `--kit`. In an existing project you take over the values and only the parts you need.

Order: content in plain HTML → **the first screen, finished at 390 and 1440px, and looked at** → the rest → motion → 3D. The page is complete before anything moves. The real product works at full fidelity: a booking that books, a picker that picks.

Read what you need, when you need it:
- Photos or people: `references/imagery.md`. No photos of a product: `references/studio.md`
- A directed page: `references/directing.md`, then `references/scenes.md` for the scroll
- Motion 1 or more: `references/motion.md`
- Depth 1 or more: `references/depth.md`; Depth 2 or more: also `references/three.md`
- A shop: `references/commerce.md`
- An app screen, dashboard with navigation, back office or admin: `references/app.md`, and `--kit shell` for the sidebar, rail, menus and phone drawer

### 6. Check
```bash
node "${CLAUDE_SKILL_DIR}/scripts/check.mjs" <dir>            # reads the code
node "${CLAUDE_SKILL_DIR}/scripts/look.mjs" <page or url>     # opens it in Chrome, takes pictures, tests
```
Every FIX goes. Every LOOK gets an answer. Then **open the sheets** in `.look/` with your own eyes; the scripts cannot see whether it is beautiful. Click every control, also to its extremes. Ask yourself:

1. What do I see first, and is that the idea?
2. Swap test: could this be another company's page?
3. Which section is the weakest? Make it better or take it out.
4. Do the pictures, the light and the type belong to one world?
5. Is it just as good at 390px, or only smaller? Is any face covered by text?
6. What can go?

Improve and look again. Two rounds is normal. If it stays mediocre, the idea is the problem and not the spacing: go back to step 3.

### 7. Hand over
In a few sentences: the idea, the theme and the dials, how to open it, what you checked, and **what is not real yet** (facts, pictures, links, forms). Remove `.look/` and unused kit files.

## Always

1. **Copy nobody, invent nothing.** A reference gives a principle, never its text, pictures, logo or code. No made-up customers, quotes, ratings, logos, awards, figures or prices. Leave a marked gap with `data-todo` and name it.
2. **The subject decides** on colour, type, picture and movement. If a choice fits anybody, choose again.
3. **One big idea per page**, and the rest calm around it.
4. **None of the generated look**: no purple gradients, gradient text, label above every heading, one italic word in a headline, rows of icon cards, glowing blobs, floating demo shapes, invented statistics. The list with the alternatives: `references/slop.md`.
5. **Photos are used, not decorated**: large or boldly cropped, text on a quiet part or on its own ground, never a dark veil, never over a face. Real people never get invented names or words.
6. **3D is something the subject owns**, lit, standing on its own shadow, with a still underneath. Without such a thing, no 3D.
7. **Motion explains, directs or answers.** Nothing important waits for it. Reduced motion shows the finished page, and whatever moves for more than five seconds can be paused.
8. **It works for everybody**: keyboard, screen reader, 320px wide, 200% zoom, contrast 4.5:1, 44px to tap, readable without script.
9. **It is fast**: text first, pictures sized, 3D later, no library for what CSS can do.
10. **Not twice the same.** `theme.mjs` remembers recent themes; you vary the opening, the sections and the menu.

## Order of authority

What the user says → facts and access → the existing brand and project → House style → the theme → the rest of this skill.

## House style

Empty for now. What the user wants in every design goes here, one line each. Add something only when they ask for it.
