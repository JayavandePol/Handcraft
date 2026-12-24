# The brief

`brief.json` keeps the answers, `brief.md` is what people read. Change the first, make the second again.

```json
{
  "client": "Low Tide", "lang": "en", "date": "2026-12-24", "jobs": ["website"], "site": "https://…",
  "summary": "A site on which beginners book a surf lesson themselves, so that nobody has to answer the phone in the water.",
  "answers": {
    "trigger":  { "say": "In August they missed one call in three. “I was standing in the sea.”", "by": "client" },
    "business": { "say": "Surf lessons for beginners, in Cornwall, from May to October.", "by": "site" },
    "budget":   { "say": "Between 3,000 and 5,000, once.", "by": "guess" },
    "decides":  { "by": "ask", "ask": "Do you decide on this together, or does one of you?" },
    "shop":     { "by": "skip", "why": "They sell nothing online but lessons." },
    "x-parking": { "say": "Half of all calls are about parking.", "by": "client", "group": "people" }
  },
  "must": ["Book and pay for a lesson"], "later": ["Gift vouchers"], "not": ["Photography"],
  "risks": [ { "what": "The photos are from 2014.", "do": "Plan a morning with a photographer before April." } ]
}
```

- **`by`**: `client` said it, `user` knows it, `site` you saw it there, `guess` somebody thinks so, `ask` nobody knows yet, `skip` does not matter here. The brief shows guesses as guesses.
- **`ask`**: the question for the client, finished, in their language. Those go in the list at the end.
- **Your own questions** start with `x-`, with a `group`: why, people, work, have, practical.
- **`say`** can stand by itself: a whole sentence, that says what it is about. `"title"` puts a word in front when that reads easier.
- **Dates** as 2027-04-01 in the text of `deadline`; then the check can count.
- Headings exist in English, Dutch and German. Another language: `"labels"`, with the keys of `WORDS.en` in `intake.mjs`.

## The parts that matter

**`summary`**: what, for whom, and what changes by it. Without the word "website" or "logo" as the goal: nobody wants a website, they want the phone to stop ringing.

**`must`**: what somebody can do or has, and not how it is made. "Book and pay for a lesson", not "integrate a payment provider". Between three and nine.

**`not`**: exactly what this client might expect. This list prevents the conversation nobody wants to have in the last week.

**`risks`**: at most four, each with what to do about it. Material that is not there, somebody who has not been asked, a system nobody can log in to, a date that does not fit. No general wisdom.

## The mail to the client

Short, in the user's tone, with at most five questions that can be answered in one line each:

> Hi Ellen,
>
> Good to talk to you. I have written down what I understood; it is attached. Is something not right? Then tell me.
>
> Three things I would still like to know:
> 1. …
>
> With that I can make you an offer.

The most important question first. Offer answers where you can: "Before May, or is after the summer fine too?" Look through `brief.md` before it goes along: are the guesses and the risks meant for the client to read? If not, send only the summary, the lists and the questions. The user sends it, not you.
