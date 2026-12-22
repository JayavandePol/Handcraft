---
name: morrow
lead: scene
for: lamps, furniture, interior, hotel, architecture, scent, curtains, homeware
feel: premium, cinematic, warm, quiet, slow
opens: one room fills the screen at four in the afternoon, and scrolling is its evening
shows: one place or product and what changes about it, in pictures from one camera
build: webgl
motion: 3
depth: 0
---

# Morrow
**Idea.** The site where scrolling is one evening in one room, and then you switch the lamps yourself.

**The shots.** 1. The room at four in the afternoon, "Lamps for the hours after work". 2. The sun goes gold and Moon comes on. 3. Blue hour, Cap. 4. Night, Brim. 5. *Now you*: three lamps and the clock are yours. 6. Each lamp from close by, with its price and its own switch. 7. Sizes in one table. 8. The showroom opens at sunset: the opening hours of the year as one shape, worked out for today. 9. The next morning, "Good morrow".

**World.** One wall of plaster, a walnut sideboard, a red chair. The page has no colour of its own: it takes the colour of the hour. Text turns from dark to light when the wall does. Funnel Display, light and very large.

**Worth taking.** Light as separate pictures that a shader adds up and exposes like a camera. A held scene that ends in controls on the same picture. A clock as the timeline. Facts late, in one table. An ending that answers the opening. A second camera position for the phone.

**Elsewhere.** A hotel room from check-in to breakfast, a curtain maker, a kitchen through a day, a scent as a landscape through the seasons.

**Never.** A dark veil for the text: the room itself gets darker at the edge. More than three lamps. Words over a lamp that is on. A sunset that does not belong to the address.

**Make it again.** `scene.py` renders the light layers (`--draft` first), `still.py` mixes the two pictures for visitors without WebGL or with reduced motion. The peaks in `scene.py` and `page.js` are the same numbers.
