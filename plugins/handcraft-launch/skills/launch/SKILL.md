---
name: handcraft-launch
description: Gets a finished website ready to go live and checks it - page titles, share pictures, structured data, sitemap, redirects from the old site, 404 page, forms, broken links, speed, cookies and leftovers - and looks up which legal requirements apply. Asks in which country the business is, researches the rules there from official sources only (law texts, regulators, government), compares them with the site and verifies every quote. Use when the user wants to launch, publish or go live, asks what their site or webshop is legally required to have (privacy statement, cookie notice, company details, imprint or Impressum, withdrawal button, accessibility), wants a pre-launch check, moves a site to a new address, or asks why a shared link shows no picture. Not for designing pages or for general legal advice.
argument-hint: "[folder or address of the site | law <site> | share <page> | moved <old site> <new site>]"
---

# Launch

Take a site from finished to live, so that it is found, works for everybody, keeps to the law of its own country, and leaves nobody from the old site stranded. The tools and guides are in `${CLAUDE_SKILL_DIR}`; paths such as `references/…`, `scripts/…` and `kit/…` start there.

## What is in here

- `references/country.md`: how to look up the law: what to ask, whom to believe, how to write it down and how to check that it is right. `references/topics.json` holds the questions. **There are no rules in this skill, only questions.**
- `references/site.md`: everything the checks find, why it matters and what to do.
- `references/golive.md`: redirects, the day itself, and the week after.
- `scripts/check.mjs` goes through the whole site, a folder or a live address. `scripts/visit.mjs` opens it as a visitor who clicks nothing, and lists what is stored and who is called. `scripts/law.mjs` holds the legal research against its sources. `scripts/share.mjs` makes the share picture from `kit/share.html`.

## Which job

| The user wants | Do |
|---|---|
| To go live, "is it ready" | The six steps |
| "What does my site need by law", a cookie, privacy or imprint question | Steps 1 to 4, the law part. Also for one question: ask the country, open the source |
| `share`, "my link shows no picture" | `references/site.md`, Being shared |
| `moved`, a new domain or a new site over an old one | `references/golive.md`, and `check.mjs --old` |
| Only a check, "change nothing" | Steps 1 to 4, then report |

## The six steps

### 1. Ask
**Always ask in which country the business is registered**, also when the site seems to say it. With it: where the customers are and whether they are consumers, what the site does, and how big the business is. `country.md` has the four questions. Ask them together, with your question tool when you have one, and wait: nothing about the law before the answer.

### 2. Look at the site
```bash
node "${CLAUDE_SKILL_DIR}/scripts/check.mjs" <folder or address>
node "${CLAUDE_SKILL_DIR}/scripts/visit.mjs" <folder or address> --out .launch
```
A project that is built (Astro, Next, Vite) is checked on its output folder or on its running address, not on the source. Open the pictures of the first visit. Compare what you see with what the user told you.

### 3. Look up the law
Follow `references/country.md` to the letter. Make the record with `law.mjs --new`, answer every question from pages you opened today, on official sites, with the exact sentence. **Never from memory**, not even what everybody knows. Then compare each rule with the site.

### 4. Check that it is right
```bash
node "${CLAUDE_SKILL_DIR}/scripts/law.mjs" launch/law.json --report launch/law.md
```
Every quote found on its page, two sources per rule, a second reading that tries to prove you wrong, conflicts written down. Not finished while there is a FIX. What stays unclear is `unsure`, and the user hears it.

### 5. Fix
First what breaks the law or loses an order, then what breaks, then the rest. In the project's own way of working. Texts the law asks for are written from facts, with `[CHECK: …]` for what only the user knows. Run both checks again: every FIX gone, every LOOK answered.

### 6. Go live
With `references/golive.md`. The user decides when, and says yes to everything that others will notice. Afterwards the same checks on the real address, and one real order or message from start to end.

Hand over: what was fixed, what only the user can do, the legal report with its links, what is coming and when, and the short list of what needs looking after. Remove `.launch/`; keep `launch/law.json` for next time.

## Always

1. **Ask the country, open the source, quote the sentence.** A rule without a page you opened today is not told.
2. **Official sources only**: the law, the regulator, the government. A cookie tool's blog sells cookie tools.
3. **Say what you do not know.** "I could not confirm this" is worth more than a guess. This is research, not legal advice; a lawyer has the last word.
4. **Less is better than a notice.** Before adding a cookie banner, see whether the cookies can go.
5. **Nothing invented**: no company number, address, retention period or rating that the user did not give.
6. **Nothing irreversible alone**: no publishing, DNS, redirects on a live site or sending to customers without a yes.
7. The site may be private or somebody else's. Put no names or numbers of the user in searches.

## Order of authority

The law → what the user says → the brand and the design → House style → this skill. When the user wants something the law forbids, say it once, clearly, with the source; then it is their decision, but do not build a trick such as a refuse button nobody can find.

## House style

Empty for now. What the user wants at every launch goes here, one line each. Add something only when they ask for it.
