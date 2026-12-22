# compare.json, the PDF and market.md

## Before the visit

```json
{
  "lang": "nl",
  "reader": "client",
  "depth": "thorough",
  "advice": "choice",
  "names": true,
  "approved": "2026-03-14",
  "place": "Tilburg",
  "us": { "name": "Fietsenmakerij Lok", "address": "https://…" },
  "others": [
    { "id": "pronk", "name": "Pronk Rijwielen", "address": "https://…", "why": "Same street, same customers" }
  ]
}
```

`reader`: me, client, prospect. `depth`: quick, thorough. `advice`: choice, directions, facts. `us` is `null` without a business to compare with, and has no `address` when there is no site yet. An `id` is small letters. Per site also possible: `"pages": ["/prices"]` for the pages that matter, `"hide": ".popup"` for what covers the picture. `place` keeps the name of the town out of the list of shared words.

## After the visit

```json
{
  "title": "Four repair shops, one green sentence.",
  "short": [ { "what": "They all say the same", "why": "Three of the four promise personal advice. So do you." } ],
  "claims": [
    { "claim": "Ready on a fixed day", "words": ["tomorrow", "same day"],
      "who": { "spaak": { "quote": "Brought today, ready tomorrow" }, "us": { "told": true } } }
  ],
  "offer": [
    { "what": "Small service", "who": { "pronk": { "price": "€ 49", "quote": "Small service € 49", "note": "without parts" }, "velo": { "text": "call for a price" } } }
  ],
  "looks": { "same": "…", "different": "…" },
  "each": { "pronk": { "promise": { "quote": "…" }, "gist": "…", "forWhom": "…", "strong": ["…"], "leaves": ["…"] } },
  "outside": {
    "search": [ { "query": "…", "date": "2026-03-14", "by": "web search, from the US", "list": [ { "id": "pronk", "title": "…" }, { "name": "A directory" } ] } ],
    "reviews": [ { "id": "pronk", "where": "Google", "url": "https://…", "date": "2026-03-14", "score": "4.6", "count": 212, "praise": ["…"], "complaint": ["…"] } ],
    "social": [ { "id": "spaak", "where": "Instagram", "url": "https://…", "date": "2026-03-14", "often": "every week", "what": "…" } ]
  },
  "unsaid": [ { "what": "We pick up your bike", "words": ["pick up", "collect"], "why": "…", "true": "the owner, 14 March" } ],
  "choice": { "title": "…", "why": "…", "say": "…", "now": "their sentence of today, word for word", "true": "the owner, 14 March", "steps": [ { "when": "This week", "what": "…" } ] },
  "directions": [ { "title": "…", "say": "…", "why": "…", "fit": "…", "cost": "…" } ],
  "sources": [], "by": { "name": "…", "contact": "…" }, "next": "…"
}
```

- `quote` is on their page, letter for letter. The script looks it up.
- `price` needs the `quote` it stands in, with the same amount.
- `words` are looked up on every page that was opened: a `*` stands for the rest of a word (`"collect*"`). For `unsaid` a hit is a FIX: somebody does say it.
- `true`: who confirmed it. `told`: the user said it, it is not on the site yet.
- `short`: two to four things to remember. `each`: needed for every one in a thorough comparison, with at least one thing they do well.
- `choice` or `directions`, or neither, as `advice` says.
- Leave out what you do not have. A page without content is not made.
- Headings exist in English, Dutch and German. Another language: put the same keys in `"labels"`; the English set is at the top of `report.mjs`.

## For each reader

- **The user**: short, direct, also what is uncomfortable about their own site.
- **A client**: the conclusion first, their own strong points clearly in it. Nothing to feel ashamed of.
- **A possible client**: they did not ask. Kind, no fear, no "you are losing customers". `by` with name and contact, `next` with one offer.

## With or without names

`"names": false`: the others are called Business A, B and C. Pictures become blocks, quotes, addresses and scores stay out, and `gist` replaces a promise. The script looks whether a name slipped through. It cannot see a description that gives them away: "the shop next to the station" is a name too. Prices stay in; in a small town they can give somebody away. Tell the user.

**`market.md` always has the names.** It is for the user's own project. Do not send it along with a report without names, and do not put it in a public repository.

## Not for publishing

The report is for a decision, not for a website or an ad. Comparing with a named competitor in advertising is allowed in the EU only under conditions that all have to be met, among them: not misleading, comparing the same kind of thing objectively and verifiably, and not running anybody down: [Directive 2006/114/EC, article 4](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=celex:32006L0114). Other countries have their own rules. Does the user want to publish a comparison? Say this, and that somebody who knows the law should look at it.
