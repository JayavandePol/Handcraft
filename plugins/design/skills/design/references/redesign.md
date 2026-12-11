# Existing pages: review, improve, redesign

Three different jobs. Find out which one is asked. "Make it nicer" means improve.

## Review (change nothing)

1. Run `check.mjs` on the code and `look.mjs` on the running page. Look at every sheet.
2. Use the page as a visitor: the main job, on a phone, with the keyboard.
3. Report at most ten points, the most important first. Per point: what you see and where (file and line, or the sheet), what it does to the visitor, what to do. Separate **broken**, **looks generated** and **could be stronger**.
4. Start with what is good and has to stay. End with the one change that yields the most.

Do not give marks out of ten.

## Improve (same design, better made)

Keep the identity, the structure, the texts and the URLs. Order of work:

1. What is broken: access, contrast, overflow, speed.
2. Type: one scale, good sizes, good breaks.
3. Space and alignment.
4. Colour back to tokens.
5. The FIX items from `slop.md`.
6. One strong picture, object or scene where the page now has nothing to remember.

Small commits, one kind of change each, so that the user can take some and leave others. Compare sheets from before and after.

## Redesign (new idea, same business)

1. **Write down first what has to survive**: content, URLs, forms and where they go, tracking, search titles and descriptions, structured data, languages, the logo and whatever customers recognise.
2. Work out what visitors come for. Ask for figures if there are any; the ugliest page may be the one that sells.
3. Then follow `direction.md` as for a new page. The old design is a source of facts, not of layout.
4. Build it next to the old one, not over it.
5. Check afterwards that everything from step 1 is still there. Redirect changed URLs.

## Working inside somebody's code

- Read the neighbours first: how do they name things, where do tokens live, which components exist? Follow that, even if you would do it differently.
- Use the existing tokens and extend them. Do not put a second system beside the first.
- `base.css` is meant for new pages. In an existing project take only the parts you need.
- Change only what the job asks for. Report the rest.
- Have the tests and the build run before and after.

## From a picture or another site

A reference shows what the user likes; find out what: the calm, the colour, the one effect? Take the principle over, never the logo, texts, pictures or code of somebody else. If it has to be an exact copy of their own design (Figma, screenshot), then measure: sizes, spacing and colours from the file, not by eye, and compare your own sheet with it.
