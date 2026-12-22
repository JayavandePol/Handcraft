# The law, looked up

This skill holds no law. Rules for websites change every year and differ per country, so what you remember is a guess, however sure it feels. Everything you tell the user comes from a page you opened today.

## 1. Ask first, always

Even when the address, the language or a phone number seems to give it away: a Dutch site can belong to a Belgian company. Put what the site suggests first in the list, as a suggestion. Ask in one go:

1. **In which country is your business registered?** This decides most of it.
2. **Where are your customers, and are they consumers, businesses or both?** Every country sold to counts, not every country that can open the site.
3. **What does the site do?** Several answers: sell goods, sell services or bookings, subscriptions, accounts, newsletter, visitor statistics or advertising pixels, a chatbot or generated pictures, only information.
4. **How big is the business?** Legal form, number of people, and roughly the turnover. Exemptions hang on it. Say why you ask.

`check.mjs` and `visit.mjs` show what the site really does. When that differs from the answers (they say "no cookies" and there are nine), say so and use what you saw. Ask about the trade when it may have rules of its own: health, food, alcohol, finance, law, building, travel, childcare, games of chance.

In a federal country ask for the state or province as well (United States, Canada, Australia; Germany for some trades).

Then make the record:

```bash
node "${CLAUDE_SKILL_DIR}/scripts/law.mjs" --new --country NL --sells NL,BE --out launch/law.json
```

Fill in `facts` and `language` (the user's: `en`, `nl` or `de` for the headings of the report; write the rules in the user's language whatever it is).

## 2. Look it up

The record has a question for every subject, from `topics.json`. For each one, search and then **open the page**. A search result or its summary is a pointer, never a source.

Who you may believe, in this order:

| | Who | For |
|---|---|---|
| 1 | The text of the law, in its current version | What the rule is, from when, who is exempt |
| 2 | The regulator or ministry that enforces it | What it means in practice, what they check |
| 3 | The government's own help for businesses, chambers of commerce | Finding out which laws matter at all |
| never | Law firm blogs, makers of cookie tools and privacy generators, forums, news, other shops, your own memory | At most a hint of what to search for |

Search in the country's own language, with the site limited to official ones, for example `site:acm.nl herroepingsrecht webwinkel`. Add the year. Look for "in force since", "amended", "repealed", and for the version of the law that is valid today.

**Where to start.** Doors, not answers:

| | Help for businesses | Privacy and cookies | Consumers | The law |
|---|---|---|---|---|
| EU, for all its members | europa.eu/youreurope | edpb.europa.eu | commission.europa.eu | eur-lex.europa.eu |
| NL | ondernemersplein.kvk.nl, business.gov.nl | autoriteitpersoonsgegevens.nl | acm.nl | wetten.overheid.nl |
| BE | economie.fgov.be | gegevensbeschermingsautoriteit.be | economie.fgov.be | ejustice.just.fgov.be |
| DE | the ihk.de of the region | bfdi.bund.de, datenschutzkonferenz-online.de | bmjv.de | gesetze-im-internet.de |
| FR | entreprendre.service-public.gouv.fr | cnil.fr | economie.gouv.fr/dgccrf | legifrance.gouv.fr |
| AT | wko.at | dsb.gv.at | sozialministerium.gv.at | ris.bka.gv.at |
| IE | gov.ie, citizensinformation.ie | dataprotection.ie | ccpc.ie | irishstatutebook.ie |
| UK | gov.uk | ico.org.uk | gov.uk/cma | legislation.gov.uk |
| US | ftc.gov/business-guidance, ada.gov | the attorney general of each state | ftc.gov | ecfr.gov, and the state's own code |

Any other country: find the government's portal for businesses, the data protection authority, the consumer authority and the official law database, and check that each really is the authority (linked from the government's own site). When `law.mjs` does not know a site, write in `why_trusted` how you know.

In the EU, look at both layers. A regulation holds everywhere as it is written. A directive holds through the national law, which may add to it, so quote the national law.

## 3. Write down what you found

One entry in `rules` per rule; more entries with the same `topic` are fine. A rule for a country that is sold to gets `"topic": "abroad"` and its `"country"`.

```json
{
  "topic": "identity", "name": "company details", "applies": "yes",
  "because": "Every registered business with a website",
  "rule": "One plain sentence: what the site must have, and where.",
  "law": "the article, as the law calls it", "from": "2020-01-31",
  "sources": [
    { "kind": "law", "title": "…", "url": "https://…", "quote": "The exact sentence, copied, in the language of the page.", "opened": "2026-01-31" },
    { "kind": "authority", "title": "…", "url": "https://…", "quote": "…", "opened": "2026-01-31" }
  ],
  "conflict": "", "site": { "status": "missing", "where": "/contact", "todo": "What to change, in one sentence." }
}
```

- `applies`: `yes`, `no` (with the reason; an exemption needs a source too) or `unsure`. **Unsure is a good answer.** A confident wrong one costs the user money.
- `quote`: copied letter by letter, long enough to carry the rule. `[…]` where you leave something out. Never written from memory or translated.
- `from`: when it starts. A date ahead puts it under Coming.
- `opened`: today, and only when you opened that page yourself.
- `site`: compared with the real pages. `ok`, `fix`, `missing` or `ask`.

## 4. Check that it is right

Three passes, in this order. None may be skipped.

**The sources still say it.** The script opens each page again and looks for your sentence:

```bash
node "${CLAUDE_SKILL_DIR}/scripts/law.mjs" launch/law.json --report launch/law.md
```

A FIX "not on the page" means that the quote is not exact, or the page changed. Read it again; never bend the quote until it passes. Some law databases show a script nothing: open those with your own web tool and compare the sentence yourself.

**A second reading.** Now try to prove yourself wrong. Go through every `yes` and every `no` with an exemption, open the law again and ask:

1. Does this sentence say what I wrote, or did I add something?
2. Is this the version of today? Has it been amended, postponed or repealed since?
3. Who is exempt, and is this user? Check the size, the legal form, consumers or businesses, goods or services.
4. Do the two sources agree, also on the date? Authorities make slips too, and leave old pages online. **The law decides**; write the difference in `conflict`.
5. Does the rule really concern the website, or something else the business does?

When you can start a second agent and the user agrees, give it only the rules and the addresses, not your reasoning, and let it answer these five. Write in `second_reading` the date and what changed because of it. "Nothing changed" on a long list usually means it was not read.

**The site really does it.** After the fixes, run `check.mjs` and `visit.mjs` again and look at the pages. A privacy statement that says "no cookies" on a site that sets three is worse than none.

## 5. Tell the user

`launch/law.md` is the report. In your message: what has to change on the site, most serious first, each with its rule in one sentence and the link; what only they can answer; what is coming, with the date. Then, plainly:

- this is research and not legal advice; name the one or two points where a lawyer or the authority itself is worth a call,
- what you could not confirm,
- when to do it again: before every big change, and at the latest at the first date under Coming.

## Texts the law asks for

A privacy statement, terms or company details may be written here, from facts only: what `visit.mjs` saw, what the forms ask, which companies get the data, what the user told you. With handcraft-writing installed, use it. Gaps are `[CHECK: …]`, and `check.mjs` will not let them go live.

- Use the model texts that authorities publish (a model withdrawal form, a fixed notice) word for word. The law often requires exactly that text.
- Never copy another company's statement, and do not promise what nobody will do ("we delete your data after 30 days").
- Terms of sale carry real risk. Offer a draft for a lawyer, or point to the trade association's model terms.
- Do not add a cookie notice to a site that needs none.
