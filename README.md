<p align="center">
  <img src="assets/banner.svg" alt="handcraft" width="100%">
</p>

<p align="center">
  <strong>Handmade skills for Claude Code.</strong><br>
  Each one teaches Claude to do one kind of work with care. Install only the ones you want.
</p>

<p align="center">
  <a href="#install">Install</a> &nbsp;·&nbsp;
  <a href="#skills">Skills</a> &nbsp;·&nbsp;
  <a href="#add-a-skill">Add a skill</a> &nbsp;·&nbsp;
  <a href="#license">License</a>
</p>

<br>

## Install

Add the collection to Claude Code once:

```
/plugin marketplace add JayavandePol/Handcraft
```

Then install a skill by name:

```
/plugin install design@handcraft
```

## Skills

| Skill | What it does | Run it with | Status |
| :-- | :-- | :-- | :-- |
| [**design**](#design) | Designs and builds pages that look made by a studio, with themes, motion and 3D. | `/design:design` | New |

You can type the command, or just ask for what you need. Claude picks the skill up by itself when your request fits.

## design

<p align="center">
  <img src="assets/design/lata.webp" width="100%" alt="A fish tin turns and rolls open while the page scrolls, showing five sardines">
</p>

Ask for a page and you get one idea that belongs to your subject, instead of the layout every generator makes. Above is a recording of one. On the page itself the tin is live 3D, built and lit in the browser, and your scrolling opens it.

```
/design:design a landing page for our tinned fish shop in Lisbon
/design:design themes for a quiet hotel
/design:design review src/pages/index.astro
/design:design redesign the product page, calmer, with the chair in 3D
```

### What is in it

| | |
| :-- | :-- |
| **100 themes** | Each with its own typeface, colours, material, light, way of moving and 3D object. The picker matches them to your brief and skips the ones it used last. |
| **3D that belongs** | Cans, bottles, boxes, books, letters, cloth, landscapes and more, with studio light and real shadows. Your own models work too. Every 3D scene has a still picture behind it for slow phones. |
| **Motion** | Seven ways to enter, seven scroll scenes and two dials, from completely still to cinematic. It respects reduced motion. |
| **No generated look** | A list of what gives generated pages away, each with something better to do, and a script that finds it in your code. |
| **A second pair of eyes** | Opens your page in Chrome at three widths, photographs it, and tests contrast, overflow, tap targets, empty 3D, missing script and more. |
| **Shops** | Product pages, carts and checkouts, with notes for Shopify, WooCommerce and PrestaShop. |

**References are optional.** Add a link or a screenshot of something you like, and the skill takes the idea from it, not the pictures, text or code. It contains no real websites itself.

```
/design:design a site for my bakery, calm like https://example.com
```

Two dials decide how far it goes. **Motion** and **Depth** both run from 0 to 3. Say "calmer" or "more 3D" at any time.

### The themes

<p align="center">
  <img src="assets/design/themes.webp" width="100%" alt="All one hundred themes side by side, each with its own colours and lettering">
</p>

### Made with it

| [Kabel](plugins/design/skills/design/designs/switchboard) | [The red house](plugins/design/skills/design/designs/mesa) |
| :-- | :-- |
| <img src="assets/design/patchbay.webp" alt="Cables are dragged from one hole to another on a patch board"> | <img src="assets/design/red-house.webp" alt="The sun sets over the dunes while the camera moves to a red house"> |
| A software tool whose front page is the product. The cables hang, swing and work with the keyboard. No canvas, only SVG. | Scrolling is the evening. The sun sets, the clock runs, and each window on the list lights up. |

The tin shop is in [designs/tin](plugins/design/skills/design/designs/tin). To open them yourself, clone the repository, run `npx serve .` in it and go to `/plugins/design/skills/design/designs/tin/`.

### Good to know

- The scripts need Node 22. The browser check also needs Chrome, Edge or Chromium. Nothing else has to be installed.
- The names of the themes you used are kept in `~/.handcraft/design-log.json`, so that the next page looks different. Nothing is sent anywhere. Set `HANDCRAFT_LOG=off` to switch it off.
- Fonts come from Google Fonts and three.js from jsDelivr, until you host them yourself.
- If you have another design skill installed, Claude may choose that one. Use the command to be sure.

## How it fits together

Every skill is its own plugin, so installing one never brings in the others.

```
handcraft
├── .claude-plugin
│   └── marketplace.json         the list of everything you can install
├── examples                     pages made with the skills
└── plugins
    └── design
        ├── .claude-plugin
        │   └── plugin.json      name, version and description
        └── skills
            └── design
                ├── SKILL.md     the instructions Claude follows
                ├── references   guides it opens when needed
                ├── themes       the hundred themes
                ├── kit          styles, motion and 3D to build with
                └── scripts      theme picker and checks
```

## Add a skill

1. Copy `plugins/design` and rename both `design` folders to the name of your skill.
2. Update `name` and `description` in `plugin.json`, and set `version` to `0.1.0`.
3. Write `SKILL.md`, starting with its own `name` and `description`. The description is what Claude reads to decide when to use the skill, so name the situations it is for.
4. Add the plugin to `marketplace.json` and to the table above.
5. Try it from your local copy before you push:

   ```
   /plugin marketplace add ./
   ```

Raise `version` in `plugin.json` with each release. People who already have the skill only get your changes when that number goes up.

## Thanks

The design skill learned from [Hallmark](https://github.com/Nutlope/hallmark) by Hassan El Mghari, which showed that a design skill can be strict. Everything here is written and drawn from scratch. 3D runs on [three.js](https://threejs.org).

## License

[MIT](LICENSE). Use it, change it, share it.
