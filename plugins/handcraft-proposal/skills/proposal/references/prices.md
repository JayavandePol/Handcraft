# The price list

Once, about ten minutes, and after that every proposal is calculated from it. It stands in `clients/prices.json`, outside the folders of the clients.

## Ask

In three rounds. Is there an old quote, invoice or price page? Read that first, and let them correct it.

1. **Who sends it**: name of the business and the person, address, mail, phone, company number, VAT number, logo.
2. **What it costs**: the things they sell most, each with a price; the rate per hour; what comes back every month or year. Without VAT or with?
3. **How it goes**: how long a proposal is valid, how many rounds of changes, when they are paid and within how many days, their own terms as a file.

Do they not know a price? Then do not invent one. Help them count: how many hours did the last one take, truly, with the talks and the changes? Times their rate, plus what they paid others. That is the lowest price at which they do not lose money.

## The file

```json
{
  "you": { "name": "Studio Wren", "person": "Wren Adeyemi", "street": "40 Petal Street", "place": "Bristol BS1 4XX",
           "email": "", "phone": "", "company": "KvK 12345678", "vat": "NL…", "logo": "../brand/logo/wordmark.svg" },
  "currency": "EUR", "locale": "nl-NL", "prices": "excl", "vat": 21, "hour": 85,
  "items": [
    { "id": "site", "name": "Website, up to five pages", "price": 1650, "about": "Phone first, texts included" },
    { "id": "text", "name": "Writing texts", "per": "hour" },
    { "id": "care", "name": "Looking after it", "price": 45, "per": "month", "about": "Updates and a weekly check" }
  ],
  "terms": {
    "valid": 30, "rounds": 2, "within": 14,
    "pay": [ { "part": 40, "when": "When we start" }, { "part": 60, "when": "When it is live" } ],
    "text": ["Everything we make is yours once it has been paid."], "file": "terms-2027.pdf"
  }
}
```

- **`prices`**: are the amounts here `excl` or `incl` VAT? The proposal shows a business the price without, a consumer the price with.
- **`per`**: once (nothing filled in), hour, piece, month, year. An item per hour without a price takes `hour`.
- **`vat`**: the percentage. An item with another rate has its own `vat`. No VAT, because of a scheme for small businesses or something else? `"vat": 0` and in `vatNote` the sentence that belongs there; ask the user for it, or look it up at the tax office of their country.
- **More languages**: every `name`, `about`, `when` and line in `text` may be `{ "en": "…", "nl": "…" }`.
- **`about`**: what is in it, in one line. It stands under the name in the proposal.
- **`"extra": false`** under `terms` leaves out the sentence about work on top at the rate per hour.
- `terms.text` is what the user wants to have in every proposal, and nothing you made up.

Then:
```bash
node "${CLAUDE_SKILL_DIR}/scripts/proposal.mjs" prices clients/prices.json
```
Show the list once more, and ask whether it is right. Put `clients/` in `.gitignore` when the repository is public or shared, after asking.

Prices change. Has the list not been touched for a year? Mention it, once.
