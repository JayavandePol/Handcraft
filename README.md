<p align="center">
  <img src="assets/banner.svg" alt="handcraft" width="100%">
</p>

<p align="center">
  <strong>Handmade skills for Claude Code.</strong><br>
  Each skill teaches Claude one kind of work, done with care. Install only the ones you want: every command starts with <code>/handcraft</code>.
</p>

<p align="center">
  <a href="#install">Install</a> &nbsp;·&nbsp;
  <a href="#skills">Skills</a> &nbsp;·&nbsp;
  <a href="#design">design</a> &nbsp;·&nbsp;
  <a href="#add-a-skill">Add a skill</a> &nbsp;·&nbsp;
  <a href="#changelog">Changelog</a>
</p>

<br>

## Install

Add the collection once:

```
/plugin marketplace add JayavandePol/Handcraft
```

Then install the skills you want, each on its own:

```
/plugin install handcraft-design@handcraft
```

Get updates with `/plugin marketplace update handcraft`.

> [!NOTE]
> Installed `design@handcraft` before 0.8.0? Remove it with `/plugin uninstall design@handcraft` and install `handcraft-design@handcraft` instead. The skill is the same; its command is now `/handcraft-design`.

## Skills

| Skill | Install | Command | What it does |
| :-- | :-- | :-- | :-- |
| [**design**](#design) | `handcraft-design@handcraft` | `/handcraft-design` | Designs and builds pages, dashboards and app screens that look made by a studio. |

More are on the way. Type `/handcraft` to see the ones you have, or just ask for what you need: Claude picks the right skill when your request fits.

<br>

## design

<p align="center">
  <img src="assets/design/wall.webp" width="100%" alt="Sixteen of the designs side by side: a sea pool under a giant name, the word Crust cut from a loaf, a woman whose flower crown is the O in Flowers, an ice cream cone held up against pink, the back of a head between the words Back and Sides, a jazz club poster in cut paper, tulips against a blue sky, a newspaper front page, a lit theatre curtain, an old man behind a magnifier, a sail with the words Sail by Sunday, a coffee order stencilled on a band of jute, a church nave in a pointed arch, a honeycomb drawn around a beekeeper, a dancer in front of giant letters, and a market stall whose prices run along a ruler">
</p>

Ask for a page and you get one idea that belongs to your subject, not the layout every generator makes. Most designs are led by a photo, a person, type, data or the product itself. 3D only comes in when it shows something a photo cannot.

```
/handcraft-design a landing page for our tinned fish shop in Lisbon
/handcraft-design a dashboard for the moderators of our Discord bot
/handcraft-design a page for my hair salon, I have photos of the team
/handcraft-design review src/pages/index.astro
/handcraft-design redesign the product page, calmer, with the chair in 3D
```

### What you get

- **65 complete designs.** Working pages, each with its own composition, type, copy and interaction, and a design book that says what to take and what never to do. The picker deals three that fit your brief, led by different things, and skips the ones it used last.
- **Dashboards and software.** Dashboards that state their point as a sentence, with a table behind every chart and controls that change the numbers. Pages for bots, an API, a browser extension and an app, where the first screen is the product working.
- **App screens.** A sidebar that folds to a rail, flyout menus, a phone drawer, tabs, a page tree and settings, in a small kit.
- **Photos used well.** A photo as the whole first screen, a person cut out to stand in front of the name, text in the quiet part of the picture instead of under a dark veil.
- **86 palettes**, **motion** with seven entrances and seven scroll scenes, and **3D** with studio light and a still picture for slow phones.
- **A check against the generated look.** A list of what gives generated pages away, each with something better to do, and a script that finds it in your code. A second script opens your page in Chrome at three widths and tests contrast, overflow and tap targets.
- **Shops.** Product pages, carts and checkouts, with notes for Shopify, WooCommerce and PrestaShop.

**Steering it.** Motion and Depth are two dials from 0 to 3: say "calmer" or "more 3D" at any time. Add a link or a screenshot of something you like and the skill takes the idea from it, never the pictures, text or code.

### The designs

Every design is a whole page for a business that does not exist. Open a folder for its picture, its design book and its code.

<p align="center">
  <img src="assets/design/new.webp" width="100%" alt="The 25 designs led by a photo: a sea pool, a hotel above the fog, a pottery class, a restaurant, a bakery, a coffee roaster, a wedding photographer, a climbing gym, an ice cream parlour, a theatre, a library, a surf school, a sailing school, a barbershop, a vineyard, a bulb grower, a piano school, a vet, an animal shelter, a butcher, a dentist, an architect, a choir, a market stall and a beekeeper">
  <br><sub>Led by a photo.</sub>
</p>

<p align="center">
  <img src="assets/design/tech.webp" width="100%" alt="Twenty designs for data and software: thirteen dashboards for revenue, retention, an error budget, delivery vans, coffee stock, a football match, chat moderation, a sprint, a household budget, a support queue, training runs, a status page and a kitchen rota, then pages for a moderation bot, a levels bot, a support assistant, sprint planning, an API, a browser extension and a plant app">
  <br><sub>Led by data and by software.</sub>
</p>

<p align="center">
  <img src="assets/design/screens.webp" width="100%" alt="The four app screens added in 0.7.0: rapport, a CRM record for a bakery with a stage path, page tabs and activity subtabs; counter, a tea shop back office with the products mega menu open from the top bar; binder, a bike workshop handbook set like a printed manual, with a column of spaces, a page tree and a table of contents; and fieldset, a rowing club's notification settings that start with how many emails and alerts they add up to, beside the week they make">
  <br><sub>App screens: a CRM, menus across the top, two sidebars with a tree, and settings.</sub>
</p>

<details>
<summary><b>All 65 designs</b></summary>
<br>

**Led by a photo** (25)

| Design | Page | Design | Page |
| :-- | :-- | :-- | :-- |
| [**lido**](plugins/handcraft-design/skills/design/designs/lido) | a sea pool, the whole screen is the photo | [**foghorn**](plugins/handcraft-design/skills/design/designs/foghorn) | a bell tower hotel above the fog |
| [**wheel**](plugins/handcraft-design/skills/design/designs/wheel) | a pottery class, cropped to the wheel | [**shade**](plugins/handcraft-design/skills/design/designs/shade) | a restaurant, the name lies on the plank |
| [**crust**](plugins/handcraft-design/skills/design/designs/crust) | a bakery, the name cut from a loaf | [**roast**](plugins/handcraft-design/skills/design/designs/roast) | a coffee roaster, raw and roasted side by side |
| [**contact**](plugins/handcraft-design/skills/design/designs/contact) | a wedding photographer on a contact sheet | [**crimp**](plugins/handcraft-design/skills/design/designs/crimp) | a climbing gym, routes ringed on the real holds |
| [**scoop**](plugins/handcraft-design/skills/design/designs/scoop) | an ice cream parlour with tubs that empty | [**curtain**](plugins/handcraft-design/skills/design/designs/curtain) | a theatre, the curtain parts as you scroll |
| [**quiet**](plugins/handcraft-design/skills/design/designs/quiet) | a library, a walk from the door to your desk | [**swell**](plugins/handcraft-design/skills/design/designs/swell) | a surf school, the tide comes up the sand |
| [**reef**](plugins/handcraft-design/skills/design/designs/reef) | a sailing school, the name on a sail | [**fade**](plugins/handcraft-design/skills/design/designs/fade) | a barbershop, the fade drawn on a head |
| [**vintage**](plugins/handcraft-design/skills/design/designs/vintage) | a vineyard through twelve months | [**bulb**](plugins/handcraft-design/skills/design/designs/bulb) | a bulb grower, tulips against the sky |
| [**scale**](plugins/handcraft-design/skills/design/designs/scale) | a piano school with keys you can hear | [**paw**](plugins/handcraft-design/skills/design/designs/paw) | a vet, the morning list beside a dog |
| [**fetch**](plugins/handcraft-design/skills/design/designs/fetch) | a shelter, prints that sort to your home | [**cleaver**](plugins/handcraft-design/skills/design/designs/cleaver) | a butcher, cut the steak to your thickness |
| [**bite**](plugins/handcraft-design/skills/design/designs/bite) | a dentist, tap the tooth that hurts | [**plan**](plugins/handcraft-design/skills/design/designs/plan) | an architect, measure a facade in metres |
| [**nave**](plugins/handcraft-design/skills/design/designs/nave) | a choir, sing a note and find your part | [**stall**](plugins/handcraft-design/skills/design/designs/stall) | a market stall, prices drop by the hour |
| [**comb**](plugins/handcraft-design/skills/design/designs/comb) | a beekeeper, the comb fills all summer |  |  |

**Led by a person** (5)

| Design | Page | Design | Page |
| :-- | :-- | :-- | :-- |
| [**petal**](plugins/handcraft-design/skills/design/designs/petal) | a florist, her crown is a letter | [**blackbox**](plugins/handcraft-design/skills/design/designs/blackbox) | a dance company, a body in front of type |
| [**heat**](plugins/handcraft-design/skills/design/designs/heat) | a running club with a start test | [**lens**](plugins/handcraft-design/skills/design/designs/lens) | an optician with a magnifier you move |
| [**linework**](plugins/handcraft-design/skills/design/designs/linework) | a tattoo studio, a ring sized on an arm |  | |

**Led by type or drawing** (2)

| Design | Page | Design | Page |
| :-- | :-- | :-- | :-- |
| [**gazette**](plugins/handcraft-design/skills/design/designs/gazette) | a town paper as a front page | [**bluenote**](plugins/handcraft-design/skills/design/designs/bluenote) | a jazz club in cut paper, with sound |

**Led by a working tool** (15)

| Design | Page | Design | Page |
| :-- | :-- | :-- | :-- |
| [**passbook**](plugins/handcraft-design/skills/design/designs/passbook) | a savings account as a paper book | [**cabinet**](plugins/handcraft-design/skills/design/designs/cabinet) | an arcade game that fills the screen |
| [**tollgate**](plugins/handcraft-design/skills/design/designs/tollgate) | a moderation bot, a live channel it guards | [**campfire**](plugins/handcraft-design/skills/design/designs/campfire) | a levels bot, the top members sit by the fire |
| [**relay**](plugins/handcraft-design/skills/design/designs/relay) | a support assistant that shows its sources | [**pacer**](plugins/handcraft-design/skills/design/designs/pacer) | sprint planning, stories stacked in a box |
| [**endpoint**](plugins/handcraft-design/skills/design/designs/endpoint) | an API, build a request and send it | [**calm**](plugins/handcraft-design/skills/design/designs/calm) | a browser extension, drag across before and after |
| [**sprout**](plugins/handcraft-design/skills/design/designs/sprout) | a plant app, a phone that works | [**docket**](plugins/handcraft-design/skills/design/designs/docket) | tasks in a sidebar that folds to a rail |
| [**brief**](plugins/handcraft-design/skills/design/designs/brief) | a project board, cards open in a drawer | [**rapport**](plugins/handcraft-design/skills/design/designs/rapport) | a CRM, one customer with tabs and subtabs |
| [**counter**](plugins/handcraft-design/skills/design/designs/counter) | a shop back office with menus across the top | [**binder**](plugins/handcraft-design/skills/design/designs/binder) | a handbook with two sidebars and a page tree |
| [**fieldset**](plugins/handcraft-design/skills/design/designs/fieldset) | settings that say what they add up to |  |  |

**Led by data** (13)

| Design | Page | Design | Page |
| :-- | :-- | :-- | :-- |
| [**tally**](plugins/handcraft-design/skills/design/designs/tally) | subscription revenue, month by month | [**cohort**](plugins/handcraft-design/skills/design/designs/cohort) | retention as a cohort table |
| [**headroom**](plugins/handcraft-design/skills/design/designs/headroom) | an error budget, days left to spend | [**route**](plugins/handcraft-design/skills/design/designs/route) | a dispatch board with vans on a map |
| [**stockroom**](plugins/handcraft-design/skills/design/designs/stockroom) | coffee stock and when to reorder | [**pitch**](plugins/handcraft-design/skills/design/designs/pitch) | a football match as a shot map |
| [**watchkeep**](plugins/handcraft-design/skills/design/designs/watchkeep) | chat moderation for a bot | [**standup**](plugins/handcraft-design/skills/design/designs/standup) | a sprint burndown and its board |
| [**envelope**](plugins/handcraft-design/skills/design/designs/envelope) | a household budget in envelopes | [**helpdesk**](plugins/handcraft-design/skills/design/designs/helpdesk) | a support queue to share out |
| [**runs**](plugins/handcraft-design/skills/design/designs/runs) | training runs to compare and stop | [**allclear**](plugins/handcraft-design/skills/design/designs/allclear) | a status page, 90 days of uptime |
| [**crew**](plugins/handcraft-design/skills/design/designs/crew) | a kitchen rota as a grid of cards |  |  |

**Led by 3D** (5)

| Design | Page | Design | Page |
| :-- | :-- | :-- | :-- |
| [**tin**](plugins/handcraft-design/skills/design/designs/tin) | a fish tin that opens as you scroll | [**orchard**](plugins/handcraft-design/skills/design/designs/orchard) | apple trees to adopt |
| [**whitecube**](plugins/handcraft-design/skills/design/designs/whitecube) | a gallery room you stand in | [**selvedge**](plugins/handcraft-design/skills/design/designs/selvedge) | cloth that moves in the wind |
| [**mesa**](plugins/handcraft-design/skills/design/designs/mesa) | a house in the dunes at sunset |  |  |

</details>

The photos are free of rights (CC0) and listed with their makers in [PHOTOS.md](plugins/handcraft-design/skills/design/designs/PHOTOS.md). The people in them have nothing to do with the invented businesses.

<p align="center">
  <img src="assets/design/lata.webp" width="100%" alt="A fish tin turns and rolls open while the page scrolls, showing five sardines">
</p>

<p align="center">
  <img src="assets/design/red-house.webp" width="70%" alt="The sun sets over the dunes while the camera moves to a red house">
  <br><sub><a href="plugins/handcraft-design/skills/design/designs/mesa">The red house</a>: scrolling is the evening. The sun sets, the clock runs, and each window on the list lights up.</sub>
</p>

**Try them yourself.** Clone the repository, run `npx serve .` and open `/plugins/handcraft-design/skills/design/designs/tin/`, or any other design folder.

**Good to know.** The scripts need Node 22, and the browser check needs Chrome, Edge or Chromium. The names of the designs you used are kept in `~/.handcraft/design-log.json` so the next page looks different; nothing is sent anywhere, and `HANDCRAFT_LOG=off` switches it off. Fonts come from Google Fonts and three.js from jsDelivr until you host them yourself.

<br>

## Add a skill

Every skill is its own plugin, so installing one never brings in the others. Plugin and skill are both called `handcraft-<skill>`, so its command is `/handcraft-<skill>`.

```
handcraft
├── .claude-plugin/marketplace.json     the collection
├── studio                              scripts that photograph and test the designs
└── plugins
    └── handcraft-design                handcraft-design@handcraft
        ├── .claude-plugin/plugin.json  name, version and description
        └── skills
            └── design                  /handcraft-design
                ├── SKILL.md            the instructions Claude follows
                ├── references          guides it opens when needed
                ├── designs             65 complete pages, each with a design book
                ├── palettes            colour and type for a design of your own
                ├── kit                 styles, motion and 3D to build with
                └── scripts             theme picker and checks
```

1. Make `plugins/handcraft-<skill>/` with `.claude-plugin/plugin.json` (`name` set to `handcraft-<skill>`, `version` to `0.1.0`) and `skills/<skill>/SKILL.md`.
2. Start `SKILL.md` with `name: handcraft-<skill>` and a `description`. The description is what Claude reads to decide when to use the skill, so name the situations it is for. Point to the skill's own files with `${CLAUDE_SKILL_DIR}`.
3. Add the plugin to `marketplace.json`, a row to the [Skills](#skills) table, a section below it, and a line to the [Changelog](#changelog).
4. Raise `version` in its `plugin.json` with each release. People only get your changes when that number goes up.
5. Try it from your local copy before you push: `/plugin marketplace add ./` and `/plugin install handcraft-<skill>@handcraft`.

## Changelog

- **design 0.8.1.** The command is now just `/handcraft-design`.
- **design 0.8.0.** Now its own plugin, `handcraft-design`, so every skill's command starts with `/handcraft`. 13 designs removed, 16 reworked to look less generated.
- **design 0.7.0.** Four app screens: a CRM, menus across the top, two sidebars with a page tree, and settings.
- **design 0.6.0.** Three app screens with a sidebar, a rail and a drawer.
- **design 0.5.0.** Dashboards and pages for software, each one working.
- **design 0.4.0.** 25 designs built around a photo.

## Thanks

The design skill learned from [Hallmark](https://github.com/Nutlope/hallmark) by Hassan El Mghari, which showed that a design skill can be strict. Everything here is written and drawn from scratch. 3D runs on [three.js](https://threejs.org).

## License

[MIT](LICENSE). Use it, change it, share it.
