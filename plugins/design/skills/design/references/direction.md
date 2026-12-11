# Direction: from brief to one clear idea

Read this before choosing a theme. It ends in a **plan of at most 12 lines** that you can show the user.

## 1. Read the brief, then the subject

Answer these from what the user gave you. Guess sensibly where you can and say what you guessed. Ask only when the answer changes the whole page and nothing in the project settles it: at most two questions.

1. Who opens this page, on what device, just after doing what?
2. What is the **one thing** they should do or know before leaving?
3. What does the subject physically consist of? List ten nouns: tools, packaging, places, gestures, sounds, weather, paperwork. "Coffee" gives sacks, scoops, burn, scale, steam, stamped bags, a counter at 7am.
4. What does everybody in this field already do? Name the three clichés. They are now off the table.
5. Which facts do you really have? Prices, opening hours, names, dimensions, dates. Facts are the best design material there is. Never make one up: see `craft.md`, Copy.

If there is an existing brand (logo, colours, fonts), it wins from any theme. Take the theme's structure, motion and depth, and put the brand's values in `tokens.css`.

## 2. Pick a theme with evidence

```
node scripts/theme.mjs pick "<what it is, for whom, where>" --n 5
node scripts/theme.mjs sheet <slug,slug,slug> .look/themes.html
```

`pick` returns the best matches by subject plus one wild card, and leaves out what recent builds used. Compare on **material** and **light**, since colours can be changed afterwards. Take the wild card when the obvious match is also the cliché from question 4.

Then `node scripts/theme.mjs add <slug> <dir> --kit motion,3d` writes `tokens.css` and copies the kit. Leave out `3d` at Depth 0 or 1, and `motion` at Motion 0.

A theme is a starting material, not a template. Before building, change at least one of these so that two sites with the same theme are no twins: the accent, the opening, the scroll scene, the depth object.

### When nothing fits: make one
Write these eight lines, in this order, and put the result in `tokens.css`:

1. **Object**: one real thing from the subject's world. Not a mood: "enamel street sign", never "bold and modern".
2. **Paper**: the colour of that thing's largest area, at the strength it really has. Yellow enamel is yellow.
3. **Ink**: what is printed, stamped or written on it. At least 6:1 on the paper.
4. **Accent**: its smallest loud part. One, used on 5% of the page at most.
5. **Display face**: what lettering that object has. Search by period and tool (stencil, engraver, sign painter, plotter), not by adjective.
6. **Edge**: cut, torn, moulded, rounded by hand. This sets the one corner radius.
7. **Light**: where it comes from and how hard it is.
8. **Motion**: how heavy the thing is, and so how it starts and stops.

Run `node scripts/theme.mjs check tokens.css` afterwards.

## 3. Set the two dials

Each runs from 0 to 3. The theme suggests, the job decides, the user overrules.

| | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| **Motion** | Still: states only | Alive: one entrance, good feedback | Directed: plus one scroll scene | Cinematic: scroll tells the story in chapters |
| **Depth** | Flat: ink on paper | Layered: overlap, tilt, CSS 3D | Object: one real, lit 3D thing | World: the visitor moves through a space |

Starting points: tool, dashboard or docs 1/0 · checkout or form 0/0 · local business 1/1 · shop 1/1, product page 2/2 · launch, campaign or portfolio 2/2 · experience, game, film or festival 3/3 · government, health or news 1/0.

Go down one step when the visitor comes daily, is in a hurry or is in distress. Go up one step only when there is something real to show.

## 4. Find the one thing people will describe

Finish this sentence: *"It's the site where…"* The answer is something that happens or can be seen, and it comes out of the subject. "…where the can turns as you read and the page takes the colour of each flavour." "…where the prices are written on the crates." "…where you can ring the doorbell."

Tests for a good find:
- It would make no sense on a competitor's site.
- It shows or explains something about the subject.
- It still works as a still picture, for people who switch motion off.
- You can build it well in the time you have. A simple idea done perfectly wins from a big one that stutters.

One per page. Everything else stays calm so that this is seen.

## 5. Choose the opening and the order

Pick an opening from `compositions.md`. Start with the theme's suggestions, and skip any opening you used for this user before. Then write the page as a list of **questions the visitor has, in the order they have them**, and give each a different form (also in `compositions.md`). If two neighbours have the same form, one changes.

## 6. Write the plan

```
For        who, and the one thing they do here
Idea       it's the site where …
Theme      slug, and what you changed in it
Dials      Motion 2, Depth 2
Opening    stage-left: headline left on the crate's edge, the bottle runs off the bottom
Order      1 question → form · 2 question → form · …
Depth      what the object is, what it does at each step, what the still shows
Motion     the entrance, the scroll scene, the two interactions that matter
Pictures   which are supplied, which I make, which I ask for
Facts      what I have · what is still missing (marked in the page)
```

Show it when the user is around and the job is large. Otherwise build and mention the idea, theme and dials in the closing message. Never build three variants unasked; when asked for options, change the idea, not the colour.
