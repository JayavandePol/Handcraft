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
| [**design**](#design) | Designs and builds pages and dashboards that look made by a studio, led by photos, people, type, data, working tools or 3D. | `/design:design` | New |

You can type the command, or just ask for what you need. Claude picks the skill up by itself when your request fits.

## design

<p align="center">
  <img src="assets/design/wall.webp" width="100%" alt="Sixteen of the designs side by side: a sea pool under a giant name, the word Crust cut from a loaf, a woman whose flower crown is the O in Flowers, an ice cream cone held up against pink, the back of a head between the words Back and Sides, a departure board, three tulip fields under one headline, a newspaper front page, a lit theatre curtain, an old man behind a magnifier, a sail with the words Sail by Sunday, a battery in front of a headline, a church nave in a pointed arch, a honeycomb drawn around a beekeeper, a dancer in front of giant letters, and a vegetable stall with price tags">
</p>

Ask for a page and you get one idea that belongs to your subject, instead of the layout every generator makes. Not every page needs 3D: most of the designs are led by a photo, a person, type, data or the product itself, and 3D only comes in when it shows something a photo cannot.

```
/design:design a landing page for our tinned fish shop in Lisbon
/design:design themes for a quiet hotel
/design:design review src/pages/index.astro
/design:design a page for my hair salon, I have photos of the team
/design:design redesign the product page, calmer, with the chair in 3D
/design:design a dashboard for the moderators of our Discord bot
/design:design a landing page for our API, with a request you can try
```

### What is in it

- **78 complete designs.** Working pages, each with its own composition, type, copy and interaction, a design book that says what to take and what never to do, and a picture. The picker deals three that fit your brief, always led by different things, and skips the ones it used last.
- **Dashboards and software.** Seventeen dashboards that state their point as a sentence, with charts you can read without colour, a table behind every chart and controls that change the numbers. Ten pages for software, from bots and APIs to a command line tool and an app, where the first screen is the product working.
- **App screens.** A sidebar that folds to an icon rail, a switcher that flies out of it, a drawer on phones, tabs and subtabs, a tree of pages and menus from a top bar, all in a small kit. Seven designs show it: a task list, a team's week in cards, a project board, a CRM record, a shop back office with a command palette, a handbook with two sidebars and a settings page that saves the right way.
- **Photos used well.** The whole first screen as a photo, a person cut out to stand in front of the name, a photo cropped to its own shape, text in the quiet part instead of under a dark veil, and never over a face.
- **86 palettes.** Colour and type for when you make a design of your own.
- **3D that belongs.** Cans, bottles, boxes, books, letters, cloth, landscapes and more, with studio light and real shadows. Your own models work too. Every 3D scene has a still picture behind it for slow phones.
- **Motion.** Seven ways to enter, seven scroll scenes and two dials, from completely still to cinematic. It respects reduced motion.
- **No generated look.** A list of what gives generated pages away, each with something better to do, and a script that finds it in your code.
- **A second pair of eyes.** Opens your page in Chrome at three widths, photographs it, and tests contrast, overflow, tap targets, empty 3D, missing script and more.
- **Shops.** Product pages, carts and checkouts, with notes for Shopify, WooCommerce and PrestaShop.

### Steering it

- **Two dials.** Motion and Depth both run from 0 to 3. Say "calmer" or "more 3D" at any time.
- **References are optional.** Add a link or a screenshot of something you like, and the skill takes the idea from it, not the pictures, text or code. It contains no real websites itself.

```
/design:design a site for my bakery, calm like https://example.com
```

### The designs

Every design is a whole page for a business that does not exist. Open a folder for its picture, its design book and its code.

<p align="center">
  <img src="assets/design/new.webp" width="100%" alt="The 25 designs added in 0.4.0, each built around a photo: a bakery, a coffee roaster, a wedding photographer, a climbing gym, an ice cream parlour, a theatre, a library, a surf school, a tattoo studio, a sailing school, a barbershop, a vineyard, a bookshop, a bike repair shop, a bulb grower, a piano school, a vet, an animal shelter, a butcher, a dentist, an architect, a choir, a market stall, a shoemaker and a beekeeper">
  <br><sub>New in 0.4.0: 25 designs built around a photo, each with something on it you can use.</sub>
</p>

**Led by a photo** (28)

| Design | Page | Design | Page |
| :-- | :-- | :-- | :-- |
| [**lido**](plugins/design/skills/design/designs/lido) | a sea pool, the whole screen is the photo | [**foghorn**](plugins/design/skills/design/designs/foghorn) | a bell tower hotel above the fog |
| [**wheel**](plugins/design/skills/design/designs/wheel) | a pottery class, cropped to the wheel | [**shade**](plugins/design/skills/design/designs/shade) | a restaurant, the name lies on the plank |
| [**crust**](plugins/design/skills/design/designs/crust) | a bakery, the name cut from a loaf | [**roast**](plugins/design/skills/design/designs/roast) | a coffee roaster, raw and roasted side by side |
| [**contact**](plugins/design/skills/design/designs/contact) | a wedding photographer on a contact sheet | [**crimp**](plugins/design/skills/design/designs/crimp) | a climbing gym, routes ringed on the real holds |
| [**scoop**](plugins/design/skills/design/designs/scoop) | an ice cream parlour with tubs that empty | [**curtain**](plugins/design/skills/design/designs/curtain) | a theatre, the curtain parts as you scroll |
| [**quiet**](plugins/design/skills/design/designs/quiet) | a library, a walk from the door to your desk | [**swell**](plugins/design/skills/design/designs/swell) | a surf school, the tide comes up the sand |
| [**reef**](plugins/design/skills/design/designs/reef) | a sailing school, the name on a sail | [**fade**](plugins/design/skills/design/designs/fade) | a barbershop, the fade drawn on a head |
| [**vintage**](plugins/design/skills/design/designs/vintage) | a vineyard through twelve months | [**margin**](plugins/design/skills/design/designs/margin) | a second-hand bookshop with notes in the margin |
| [**spoke**](plugins/design/skills/design/designs/spoke) | a bike repair shop with a repair slip | [**bulb**](plugins/design/skills/design/designs/bulb) | a bulb grower, three tulip fields |
| [**scale**](plugins/design/skills/design/designs/scale) | a piano school with keys you can hear | [**paw**](plugins/design/skills/design/designs/paw) | a vet, the morning list beside a dog |
| [**fetch**](plugins/design/skills/design/designs/fetch) | a shelter, prints that sort to your home | [**cleaver**](plugins/design/skills/design/designs/cleaver) | a butcher, cut the steak to your thickness |
| [**bite**](plugins/design/skills/design/designs/bite) | a dentist, tap the tooth that hurts | [**plan**](plugins/design/skills/design/designs/plan) | an architect, measure a facade in metres |
| [**nave**](plugins/design/skills/design/designs/nave) | a choir, sing a note and find your part | [**stall**](plugins/design/skills/design/designs/stall) | a market stall, prices drop by the hour |
| [**last**](plugins/design/skills/design/designs/last) | a shoemaker, a loupe over worn boots | [**comb**](plugins/design/skills/design/designs/comb) | a beekeeper, the comb fills all summer |

**Led by a person** (5)

| Design | Page | Design | Page |
| :-- | :-- | :-- | :-- |
| [**petal**](plugins/design/skills/design/designs/petal) | a florist, her crown is a letter | [**blackbox**](plugins/design/skills/design/designs/blackbox) | a dance company, a body in front of type |
| [**heat**](plugins/design/skills/design/designs/heat) | a running club with a start test | [**lens**](plugins/design/skills/design/designs/lens) | an optician with a magnifier you move |
| [**linework**](plugins/design/skills/design/designs/linework) | a tattoo studio, a ring sized on an arm |  | |

**Led by type or drawing** (3)

| Design | Page | Design | Page |
| :-- | :-- | :-- | :-- |
| [**gazette**](plugins/design/skills/design/designs/gazette) | a town paper as a front page | [**bluenote**](plugins/design/skills/design/designs/bluenote) | a jazz club in cut paper, with sound |
| [**assay**](plugins/design/skills/design/designs/assay) | test results you can read |  | |

**Led by a working tool** (19)

| Design | Page | Design | Page |
| :-- | :-- | :-- | :-- |
| [**flightdeck**](plugins/design/skills/design/designs/flightdeck) | a yard planner on a departure board | [**passbook**](plugins/design/skills/design/designs/passbook) | a savings account as a paper book |
| [**cabinet**](plugins/design/skills/design/designs/cabinet) | an arcade game that fills the screen | [**switchboard**](plugins/design/skills/design/designs/switchboard) | automation with cables you pull |
| [**tollgate**](plugins/design/skills/design/designs/tollgate) | a moderation bot, a live channel it guards | [**campfire**](plugins/design/skills/design/designs/campfire) | a levels bot with slash commands you type |
| [**relay**](plugins/design/skills/design/designs/relay) | a support assistant that shows its sources | [**pacer**](plugins/design/skills/design/designs/pacer) | sprint planning, stories stacked in a box |
| [**endpoint**](plugins/design/skills/design/designs/endpoint) | an API, build a request and send it | [**sweep**](plugins/design/skills/design/designs/sweep) | a command line tool in a terminal you type in |
| [**calm**](plugins/design/skills/design/designs/calm) | a browser extension, drag across before and after | [**splice**](plugins/design/skills/design/designs/splice) | a diff library with a live playground |
| [**sprout**](plugins/design/skills/design/designs/sprout) | a plant app, a phone that works | [**docket**](plugins/design/skills/design/designs/docket) | tasks in a sidebar that folds to a rail |
| [**brief**](plugins/design/skills/design/designs/brief) | a project board, cards open in a drawer | [**rapport**](plugins/design/skills/design/designs/rapport) | a CRM, one customer with tabs and subtabs |
| [**counter**](plugins/design/skills/design/designs/counter) | a shop back office with menus across the top | [**binder**](plugins/design/skills/design/designs/binder) | a handbook with two sidebars and a page tree |
| [**fieldset**](plugins/design/skills/design/designs/fieldset) | settings that say what they add up to |  |  |

<p align="center">
  <img src="assets/design/tech.webp" width="100%" alt="The 25 designs added in 0.5.0: fifteen dashboards for revenue, retention, an error budget, live readers, delivery vans, coffee stock, home energy, a greenhouse, a football match, chat moderation, a sprint, a household budget, air quality, a support queue and training runs, then pages for a moderation bot, a levels bot, a support assistant, sprint planning, an API, a command line tool, a browser extension, a diff library, a plant app and a status page">
  <br><sub>New in 0.5.0: 15 dashboards and 10 pages for software, each one working.</sub>
</p>

**Led by data** (17)

| Design | Page | Design | Page |
| :-- | :-- | :-- | :-- |
| [**tally**](plugins/design/skills/design/designs/tally) | subscription revenue, month by month | [**cohort**](plugins/design/skills/design/designs/cohort) | retention as a cohort table |
| [**headroom**](plugins/design/skills/design/designs/headroom) | an error budget, days left to spend | [**newsroom**](plugins/design/skills/design/designs/newsroom) | who is reading right now |
| [**route**](plugins/design/skills/design/designs/route) | a dispatch board with vans on a map | [**stockroom**](plugins/design/skills/design/designs/stockroom) | coffee stock and when to reorder |
| [**meter**](plugins/design/skills/design/designs/meter) | where the power came from today | [**glasshouse**](plugins/design/skills/design/designs/glasshouse) | tomorrow's greenhouse climate |
| [**pitch**](plugins/design/skills/design/designs/pitch) | a football match as a shot map | [**watchkeep**](plugins/design/skills/design/designs/watchkeep) | chat moderation for a bot |
| [**standup**](plugins/design/skills/design/designs/standup) | a sprint burndown and its board | [**envelope**](plugins/design/skills/design/designs/envelope) | a household budget in envelopes |
| [**smog**](plugins/design/skills/design/designs/smog) | a city's air, with levers to test | [**helpdesk**](plugins/design/skills/design/designs/helpdesk) | a support queue to share out |
| [**runs**](plugins/design/skills/design/designs/runs) | training runs to compare and stop | [**allclear**](plugins/design/skills/design/designs/allclear) | a status page, 90 days of uptime |
| [**crew**](plugins/design/skills/design/designs/crew) | a kitchen rota as a grid of cards |  |  |

<p align="center">
  <img src="assets/design/apps.webp" width="100%" alt="The three app screens added in 0.6.0: docket, a dark task list with a sidebar and status filters; crew, a dark grid of cards about one kitchen's week with the kitchen switcher flown out of an icon rail; and brief, a light project board with a card open in a drawer beside it">
  <br><sub>New in 0.6.0: three app screens with a sidebar, a rail and a drawer.</sub>
</p>

<p align="center">
  <img src="assets/design/screens.webp" width="100%" alt="The four app screens added in 0.7.0: rapport, a CRM record for a bakery with a stage path, page tabs and activity subtabs; counter, a tea shop back office with the products mega menu open from the top bar; binder, a bike workshop handbook with a column of spaces, a page tree and a table of contents; and fieldset, a rowing club's notification settings that start with how many emails and alerts they add up to">
  <br><sub>New in 0.7.0: a CRM, top navigation, two sidebars with a tree, and settings.</sub>
</p>

**Led by 3D** (6)

| Design | Page | Design | Page |
| :-- | :-- | :-- | :-- |
| [**tin**](plugins/design/skills/design/designs/tin) | a fish tin that opens as you scroll | [**reactor**](plugins/design/skills/design/designs/reactor) | a battery in a steel box |
| [**orchard**](plugins/design/skills/design/designs/orchard) | apple trees to adopt | [**whitecube**](plugins/design/skills/design/designs/whitecube) | a gallery room you stand in |
| [**selvedge**](plugins/design/skills/design/designs/selvedge) | cloth that moves in the wind | [**mesa**](plugins/design/skills/design/designs/mesa) | a house in the dunes at sunset |

The photos are free of rights (CC0) and listed with their makers in [PHOTOS.md](plugins/design/skills/design/designs/PHOTOS.md). The people in them have nothing to do with the invented businesses.

### In motion

<p align="center">
  <img src="assets/design/lata.webp" width="100%" alt="A fish tin turns and rolls open while the page scrolls, showing five sardines">
</p>

| [Kabel](plugins/design/skills/design/designs/switchboard) | [The red house](plugins/design/skills/design/designs/mesa) |
| :-- | :-- |
| <img src="assets/design/patchbay.webp" alt="Cables are dragged from one hole to another on a patch board"> | <img src="assets/design/red-house.webp" alt="The sun sets over the dunes while the camera moves to a red house"> |
| A software tool whose front page is the product. The cables hang, swing and work with the keyboard. No canvas, only SVG. | Scrolling is the evening. The sun sets, the clock runs, and each window on the list lights up. |

**Try them yourself.** Clone the repository, run `npx serve .` in it and open `/plugins/design/skills/design/designs/tin/`, or any other design folder.

### Good to know

- The scripts need Node 22. The browser check also needs Chrome, Edge or Chromium. Nothing else has to be installed.
- The names of the designs you used are kept in `~/.handcraft/design-log.json`, so that the next page looks different. Nothing is sent anywhere. Set `HANDCRAFT_LOG=off` to switch it off.
- Fonts come from Google Fonts and three.js from jsDelivr, until you host them yourself.
- If you have another design skill installed, Claude may choose that one. Use the command to be sure.

## How it fits together

Every skill is its own plugin, so installing one never brings in the others.

```
handcraft
├── .claude-plugin
│   └── marketplace.json         the list of everything you can install
├── studio                       scripts that photograph and test the designs
└── plugins
    └── design
        ├── .claude-plugin
        │   └── plugin.json      name, version and description
        └── skills
            └── design
                ├── SKILL.md     the instructions Claude follows
                ├── references   guides it opens when needed
                ├── designs      78 complete pages, each with a design book
                ├── palettes     colour and type for a design of your own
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
