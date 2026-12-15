# Depth: from a shadow to a world

3D earns its place when it shows something a photo cannot: the back, the thickness, the inside, the size, the material in moving light, the order in which parts go together. Otherwise stay at step 0 or 1 and put the time into type and pictures.

## The ladder

**0 Flat.** Ink on paper. Strong in its own right.

**1 Layered**, no library. Overlap is the strongest sign of depth and free: let the object cover a letter, the picture cross a border. Then:
- `.depth` layers at different speeds, `.stack`, `.fan`, `.flip`, `.tilt` with `--lift` on the children.
- `.cuboid` is a real box from six elements: a book, a pack, a crate, a drawer. Text on it stays selectable and sharp.
- `.room` gives a floor and a wall with things standing in between.
- Contact: `filter: drop-shadow()` follows the shape of a cut-out. Use two, a small dark one where it touches and a wide soft one further away.

**2 Object.** One thing that is really modelled and lit (`stage.js`). It stands on the page with its own shadow, not in a box with another background.

**3 World.** One scene runs through the whole page and the camera or the object travels. Content is placed along the route. It costs about three times as much work as step 2; choose it when the place is the story.

Going up a step is never a repair for a weak page.

## Light

The same light everywhere on the page: in the 3D, in the photos, in the CSS shadows. The theme describes it.

| Rig in `light.js` | Looks like | For |
|---|---|---|
| `softbox` | packshot: large light top left, strip right | products, packaging, letters |
| `window` | low warm sun, long shadow | paper, food, craft, interiors |
| `rim` | black room, two bright edges | bottles, watches, anything glossy |
| `overcast` | light from everywhere | clay, textile, landscapes, matte things |
| `gels` | two colours from the sides | music, night, posters. Pass `a` and `b` |

`light: { name: 'window', keyColor: '#ffd9a8' }` changes the colour; `ambient` and `fill` can be set too.

Rules of thumb: one main light, at 30 to 60 degrees from the camera. Something dark to reflect makes metal look like metal. Glass needs something bright behind its edges. Shadows touch the object. Pure white and pure black do not exist in materials.

## Matter

Real things have a thickness, an edge that catches light, and small differences. `finishes` in `objects.js`: aluminium, gloss, satin, matte, rubber, glass, chrome, brass, clay, velvet. Roughness matters more than colour. Two contrasting materials on one object (satin label on gloss glass) look richer than one.

Scale sells it: put a fold, a seam, a rivet or a printed line of small type on it. Print real text on labels with `artwork()` in the page's own font.

## The recipes behind `depth` in the palettes

| depth | Build |
|---|---|
| `can`, `bottle:bordeaux`, `bottle:sauce`, `bottle:apothecary`, `box`, `book`, `slab`, `record` | the function of that name in `objects.js` |
| `turned:clay / glaze / brass / dial` | `turned({ profile, finish })`; glaze is `gloss`, a dial is a flat `turned` with a printed face from `artwork()` |
| `letters`, `letters:chrome` | `scenes/letters.js`; chrome with `finish: 'chrome'` and the `rim` or `softbox` light |
| `swarm:heap / ball / shape` | `scenes/swarm.js` with a geometry you make for the subject: bean, pill, coin, seed, tile |
| `field:caustics / leaves / silk` | `scenes/field.js`, as a surface in a part of the page, not behind everything |
| `planes:arc / tunnel / drift` | `scenes/planes.js` with the real pictures |
| `sheet`, `sheet:cloth` | `scenes/sheet.js` |
| `terrain:dunes / peaks / sea` | `scenes/terrain.js` |
| `points` | `scenes/points.js`, from one real form to another |
| `css:cuboid / fan / stack / room / depth` | `motion.css`, no canvas |
| `model` | `product('/thing.glb')`: ask for the model, or use a photo until it is there |

The recipe is a suggestion. A shop for candles with the palette `apothecary` gets a candle, made with `turned()`.

## Objects that are not in the kit

Build from what it is made of: `turned` profiles for everything round, `ExtrudeGeometry` from an SVG path for everything cut from sheet, `RoundedBoxGeometry` for cases, `TubeGeometry` for wire and cable, `swarm` for everything there is a lot of. Give edges a bevel of 1 to 2% of the size. A simple, exact object with good light beats a complicated one that is nearly right.

Too organic to model, such as a face, an animal, a shoe or food? Then it is a photo, a supplied model or a cut-out at step 1. Do not approximate it.
