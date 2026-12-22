# The studio: pictures nobody has taken yet

For a product without photos, and for the scenes of a directed page. How to use photos you do have: `imagery.md`. Decide how you get the pictures before you decide on a layout.

## Which route

| There is | Do |
|---|---|
| Good photos or film from the client | Use them, large. Build the idea around the best one |
| Decent photos, not matching | One treatment for all: same crop logic, same ground, one light. Say which to shoot again |
| A real product, no photos | Ask for photos, even from a phone by a window, and for drawings, 3D files or packaging artwork. Render from those |
| Nothing yet: a launch, a concept | Render it with `studio.py`, or let the working product or type carry the page |
| A place or real people | Never render or invent them. Photos, or an idea without them |

**Be honest about it.** A render of a real product is a promise: use the true sizes, colours and label, and tell the user it is a render so they can decide. Never render food, results or a place as if it were photographed. Free photos (Wikimedia Commons, CC0) are fine for a mood or a material, with the licence noted; never as "our workshop".

## One world

Whatever the route, every picture on the page shares:

- **one light**: the same direction, height and softness. This does more than any filter;
- **one set of materials**: three or four, that belong to the subject;
- **one lens**: all from eye height, or all from straight above. Not both;
- **one distance** for things that are compared, so sizes stay true.

And leave room: a third of the picture is quiet, where the words go. Decide which third before you light it.

## The studio

`scripts/studio.py` is a small layer on Blender, which installs as a Python package. It needs no window and no graphics card, but it needs time and Python 3.13.

```bash
python3.13 -m venv .studio && .studio/bin/pip install bpy pillow     # about 400 MB, once; keep it out of git
cp "${CLAUDE_SKILL_DIR}/scripts/studio.py" .
.studio/bin/python scene.py --draft                                  # a quarter of the size, in seconds
.studio/bin/python scene.py hero                                     # one picture, full size
```

```python
from studio import *

start(1920, 1200, samples=128)
sky(.25)
wall = mat('wall', '#d8c9b4', .9, bump=.15, scale=60)                # rough, with a grain
box((6, .1, 3), (0, 1.5, 1.5), wall)
box((6, 5, .1), (0, -1, -.05), wall)
glass = mat('opal', '#fff6e8', .3, sss=.4)
lathe(smooth([(0, 0), (.12, 0), (.05, .04), (.04, .3), (.2, .34), (.16, .5), (0, .54)]), (0, 0, 0), glass)
area((-2, -2, 2.6), (0, 0, .4), 1.6, 160, '#fff1dc')                 # a window, left and high
camera((0, -3.2, .7), (0, 0, .45), lens=70, fstop=4, focus=(0, 0, .3))
shoot('hero.webp')
```

What makes a render look like a photo:

1. **Real sizes in metres.** Light falls off and lenses blur by true distance.
2. **Rounded edges.** Nothing has a perfect corner; `box` rounds by 4 mm by itself. For round shapes use `smooth()` and enough segments, or the outline shows corners from close by.
3. **One large light from the side**, a weak one to fill, and shadow you dare to leave dark. Not a light from every side.
4. **Uneven surfaces.** `bump`, `vary` and a little roughness. Perfect plastic is what looks like a computer.
5. **A long lens**, 50 to 100. A short one makes a product look like a toy.
6. **Contact.** Things stand on something and touch it. Nothing floats.
7. **Something small and true**: a book, a stem, a cut fruit, a cable.

Work in drafts until light and frame are right. Change one thing at a time, look at the picture each time, and render full size only at the end: on four processor cores a full-screen picture takes 2 to 10 minutes. Run them after each other in the background, never several at once.

## Three tricks used in the designs

**Lamps you can really switch** (`morrow`). Render the room once per light, with only that light on: `shoot(path, linear=peak)`. The page adds them up in a shader and then exposes the sum, as a camera does. Light adds up, so every combination is right, at any strength, from a handful of pictures. The files hold the cube root of the light, so the shader does `x * x * x * peak`, and the peak in the scene and in the page must be the same number. Keep the quality at 95: a dim wall that is compressed harder shows blotches once the page brightens it.

**A label that turns** (`glou`). Render the can once with a white label (all the shade) and once with a black one (only the shine). The page draws the flat artwork column by column around the cylinder, multiplies it with the first and adds the second. One can, any label, any angle, and the artwork stays sharp.

**A model you can move things on** (`cleat`). Render the empty ground and every piece apart, on a clear background with its shadow, straight from above (`ortho`) and with the same sun. Everything in metres: the page places a piece by its position in the plan, and the shadows agree. Nothing may turn, or its shadow turns too.

## Files

- WebP at 80 to 88, or AVIF. A full-screen picture: 1920 to 2400 wide, under 300 kB. For the phone its own upright file of about 900 wide.
- Look at gradients (walls, skies, glows) at full size: that is where stripes show first. A little grain in the render prevents them.
- Alt text says what is to be seen: "A can of blood orange Glou in an orange room, with one orange cut open." Repeats get `alt=""`.
- Keep the scene file next to the pictures, so the next flavour can be made in the same light.
