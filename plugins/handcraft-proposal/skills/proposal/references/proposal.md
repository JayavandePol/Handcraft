# The proposal

`proposal.json` holds it, `make` designs it.

```json
{
  "client": { "name": "Low Tide", "person": "Ellen Tregear", "place": "Polzeath", "consumer": false },
  "lang": "en", "address": "informal", "number": "2027-004", "date": "2027-01-08", "size": "full",
  "title": "Lessons that book themselves while you are in the water",
  "situation": ["Two or three short paragraphs."],
  "quote": { "say": "I was standing in the sea with my phone ringing on the beach.", "by": "Ellen, in our first conversation" },
  "change": [ { "now": "Call to ask whether there is a place", "then": "See the places at once" } ],
  "plan":  [ { "what": "Booking and paying", "get": "What they have or can do, in one or two sentences.", "line": 2, "covers": ["Book and pay for a lesson"] } ],
  "price": [ { "item": "start" }, { "item": "text", "n": 8 }, { "name": "Sign on the van", "price": 240, "why": "Quote of the sign maker, 5 January" } ],
  "discount": { "name": "Discount", "amount": 150, "why": "Because we do both sites at once" },
  "running": [ { "item": "care" } ], "extras": [ { "item": "voucher" } ],
  "time":  [ { "when": "Early February", "what": "You see the design, on your own phone" } ],
  "not":   ["Printed flyers"], "need": [ { "what": "Your prices for 2027", "when": "Before 25 January" } ],
  "say": "", "look": { "colours": ["#e4572e", "#2f7f79"], "type": "book" }, "approved": ""
}
```

- **`line`**: which line of the price this part belongs to, counted from 0. It gets the same colour, so that they see what they pay for.
- **`covers`**: the things from `must` in the brief that this part takes care of, word for word. The script says what was forgotten.
- **`why`** with a price that is not on the list: for the user, it does not go into the proposal. The `why` of a discount does.
- **`address`**: Dutch has `formal` (u) and `plural` (jullie), and otherwise je. German has `informal` (ihr), and otherwise Sie. This changes only the fixed sentences; your own have to fit.
- **`type`**: `plain` or `book`, after the letters on their site.
- **`until`**: a date, when it is not the number of days from the price list. **`pay`**: other parts to pay, for this one only.
- **`size`**: `short` for a small job. Everything on two pages. A quote of six pages for a card looks as if they pay for the quote.
- Another language than English, Dutch or German: `labels`, with the keys of `WORDS.en` in `words.mjs`.

## Part by part

**The title** is what they have when it is finished, in their world. "Lessons that book themselves while you are in the water." Not "Proposal for a new website", which is about you. Under 60 characters is best.

**What you told us** shows that you listened. What they do, what goes wrong, what that costs them in time, sleep or customers. Only what they said or what you saw. No flattery, no history of their company, nothing about you. If they nod three times here, the price is read differently.

**The quote** is the sentence with which they said it best. Not polished. None? Leave it out.

**Now and then**: three to five lines from the day of somebody who works there or buys there. No features. "Paid before they arrive", not "iDEAL integration".

**What we make**: three to six parts. `what` is the thing, `get` what they can do with it. A word they do not use at the counter does not belong here.

**The price** follows straight after that, without an introduction or an apology. Each line is something they would recognise; "project management" is not, it goes into the others. The bands are as tall as their share of the price, on the cover too, with a least height so that a small one can still be read.

**Extras**: two or three. Good without them, nicer with them, and to be decided on without a meeting. Something they need for it to work is not an extra: that goes into the price. Can they do it later as well? Then say that.

**Running costs** stand apart and on the page with the yes, so that nobody finds out in the second month.

**Not included**: what this client might think is in it. Look at `not` in the brief. "Taking photos. We can recommend somebody" is better than only "photos".

**What we need from you** has a date behind each. Late texts are why most projects are late; here it is friendly, afterwards it is a reproach.

**When**: at most six moments at which something happens that they notice. Dates only when the user can keep them. Does everything depend on when they say yes? Then "Two weeks after your yes".

**The yes**: the fixed sentences are fine. `say` replaces them when the user wants something of their own.

## About money

- **Above the budget?** Say it in one sentence in "What you told us", and why. Or make it smaller, and put the rest under the extras. Never silently above it.
- **A discount** has a reason that is true. No reason, no discount: take something out.
- **Something unsure**, such as an old system nobody has seen? A small first step with a fixed price, and after that the rest. Not a high price just in case, without a word about it.
- **Hours** only when the user charges hours. Otherwise the client buys a result, and starts counting.

## The mail

Four or five lines, from the user, with the PDF:

> Hi Ellen,
>
> Here is the proposal: the site with booking and paying, live on 15 April. £3,620 without VAT.
>
> I put the vouchers beside it as an extra, you can decide on those later.
>
> Is it right like this? Then a reply with "yes" is enough. I will call you on Thursday if that is all right.

The price stands in the mail. Who hides it in the attachment, makes people nervous.

## Before it goes

1. Could another studio put its name on it? Then it says too little.
2. Is it about them on page 2 and not about you?
3. Do you find the price within ten seconds?
4. Does it say what they do not get, and what they have to do themselves?
5. Is it clear how to say yes?
6. Are the name, the amounts, the dates and the VAT right? Read them aloud.
