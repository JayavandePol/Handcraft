<p align="center">
  <img src="assets/banner.svg" alt="handcraft" width="100%">
</p>

<p align="center">
  <strong>Claude Code skills that make the work look and read like someone cared.</strong><br>
  15 skills for websites, texts, brands, emails, slides, video, print and safer code. Free and open source.
</p>

<p align="center">
  <a href="https://github.com/JayavandePol/Handcraft/stargazers"><img src="https://img.shields.io/github/stars/JayavandePol/Handcraft?style=flat-square" alt="GitHub stars"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" alt="MIT license"></a>
</p>

<p align="center">
  <a href="#try-it-in-a-minute">Try it</a> &nbsp;·&nbsp;
  <a href="#skills">Skills</a> &nbsp;·&nbsp;
  <a href="#install">Install</a> &nbsp;·&nbsp;
  <a href="#add-a-skill">Add a skill</a> &nbsp;·&nbsp;
  <a href="#changelog">Changelog</a>
</p>

<p align="center">
  <img src="assets/design/wall.webp" width="100%" alt="Sixteen page designs made with handcraft-design, side by side">
</p>

## Try it in a minute

In Claude Code:

```
/plugin marketplace add JayavandePol/Handcraft
/plugin install handcraft-design@handcraft
```

Then ask:

```
/handcraft-design a landing page for our tinned fish shop in Lisbon
```

Like what comes out? A star helps other people find it.

## Skills

| Skill | Install | Command | What it does |
| :-- | :-- | :-- | :-- |
| [**design**](#design) | `handcraft-design@handcraft` | `/handcraft-design` | Designs and builds pages, dashboards and app screens that look made by a studio, up to premium pages that scroll like a short film. |
| [**writing**](#writing) | `handcraft-writing@handcraft` | `/handcraft-writing` | Writes texts that sound like a person wrote them, in Dutch, English or German, from a LinkedIn post to a report. |
| [**brand**](#brand) | `handcraft-brand@handcraft` | `/handcraft-brand` | Makes a brand from the one true thing about a business: name, logo files, colours, type, voice and a brand book. |
| [**email**](#email) | `handcraft-email@handcraft` | `/handcraft-email` | Designs and builds HTML emails that hold up in Outlook, Gmail and Apple Mail, in light and dark. |
| [**launch**](#launch) | `handcraft-launch@handcraft` | `/handcraft-launch` | Gets a finished site ready to go live, and looks up in official sources what it must have by law in your country. |
| [**review**](#review) | `handcraft-review@handcraft` | `/handcraft-review` | Looks at a website as a stranger would and makes a designed PDF: what is good, and the five fixes that matter most, with proof. |
| [**slides**](#slides) | `handcraft-slides@handcraft` | `/handcraft-slides` | Makes a presentation as a PowerPoint file you can edit: pitch, talk, report or workshop, in eight complete styles or your own brand. |
| [**motion**](#motion) | `handcraft-motion@handcraft` | `/handcraft-motion` | Makes short films: videos for social media and ads, product films, a logo that moves and loops for a website, as real video files. |
| [**compare**](#compare) | `handcraft-compare@handcraft` | `/handcraft-compare` | Lays a business next to its competitors: who says what, what it costs, how they look, what nobody says. A designed PDF, and a file the other skills read. |
| [**care**](#care) | `handcraft-care@handcraft` | `/handcraft-care setup` | Looks after sites that are live: does it open, what changed, what broke, what got old. Tells you only when something is wrong, and makes the month report. |
| [**print**](#print) | `handcraft-print@handcraft` | `/handcraft-print` | Designs cards, flyers, folders, posters, quotes and other print work, in your style or after references, and makes the files for the printer. |
| [**intake**](#intake) | `handcraft-intake@handcraft` | `/handcraft-intake` | Interviews you about a new job, a few questions at a time, and writes a brief that says what is known, what is a guess and what still has to be asked. |
| [**proposal**](#proposal) | `handcraft-proposal@handcraft` | `/handcraft-proposal` | Makes a proposal as a designed PDF in the colours of the client, with sums from your own price list that you approve first. |
| [**speed**](#speed) | `handcraft-speed@handcraft` | `/handcraft-speed` | Makes a slow site fast: measures on a slow phone, shows one plan, fixes it after your yes, and proves that nothing else changed. |
| [**secure**](#secure) | `handcraft-secure@handcraft` | `/handcraft-secure` | Writes code that is safer from the first line, and gives code you have a light check. Not a full audit. |

They work alone and better together: brand writes a `brand/` folder with `tokens.css` and `voice.md`, and design, writing and email pick it up by themselves. Type `/handcraft` to see the ones you have, or just ask for what you need: Claude picks the right skill when your request fits.

<br>

## Install

Add the collection once:

```
/plugin marketplace add JayavandePol/Handcraft
```

Then install the skills you want, each on its own:

```
/plugin install handcraft-design@handcraft
/plugin install handcraft-writing@handcraft
/plugin install handcraft-brand@handcraft
/plugin install handcraft-email@handcraft
/plugin install handcraft-launch@handcraft
/plugin install handcraft-review@handcraft
/plugin install handcraft-slides@handcraft
/plugin install handcraft-motion@handcraft
/plugin install handcraft-compare@handcraft
/plugin install handcraft-care@handcraft
/plugin install handcraft-print@handcraft
/plugin install handcraft-intake@handcraft
/plugin install handcraft-proposal@handcraft
/plugin install handcraft-speed@handcraft
/plugin install handcraft-secure@handcraft
```

Get updates with `/plugin marketplace update handcraft`.

> [!NOTE]
> Installed `design@handcraft` before 0.8.0? Remove it with `/plugin uninstall design@handcraft` and install `handcraft-design@handcraft` instead. The skill is the same; its command is now `/handcraft-design`.
>
> `handcraft-premium-design` is part of `handcraft-design` since 0.9.0. Run `/plugin marketplace update handcraft` and `/plugin install handcraft-design@handcraft`; that replaces the old one. Is it still in your list? Remove it with `/plugin uninstall handcraft-premium-design@handcraft`.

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
/handcraft-design a premium launch page for our cold brew in four flavours, no pictures yet
/handcraft-design review src/pages/index.astro
/handcraft-design redesign the product page, calmer, with the chair in 3D
```

### What you get

- **68 complete designs.** Working pages, each with its own composition, type, copy and interaction, and a design book that says what to take and what never to do. The picker deals three that fit your brief, led by different things, and skips the ones it used last.
- **Dashboards and software.** Dashboards that state their point as a sentence, with a table behind every chart and controls that change the numbers. Pages for bots, an API, a browser extension and an app, where the first screen is the product working.
- **App screens.** A sidebar that folds to a rail, flyout menus, a phone drawer, tabs, a page tree and settings, in a small kit.
- **Photos used well.** A photo as the whole first screen, a person cut out to stand in front of the name, text in the quiet part of the picture instead of under a dark veil.
- **Premium pages, directed shot by shot.** Ask for something premium or cinematic and the skill takes longer over one idea: a shot list, full-screen pictures, very large type, few words, and scroll as the timeline. The wheel stays yours, and there is a complete page for reduced motion and for a browser without scripts.
- **Pictures when there are none.** `studio.py` is a small photo studio on top of Blender: sets, materials, light and lens from a short script. The guide also says when only a real photo will do.
- **86 palettes**, **motion** with seven entrances and seven scroll scenes, and **3D** with studio light and a still picture for slow phones.
- **A check against the generated look.** A list of what gives generated pages away, each with something better to do, and a script that finds it in your code. A second script opens your page in Chrome at four widths, photographs every stop, and tests overflow, tap targets and the contrast of text on the pixels behind it.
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

<p align="center">
  <img src="assets/design/directed.webp" width="100%" alt="Three designs. Morrow: a room at dusk with a lit globe lamp, a glass mushroom lamp and a red hanging shade. Glou: a can of cold tea in a room that is orange from wall to floor. Cleat: a marina from above as a wooden scale model, with boats waiting for a berth">
  <br><sub>Directed pages: one evening in one room, a walk through rooms of one colour, and a harbour you can use.</sub>
</p>

<details>
<summary><b>All 68 designs</b></summary>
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

**Directed pages** (3)

| Design | Page | Design | Page |
| :-- | :-- | :-- | :-- |
| [**morrow**](plugins/handcraft-design/skills/design/designs/morrow) | lamps: scroll through one evening, then switch them | [**glou**](plugins/handcraft-design/skills/design/designs/glou) | cold tea in four rooms of one colour |
| [**cleat**](plugins/handcraft-design/skills/design/designs/cleat) | harbour software, moor the boats yourself |  |  |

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

**Good to know.** The scripts need Node 22, and the browser check needs Chrome, Edge or Chromium. The names of the designs you used are kept in `~/.handcraft/design-log.json` so the next page looks different; nothing is sent anywhere, and `HANDCRAFT_LOG=off` switches it off. Fonts come from Google Fonts and three.js from jsDelivr until you host them yourself. The photo studio is optional and needs Python 3.13 and about 400 MB for Blender; everything in the pictures of the three directed pages is rendered, and their scene files are included.

<br>

## writing

Texts for anything that gets read, in Dutch, English or German: LinkedIn and Instagram posts, website pages, product texts, flyers and brochures, newsletters, emails, reports, press releases, bios and job ads. Written from the facts you give, in your voice, and checked for the habits that give generated text away.

```
/handcraft-writing a LinkedIn post about our new bread oven, here are my notes: …
/handcraft-writing the about page for a two-person law firm in Utrecht, formal, u
/handcraft-writing review this caption, does it sound like ChatGPT?
/handcraft-writing voice anna, here are five posts I wrote myself
/handcraft-writing ein Instagram-Post für unser Café in Köln, per du
/handcraft-writing clean draft.txt
```

<table>
<tr><th>Before</th><th>After</th></tr>
<tr><td valign="top">In de snel veranderende wereld van bakken is kwaliteit cruciaal. 🚀 Wij tillen brood naar een hoger niveau — snel, eenvoudig en betrouwbaar. Het geheim? Passie! Kortom: klaar om te proeven?</td><td valign="top">Vorige week stond er om kwart over zeven al een rij voor de deur. Niet voor het brood, bleek later, maar voor de krentenbollen die we op dinsdag bakken. Nu bakken we er zes platen. En nog zijn ze om negen uur op.</td></tr>
</table>

### What you get

- **The tells, in three languages.** Some two hundred words, phrases and habits of generated text in English, Dutch and German, from "delve", "naadloos" and "nahtlos" to "aan het eind van de dag" and "Sinn machen", the em dash habit, "not X but Y", lists of three and the question that answers itself. Each comes with what to do instead.
- **Every form.** What LinkedIn cuts after three lines, what a flyer can say in four seconds, how a report starts with its conclusion, what a press release may never invent.
- **Your voice, kept.** Give it texts you wrote yourself, or answer six questions, and it writes a voice card that every later text follows. Cards live in `~/.handcraft/voices/`.
- **Dutch that reads as Dutch, German as German.** Compounds as one word, je or u and du or Sie kept, quotes, numbers and dates the local way, no English underneath.
- **A check and a clean.** `check.mjs` reports the tells, the rhythm, leftovers such as "I hope this helps" and `[Name]`, and what a platform will show wrongly. `clean.mjs` removes what nobody sees: zero-width characters, odd spaces, look-alike letters from other alphabets and maths "bold". It leaves emoji whole.
- **Invents nothing.** Missing facts are marked `[CHECK: …]` and listed, never filled with a plausible number or a made-up quote.

<br>

## brand

<p align="center">
  <img src="assets/brand/book.webp" width="100%" alt="A brand book for an invented bakery: the name Bakkerij Mol set large in a high-contrast serif on a warm grey page, with the sentence 'bread from grain we mill ourselves', next to the logo on grey paper, on black, in cornflower blue, and the M as a square mark">
</p>

A brand built on the one true thing about a business, not on "modern, clean, trustworthy". It asks what makes this business different, writes that down as one sentence, and makes every part from it.

```
/handcraft-brand a bakery that mills its own flour in the windmill behind the shop
/handcraft-brand name a bike repair shop that fixes bikes on the pavement while you wait
/handcraft-brand logo for "Tannin", a tea shop in Utrecht
/handcraft-brand review our current logo and colours
```

### What you get

- **A brief** with the brand sentence, the personality in traits with what each does *not* mean, and what is off limits.
- **Names**, when needed, in kinds (from the craft, a place, a person, a metaphor), tested on sound, spelling and meaning. It says plainly what it cannot check: domain, trade register and trademark, and where you can.
- **A wordmark as real SVG outlines.** `wordmark.mjs` sets your name in any Google Font or `.ttf`, with the font's own kerning, and writes every letter as its own path, ready for the one touch that makes it yours. A sheet compares fonts side by side.
- **Colours that are tested.** `palette.mjs` checks every pair for contrast, catches the generated palettes (indigo and cyan, cream and terracotta, black and neon), and writes `tokens.css` with the names handcraft-design reads.
- **Icons the browsers ask for.** `export.mjs` makes favicon.ico, the app icons and PNGs of the logo with the browser you already have.
- **A one-page brand book** in the brand's own type and colours, with the logo on every ground, the colours, the type, the voice and the picture rules.
- Fonts are cached in `~/.handcraft/fonts`.

<br>

## email

<p align="center">
  <img src="assets/email/emails.webp" width="100%" alt="Two example emails. A Dutch bakery newsletter on a computer and on a phone in dark mode, with a blue button 'Bestel voor zaterdag'. An English order confirmation from a tea shop on a computer and a phone, with the items, the total and the delivery day">
</p>

Emails that say one thing to one reader, and hold together in every inbox. Outlook on Windows draws email with Word, Gmail strips what it does not know and every phone has its own dark mode; the kit has the hard parts done.

```
/handcraft-email our December newsletter, three items, Mailchimp
/handcraft-email the order confirmation for our Shopify shop
/handcraft-email a password reset for our Laravel app
/handcraft-email fix newsletter.html, it breaks in Outlook
```

### What you get

- **A kit that works**: Outlook-only tables that keep the width, a button that is clickable in Word, two columns that stack on phones without media queries, a preheader that does not leak, and dark mode for Apple Mail and Outlook.
- **Every kind of email**, from a password reset to a newsletter, with what goes first, the one action, and what must never be in it.
- **A check before sending.** `check.mjs` finds what breaks (flexbox, SVG, relative image paths, missing widths and alt text, Gmail's 102 KB limit), what hurts readers (tiny text, centred paragraphs, vague links) and what the law asks of marketing email (unsubscribe, address).
- **Pictures as the reader sees it.** `look.mjs` photographs the email on a desktop, on a phone, in dark mode and with images blocked, and reports text that disappears in the dark.
- **A plain-text version** from `text.mjs`, and the merge tags for Mailchimp, Klaviyo, Brevo, MailerLite, Shopify, WooCommerce and Laravel.

<br>

## launch

Everything between a finished site and a live one: it is found, a shared link shows a picture, every form arrives, the old addresses still work, and it has what the law in your country asks for.

```
/handcraft-launch is my site ready? it is in ./dist
/handcraft-launch what does my webshop need by law
/handcraft-launch moved oldname.nl newname.nl
/handcraft-launch share the home page, WhatsApp shows no picture
```

### What you get

- **Your country, asked first.** Where the business is registered, who buys, what the site does and how big you are, because the rules hang on all four.
- **The law, looked up instead of remembered.** The skill holds no rules, only questions: company details, privacy, cookies, prices, ordering, returns, guarantee, accessibility, reviews, your trade, and what is coming. It answers them for you on the day itself, from law texts, regulators and government sites.
- **Every quote checked.** Each rule needs the exact sentence from two official pages. `law.mjs` opens those pages again and looks for the sentence. Then a second reading tries to prove the first one wrong. What cannot be confirmed is reported as open.
- **A check of the whole site.** `check.mjs` reads every page, from a folder or a live address: titles, share pictures, structured data, sitemap, links, forms, forgotten filler text, the 404 page. Give it the old site's addresses and it follows every redirect.
- **What a visitor gives away.** `visit.mjs` opens the site, clicks nothing, and lists the cookies and the companies that were called anyway.
- **A plan for the day itself**: redirects, DNS without losing your mail, a way back, and what to look at in the week after. Nothing goes live without your yes.

**Good to know.** This is research, not legal advice, and it says so in the report. The checks need Node 22, and Chrome, Edge or Chromium for the visit and the share picture. Some law sites refuse scripts; Claude then reads the page itself and the report says so.

<br>

## review

Give it an address and get a report somebody can act on. Not forty remarks and a score, but what has to stay and the five things to fix first, in order.

<p align="center">
  <img src="assets/review/report.webp" width="100%" alt="Four pages of a review of an invented barber's website: a cover that says Walk in, sit down in twenty minutes, nobody can find that; a page with what is good and five fixes in order; and two fixes with the website's own screen, circled in red pencil">
</p>

```
/handcraft-review example.com
/handcraft-review example.com client
/handcraft-review ./dist maker
/handcraft-review example.com /prices /contact
```

### What you get

- **A designed PDF.** The site's own screens with red pencil around what matters, and one page per fix: what we see, what it does to a visitor, what to do, how much work it is and who can do it.
- **Four subjects**: design and first impression, whether it brings customers, the texts, and technique.
- **What no page shows.** Whether Google may come in and the pages in the sitemap work, whether every way of typing the address works, and whether mail arrives while strangers cannot send it in your name (MX, SPF, DMARC, DKIM). It gets its own page in the report, in plain words, with links to MXToolbox and internet.nl to check it yourself.
- **Written for whoever reads it.** It asks first: the owner, a possible client you want to win, or a designer or developer. That changes the words, the depth and the ending.
- **Proof for every remark.** `visit.mjs` opens the site on a phone and a large screen, and once more on a slow phone. It measures weight, speed, contrast, buttons, forms and links. `report.mjs` refuses a quote that is not on the site, a mark on something that is not there, and a number without a source.
- **The new sentence, not only the remark.** Where a text is weak, the report shows a finished one beside it.

**Good to know.** It clicks nothing, sends nothing and accepts no cookies, so it is safe on somebody else's site. It cannot see behind a login or into your visitor figures, and says so. DNS is asked at Google's or Cloudflare's public service, so that service sees which domain is looked up. Blacklists are looked up only with your own key for the MXToolbox API (`MXTOOLBOX_API_KEY`). Needs Node 22 and Chrome, Edge or Chromium. The report's headings come in English, Dutch and German; other languages are translated on the spot. The barber above does not exist.

<br>

## slides

A presentation is a story somebody tells to get something decided. This skill finds the story first, shows it to you as one sentence per slide, and makes the slides after your yes.

<p align="center">
  <img src="assets/slides/styles.webp" width="100%" alt="Twelve slides from eight deck styles: a red poster for a running club, a green account book for a vineyard, a dark stage with a yellow lamp for a dancer, cut paper shapes for a swimming pool, a report, a tulip year book, index cards for a baking course and station signs for a sailing school">
</p>

```
/handcraft-slides pitch for our second bakery, ten minutes, for the bank
/handcraft-slides report.docx report
/handcraft-slides old-deck.pptx make this a talk of twenty minutes
/handcraft-slides workshop baking bread, half a day, eight people
```

### What you get

- **A real PowerPoint file.** Every text, chart and table can be changed. Charts have their numbers inside, colours and fonts belong to the theme, and *New slide* gives the same look.
- **Four kinds of presentation**: a pitch, a talk on a stage, a report that is read without a speaker, a workshop or lesson. Each has its own order, text size and number of words.
- **Outline first.** It asks who listens and what they have to decide, then shows the whole story in the chat. Nothing is built before you agree.
- **Eight complete styles** that share no composition: `placard`, `ledger`, `spotlight`, `cutout`, `dossier`, `almanac`, `index` and `wayfinding`. A `brand/` folder in your project gives them your colours and fonts.
- **Speaker notes** with what you say, so it does not have to stand on the slide.
- **A check on every slide**: does the text fit, can you read it from the back, is it too much, does a figure have a source, do bars start at zero, is the last slide more than "Thank you".

**Good to know.** The styles use free fonts. They come along in a folder and have to be installed on the computer that shows the slides; with `--safe` it uses fonts every computer already has. Tested against the official file format, LibreOffice and python-pptx, not yet in PowerPoint or Keynote itself. Needs Node 22 and Chrome, Edge or Chromium. The companies and figures in the pictures do not exist.

<br>

## motion

A short film is one idea that needs time to be told. This skill looks for something your subject really does (a clock turns, a wave rolls, a cursor clicks), shows you the storyboard in words, and makes the video after your yes.

<p align="center">
  <img src="assets/motion/films.webp" width="100%" alt="Five short films playing side by side: a library film where a clock hand wipes in the next hour, a surf school with photos rolling in like waves, an ice cream cone in front of large words, a tour of an app for bike repairs, and seven dots that become a logo">
</p>

```
/handcraft-motion a reel for our autumn sale, no photos yet
/handcraft-motion clips/ thirty seconds of the new kitchen, on our own song
/handcraft-motion logo.svg make it move, transparent, for the start of our videos
/handcraft-motion a quiet loop for the top of our website
```

### What you get

- **Four kinds of film**: a video for social media or an ad, a product or app film, a logo that moves, and a loop for a website without a visible seam.
- **It works with what you have.** Only words, photos, clips from your phone, a logo, or nothing yet. It asks every time.
- **It always asks about the sound**: silent, your own music with the cuts on the beat, or simple sound made by code that nobody owns.
- **Storyboard first.** Scene by scene in the chat: the seconds, what you see, the words, what you hear. Nothing is made before you agree.
- **Real files in the right size**: mp4 for Reels, TikTok, Shorts, the feed and YouTube, webm and mp4 with a still picture for a site, gif, and a transparent mov, webm and png for a logo.
- **A check on every film**: is there time to read it, is the text large enough, does the app cover it, is there enough contrast, does it flash too often, does the loop jump.

**Good to know.** The safe areas for Reels and TikTok are a guide: the apps change them, so hold an advertisement against the template of the platform itself. The skill sees pictures but hears nothing, so listen once before you post. The clips it was tested with were made from photos, not filmed. Needs Node 22, Chrome, Edge or Chromium, and ffmpeg. The companies in the films do not exist.

<br>

## compare

See your street the way a customer does. Who says what, who asks what, who looks like whom, and which place is still free.

<p align="center">
  <img src="assets/compare/report.webp" width="100%" alt="Four pages of a comparison of invented bicycle shops: a cover with five phones in a row, four of them green; a table of who says what; how they look, with their colours below; and one place to stand out: the one that comes to get your bike">
</p>

```
/handcraft-compare
/handcraft-compare example.com
/handcraft-compare example.com competitor-one.com competitor-two.com
```

### What you get

- **The right others.** It looks the way your customers look, makes a list with a reason for each, and visits nobody before you say yes.
- **Everything side by side**: promises and texts, offer and prices, colours, letters and pictures, speed and technique. On a phone and a large screen.
- **What others say about them**: reviews, search results and social media, each with its source and date.
- **What everybody says, and what nobody says.** The first is counted, the second is looked up on every page.
- **Advice as you like it.** One choice with first steps, three directions, or only the facts. It advises nothing that nobody at the business confirmed.
- **For you, a client or a possible client**, with or without the names of the others. Quick with up to ten, or thorough with three to five.
- **A `market.md`** that design, writing and brand read, so that they choose something else on purpose.

**Good to know.** It opens a handful of public pages per site, as a visitor. It has no account, fills in nothing and does not go around a wall; a site it cannot see stays out. "Not found" means: not on the pages that were opened. The PDF is for a decision, not for publishing: naming others in advertising has its own rules. Headings come in English, Dutch and German. Needs Node 22 and Chrome, Edge or Chromium. The shops above do not exist.

<br>

## care

A site is never finished. Texts get old, a form falls out after an update, a domain runs out. Care walks past, tries the door, and tells you only when something is wrong.

<p align="center">
  <img src="assets/care/report.webp" width="100%" alt="The two pages of a month report for an invented bakery: a strip with the days on which somebody looked, one of them red; what came up and whether it is solved; two pieces of advice; what changed, with a picture before and after; and three small charts">
</p>

```
/handcraft-care setup
/handcraft-care check
/handcraft-care status
/handcraft-care report bakery 2026-11
```

### What you get

- **A setup that asks**: which sites, how it runs, how often, what to watch, which report, and what it may look at. Your own sites and those of clients, each with its own file.
- **It runs where you want**: a scheduled task in Claude, in the app on your computer, on GitHub, or only when you ask.
- **Does everything work?** The site, the links and pictures, the forms, the words that may never go missing, the certificate, the domain, the sitemap and the mail.
- **Has something changed?** Texts, prices, pages and pictures, before and after. Loud when it could be a break-in: another bank account, strange words, many new pages at once.
- **Speed and Google**: heavier or slower than before, hidden from Google, and your own visitor numbers if you want.
- **What got old**: the holiday that is over, the offer of last month, "coming soon" since spring.
- **No false alarm.** It tries three times, checks its own connection first, and says "not seen" when it could not look. What you call fine stays quiet.
- **A report for the client**, of a month or a year: two pages, with a mail. It says "open 5 of the 6 times we looked", never "100% available".

**Good to know.** It only reports, and changes nothing on a site. Between two checks nobody looks: a shop that has to be open every minute needs a service for that as well. It sees that a form is there, not that it arrives. Keep the folder in a private repository of its own. In the cloud your sites have to be allowed in the network settings; the setup lists them. Messages come in English, Dutch and German. Needs Node 22, and Chrome, Edge or Chromium for a full check. The bakery above does not exist.

<br>

## print

Paper cannot be updated. Print asks first, looks up what your printer wants, designs, and checks everything a printer would call you about.

<p align="center">
  <img src="assets/print/styles.webp" width="100%" alt="The six styles that come with the skill, each as a poster, with folders and business cards under them: a bicycle wheel on yellow, a sailing boat in the mist, a staircase as a working drawing, a runner with large red letters, cut-paper flowers on pink, and a house as a road sign">
</p>

```
/handcraft-print a business card for my bakery
/handcraft-print a trifold, in the style of these photos
/handcraft-print style
```

### What you get

- **Questions first**: who prints it, which style, how close to your references, one design or three, which pictures, and whether your text may be changed.
- **Your style.** Give photos, PDFs or a website. It measures the colours, letters and empty space, and makes its own design from that. Save a style once and use it every time.
- **Six ready-made styles**, each with a card, a trifold, a poster or flyer, and a quote.
- **All the usual things**: cards, letterheads, envelopes, vouchers, stickers, flyers, folders with the right panel widths, booklets, menus, posters up to A0, banners, quotes, price lists and reports. Or your own size.
- **A file for the printer**: CMYK for coated or uncoated paper, bleed, cut size, crop marks if they want them, your own ink values, letters embedded.
- **A file for yourself**: nine cards on a sheet with cutting lines, or a booklet in the order for folding.
- **A file you can change**: open it in the browser, click a text, type, save. It warns when something no longer fits.
- **Checks**: text too near the cut or a fold, colour without bleed, blurry pictures, letters too small, weak contrast, also on a photograph, colours that do not exist in ink, too much ink, and QR codes that are too small.

**Good to know.** The colours it shows are a calculation; for a large run, ask the printer for a proof. It does not certify PDF/X, and does not make layers for foil, lamination or cut-out shapes. It never takes over somebody else's logo, picture or text, and never orders or sends anything. Needs Node 22, and Chrome, Edge or Chromium. The businesses in the examples do not exist.

<br>

## intake

A good first conversation about a new job. Claude asks, you answer for your client, and at the end there is a brief from which somebody can start.

```
/handcraft-intake a surf school that wants a new website
/handcraft-intake example.com
```

### What you get

- **Questions that fit the job**: websites and shops, brands and print, apps, and texts, film and campaigns. Three or four at a time, with answers to choose from. What stands on their site or in your notes is not asked again.
- **It asks on.** "Modern", "more customers" and "as soon as possible" are not answers yet. How many now, how many would be good? What happens on that day?
- **Who said it.** The brief keeps apart what the client said, what you know, what is a guess and what nobody knows yet.
- **What it is not.** Three lists: on the first day, later, and not included. Plus the risks, each with what to do about it.
- **A short mail** with the questions left for the client, for you to send.

**Good to know.** Everything stays in a folder `clients/` in your project; keep that out of a public repository. The script needs Node 22. Headings come in English, Dutch and German.

<br>

## proposal

They want to know three things: did you understand me, what do I get, what does it cost. In that order, and in their own colours.

<p align="center">
  <img src="assets/proposal/pages.webp" width="100%" alt="Pages of three proposals for invented clients: a surf school in orange, green and sand, a notary in dark blue and bronze, and a birth card in yellow. The price is drawn as coloured bands, each as tall as its share of the total, and the same bands stand on the cover">
</p>

```
/handcraft-proposal prices
/handcraft-proposal low tide
```

### What you get

- **Your price list, once.** Rates, packages, terms and details in one private file. After that every proposal is calculated from it, with VAT, discounts and parts to pay, in whole cents.
- **You approve the numbers.** It shows them first. If one changes after your yes, there is no PDF until you have seen it again.
- **The colours of the client**, taken from their site or logo and made readable. The price is drawn in them: each part is a band as tall as its share, on the cover too.
- **One clear price** and a few extras they can tick. Running costs apart, so that nobody finds out in the second month.
- **What is not included, and what you need from them**, each with a date.
- **A page to say yes**: a place to sign, and a button that writes the mail.
- **Two pages for a small job**, six for a larger one. In English, Dutch (je, jullie or u) and German (Sie or ihr).
- **Checks**: a quote the client never said, a price that is not on your list, something from the brief that was forgotten, a total above their budget, a number used twice.

**Good to know.** It continues from the brief of `handcraft-intake`, and works without one. It is not legal advice, the terms are your own, and it never sends anything. Needs Node 22, and Chrome, Edge or Chromium. The businesses in the examples do not exist.

<br>

## speed

Stand next to somebody with an old phone and a poor connection, and count how long they wait. Then take away what makes them wait.

<p align="center">
  <img src="assets/speed/film.webp" width="100%" alt="Two rows of telephones, one picture every two seconds. Before: the photo of a swimming surfer fills in slowly and is complete after 13.6 seconds. After: the same page is there within 2 seconds">
</p>

```
/handcraft-speed ./dist
/handcraft-speed example.com / /shop /contact
```

### What you get

- **Why it is slow**, in order: what holds up the first screen, pictures larger than a phone can show, scripts, letters, the server, a page that jumps.
- **What a chat window or tracker really costs.** It loads the page with and without it, in turns, and shows the difference. Whether it goes is up to you.
- **One plan, one yes.** Then it fixes everything in the code: light WebP pictures in the right sizes, loading order, scripts and letters.
- **Proof.** It measures again and holds before and after next to each other: times, look, texts, links, buttons, forms and what Google reads. "Faster" only when it is clear, and it says so when it is not.
- **For code in a folder** (HTML, Astro, Next, Nuxt, Vite, Laravel), **WordPress** and **Shopify**. For Wix, Squarespace, Webflow and other sites without code: steps you can follow yourself.

**Good to know.** The times come from one simulated phone and are there to compare with each other; what real visitors get stands in Search Console. It sends nothing, orders nothing and accepts no cookies. Work on a copy of a live WordPress site or Shopify theme. Needs Node 22, and Chrome, Edge or Chromium. The surf school above does not exist, and was made slow on purpose.

<br>

## secure

Build it safe the first time, so the audit later has less to find.

```
/handcraft-secure a Next.js dashboard where customers manage their mailboxes through DirectAdmin
/handcraft-secure check app/api
```

### What you get

- **Rules while writing**, for Next.js and TypeScript, Laravel, Symfony, PHP, WordPress, Shopify, Supabase, Firebase, Docker, AI features, APIs and DirectAdmin frontends, plus error handling and GDPR.
- **Validation on the server** that decides, and in the browser only for comfort. A permission check on every action.
- **Careful packages:** versions checked, lock file, a waiting time for new releases.
- **A light check** of code you have, with file, line and the smallest fix.

**Good to know.** It lowers the risk and proves nothing. For a real audit use Cloudflare's [security-audit skill](https://github.com/cloudflare/security-audit-skill); several rules here are rewritten from it (MIT).

<br>

## Add a skill

Every skill is its own plugin, so installing one never brings in the others. Plugin and skill are both called `handcraft-<skill>`, so its command is `/handcraft-<skill>`.

```
handcraft
├── .claude-plugin/marketplace.json     the collection
├── studio                              scripts that photograph and test the designs
└── plugins
    ├── handcraft-writing               handcraft-writing@handcraft
    ├── handcraft-brand                 handcraft-brand@handcraft
    ├── handcraft-email                 handcraft-email@handcraft
    ├── handcraft-launch                handcraft-launch@handcraft
    ├── handcraft-review                handcraft-review@handcraft
    ├── handcraft-slides                handcraft-slides@handcraft
    ├── handcraft-motion                handcraft-motion@handcraft
    ├── handcraft-compare               handcraft-compare@handcraft
    ├── handcraft-care                  handcraft-care@handcraft
    ├── handcraft-print                 handcraft-print@handcraft
    ├── handcraft-intake                handcraft-intake@handcraft
    ├── handcraft-proposal              handcraft-proposal@handcraft
    ├── handcraft-speed                 handcraft-speed@handcraft
    ├── handcraft-secure                handcraft-secure@handcraft
    └── handcraft-design                handcraft-design@handcraft
        ├── .claude-plugin/plugin.json  name, version and description
        └── skills
            └── design                  /handcraft-design
                ├── SKILL.md            the instructions Claude follows
                ├── references          guides it opens when needed
                ├── designs             68 complete pages, each with a design book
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

- **secure 0.1.0.** A new skill with security rules for writing code, and a light check of code you have.
- **speed 0.1.0.** A new skill that makes a slow site fast: it measures on a slow phone, tries the page without a suspect, fixes the code after one yes, and proves that the look, texts, links and forms are still the same.
- **proposal 0.1.0.** A new skill that makes proposals in the colours of the client, with every sum from your own price list and approved by you first.
- **intake 0.1.0.** A new skill that interviews you about a new job and writes the brief. proposal continues from it.
- **print 0.1.0.** A new skill for paper and PDF: business cards, letterheads, flyers, folders, booklets, posters, signs and quotes. In your own saved style, after references, or in one of six ready-made styles. Makes a press PDF in four inks with bleed, a PDF to print at home, one to mail, and a file in which you change the texts yourself.
- **care 0.1.0.** A new skill that looks after websites that are live, your own and those of clients. It starts with a setup, runs in Claude, on your computer or on GitHub, only reports, and makes the report of the month. review 0.2.1 no longer calls a sitemap in order wrong when robots.txt does not name it.
- **compare 0.1.0.** A new skill that puts a business next to its competitors and shows where it can stand out. design 0.9.2, writing 0.2.1 and brand 0.1.1 read its `market.md`, so that they choose something else than the others.
- **review 0.2.0.** It now also looks at what no page shows: the sitemap and robots.txt, https and www, the domain name (DNS), and whether mail arrives and nobody else can send it in your name (MX, SPF, DMARC, DKIM).
- **motion 0.1.0.** A new skill that makes short films: for social media and ads, product and app films, moving logos and website loops. It always asks which material you have and what it should sound like.
- **slides 0.1.0.** A new skill that makes editable PowerPoint presentations: it agrees on the story first, then builds it in one of eight complete deck styles or in your own brand.
- **review 0.1.0.** A new skill that reviews a website and makes a PDF report with marked screenshots, for the owner, a possible client or a developer.
- **design 0.9.1.** All 68 designs went through the stricter browser check. Titles over photos are easier to read, and nothing runs off a 320 pixel phone. The check itself gives fewer false alarms.
- **design 0.9.0.** premium-design is now part of design: its three designs, its scroll kit, its photo studio and its stricter browser check. One command for everything, `/handcraft-design`.
- **launch 0.1.0.** A new skill that checks a whole site before it goes live, asks your country and looks up the legal requirements in official sources.
- **premium-design 0.1.0.** A new skill for cinematic brand and product pages, with three designs, a scroll kit and a Blender studio.
- **writing 0.2.0.** German, next to Dutch and English: the tells, the conventions, du or Sie.
- **writing 0.1.0, brand 0.1.0, email 0.1.0.** Three new skills. design 0.8.2 reads the `brand/` folder that brand makes.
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
