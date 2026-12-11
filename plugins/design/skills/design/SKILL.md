---
name: design
description: Designs and builds websites, landing pages, shops, product pages, portfolios and app screens that look made by a studio, with 100 themes, scroll and motion scenes, real-time 3D and a check against generated-looking design. Use when the user asks to design, build, restyle, redesign or review the look of a page, component, web app or online shop (also Shopify, WooCommerce and PrestaShop), or asks for animation, 3D, a theme, or something that does not look like AI made it. Not for backend work or for visual changes of one line.
argument-hint: "[what to design, optionally with links or screenshots | review <path> | redesign <path> | themes <words>]"
---

# Design

Make one page that could only belong to this subject, and build it so well that nothing distracts from it. The tools and guides are in `${CLAUDE_SKILL_DIR}`; paths such as `references/…`, `scripts/…` and `kit/…` start there.

## Which job

| The user wants | Do |
|---|---|
| Something new | The seven steps below |
| `review`, "what do you think" | `references/redesign.md`, Review. Change nothing |
| "nicer", "more modern", "fix the design" | `references/redesign.md`, Improve |
| `redesign`, "start over" | `references/redesign.md`, Redesign, then the steps |
| `themes`, "show me some styles" | `theme.mjs pick`, then `sheet`, and show the picture |
| Something like a link or screenshot they give | `references/redesign.md`, With references, then the steps |
| One component | Read the project's tokens, then steps 4, 5 and 6 for that part |
| A small change in a page made with this | Change it, run both checks, done |

## The dials

**Motion** 0 to 3 and **Depth** 0 to 3. "Calm", "more wow", "no animation" or "in 3D" from the user sets them directly. Otherwise `references/direction.md` gives starting points. Say in your closing message where they stand, so that the user can turn them.

## The seven steps

### 1. Understand
Read the project first: framework, tokens, components, content, pictures, `CLAUDE.md`. Then `references/direction.md`. Ask at most two questions, and only when the answer changes the whole page. Otherwise decide and say what you assumed.

### 2. Choose
```bash
node "${CLAUDE_SKILL_DIR}/scripts/theme.mjs" pick "<what, for whom, where>" --n 5
```
Choose on material and light, not on the first hit. An existing brand wins from any theme. Nothing fits? `direction.md` shows how to make a theme in eight lines.

### 3. Plan
Find the one thing people will describe ("it's the site where…"). Pick the opening and a different form for each section from `references/compositions.md`. Write the plan of at most 12 lines from `direction.md`.

### 4. Write and collect
Write the real text before the layout: `references/craft.md`, Words. Decide per element whether it is an image or built: `references/imagery.md`. List the facts you do not have.

### 5. Build
```bash
node "${CLAUDE_SKILL_DIR}/scripts/theme.mjs" add <slug> <dir> --kit motion,3d   # or --kit motion, or --kit none
```
This writes `tokens.css` and copies `base.css`, `motion.*` and the 3D files. In an existing project you take over the values and only the parts you need.

Order: content in plain HTML → the opening, finished at 390 and 1440px → the rest → motion → 3D. The page is complete before anything moves.

Read what you need, when you need it:
- Motion 1 or more: `references/motion.md`
- Depth 1 or more: `references/depth.md`; Depth 2 or more: also `references/three.md`
- A shop: `references/commerce.md`

### 6. Check
```bash
node "${CLAUDE_SKILL_DIR}/scripts/check.mjs" <dir>            # reads the code
node "${CLAUDE_SKILL_DIR}/scripts/look.mjs" <page or url>     # opens it in Chrome, takes pictures, tests
```
Every FIX goes. Every LOOK gets an answer. Then **open the sheets** in `.look/` with your own eyes; the scripts cannot see whether it is beautiful. Ask yourself:

1. What do I see first, and is that the idea?
2. Swap test: could this be another company's page?
3. Which section is the weakest? Make it better or take it out.
4. Do the 3D, the light and the type belong to one world?
5. Is it just as good at 390px, or only smaller?
6. What can go?

Improve and look again. Two rounds is normal. If it stays mediocre, the idea is the problem and not the spacing: go back to step 3.

### 7. Hand over
In a few sentences: the idea, the theme and the dials, how to open it, what you checked, and **what is not real yet** (facts, pictures, links, forms). Remove `.look/` and unused kit files.

## Always

1. **Copy nobody, invent nothing.** A reference gives a principle, never its text, pictures, logo or code. No made-up customers, quotes, ratings, logos, awards, figures or prices. Leave a marked gap with `data-todo` and name it.
2. **The subject decides** on colour, type, object and movement. If a choice fits anybody, choose again.
3. **One big idea per page**, and the rest calm around it.
4. **None of the generated look**: no purple gradients, gradient text, label above every heading, one italic word in a headline, rows of icon cards, glowing blobs, floating demo shapes, invented statistics. The list with the alternatives: `references/slop.md`.
5. **3D is something the subject owns**, lit, standing on its own shadow, with a still underneath.
6. **Motion explains, directs or answers.** Nothing important waits for it. Reduced motion shows the finished page, and whatever moves for more than five seconds can be paused.
7. **It works for everybody**: keyboard, screen reader, 320px wide, 200% zoom, contrast 4.5:1, 44px to tap, readable without script.
8. **It is fast**: text first, 3D later, no library for what CSS can do.
9. **Not twice the same.** `theme.mjs` remembers recent themes; you vary the opening, the sections and the menu.

## Order of authority

What the user says → facts and access → the existing brand and project → House style → the theme → the rest of this skill.

## House style

Empty for now. What the user wants in every design goes here, one line each. Add something only when they ask for it.
