# The report

`review.json` holds the findings, `report.mjs` makes the PDF. The script refuses what is not on the site: a mark or a quoted sentence is looked up in what `visit.mjs` brought back.

## The file

```json
{
  "lang": "nl", "reader": "owner", "site": "Name of the business",
  "by": { "name": "", "contact": "", "logo": "brand/logo/wordmark.svg" },
  "verdict": "One sentence, under 90 characters, that the reader repeats to somebody else.",
  "good":  [ { "what": "Real photos", "why": "One or two sentences." } ],
  "fixes": [ {
    "title": "What to do, as an order", "subject": "design | customers | texts | technique",
    "see": "What is there now.", "effect": "What a visitor does or misses because of it.",
    "do": ["One step", "Another"], "effort": "small | medium | large", "who": "You, or whoever built the site",
    "text": { "now": "a sentence exactly as on the site", "better": "a finished replacement" },
    "shot": { "page": "home", "width": 390, "first": true, "marks": [ { "on": "words from the page, or #12", "say": "a few words" } ] },
    "measured": "how it was measured, when that needs saying"
  } ],
  "rest": [ { "subject": "technique", "what": "", "do": "" } ],
  "next": { "title": "", "text": "", "steps": [ { "when": "This week", "what": "" } ] },
  "sources": ["15%: name of the study, year, address"]
}
```

- Every fix has one proof. A `shot` when there is something to see. `"search": { "page": "home", "title": "", "description": "" }` shows how Google lists the page now, beside your title (under 60 characters) and description. `"domain": { "check": "dmarc", "better": "v=DMARC1; p=none; rua=mailto:…" }` prints a setting: the name and what is there now come from `domain.json`, only `better` is yours, and it may be left out. `"number": "6.2 s"` prints a measurement large, with `measured` for how.
- `by`, `text`, `measured`, `rest`, `next.text` and `sources` are only there when there is something to say.
- `page` is a name from `site.json`, `width` is 390 or 1440. `first: true` shows the screen before scrolling, cookie notice included. `from: 1200` starts the picture at that height, `whole: true` keeps a large screen whole instead of coming closer.
- `on` takes the smallest thing that contains those words. A picture, an empty field or a button without words: its number from `site.json`, `"#12"`.
- At most three marks in one picture. The letters are drawn for you.
- With `domain.json` beside `site.json` the report gets a page "Address, Google and mail" by itself: every check in plain words, with good, can be better, not right or could not see. For a `maker` the values are added.
- Headings exist in English, Dutch and German. Another language: copy the keys of `WORDS.en` from `report.mjs` into `"labels"`, translated.
- The report takes the colours and type of whoever sends it: `--brand brand/tokens.css`. Never those of the site under review.

## Three readers

**`owner`**: has a business and no time. Everyday words, no measurement without its meaning: not "contrast 2.1:1" but "grey letters on a photo, unreadable in the sun". Who can do it matters: say when they can do it themselves today.

**`client`**: did not ask for this. Be a guest: start with what is truly good, say nothing about taste, nothing about whoever made it. Everything useful is in the report itself, also when they never write back. `next.text` is one offer in two or three sentences: what you would do first, what they get, how to answer. No deadline, no fear, no "you are losing customers every day". A price only when the user gives it.

**`maker`**: wants to start. Every fix has the place (`#hero .lead`, the template, the setting), the value now and the value it should be. The table with measurements is added. In `do`, order the steps as they would do them.

Two readers at once? Make two reports from the same visit.

## Writing it

- **The verdict** is about the business, not about the website: "Your best work is on page four." Not: "The website has potential."
- **A title is an order**: "Put the price beside the button", not "Prices" or "Improve price communication".
- **`effect` is behaviour**: what somebody does, asks, misses or leaves. "This hurts trust" is not behaviour. "She calls a rival who does show the price" is a guess; write what is sure: "She cannot see what it costs without calling".
- **A number needs a source.** What `visit.mjs` measured is fine. A percentage from an article only with its name and address in `sources`, opened today. "This costs you 30% of your orders" is never true.
- **`better` is finished**: it can go on the site today, in the site's own language and tone, with only facts that are on the site. Missing a fact? `[your price]`.
- **Say what you could not see**: the shop behind a login, the order after payment, the figures. Ask for them in `next`.
- With handcraft-writing installed, run its check over the text.
