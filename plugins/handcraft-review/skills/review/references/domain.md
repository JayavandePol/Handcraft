# The address, Google and mail

`domain.mjs` looks at what no page shows. Most owners have never heard of these things, and some of them cost real money: a site Google is not allowed to see, an invoice sent by a stranger in their name. Most of them are also one line of work. Translate each into what happens to a person.

## What the words mean

`BAD` is wrong. `LOOK` can be better, or may be on purpose. `good` is good. `info` is for a maker. **`?` could not be seen from this computer: say nothing about it, or say that you could not see it.** The script asks two public DNS services, and this computer's own DNS only when that one proves that its answers are complete.

## Can Google find it

| Check | What it is | When it counts |
| --- | --- | --- |
| `robots` | The file that tells search engines where they may go | The first page or a whole section shut: number one, always. Often left on after building |
| `noindex` | A page that asks not to be shown | The same, unless it is a thank-you page, a basket or a search page |
| `sitemap` | A list of all pages for search engines | Named in robots.txt but gone: a fix. No sitemap at all: Google calls a site of up to about 500 pages fine without one when every page can be reached by links, so on a small site it goes in the rest |
| `sitemapPages` | Do the pages in that list work? | Many gone, moved or closed: one fix, "Clean up the sitemap". One or two: the rest |
| `sitemapMissing` | Visited pages that are not in the list | The page with the prices or the most important service: worth saying |
| `notFound` | Does a page that is gone say so? | The rest, more when the site is new and old links still go round |

The sitemap says nothing about whether Google *has* the pages. Only Google Search Console shows that, and only to the owner. Put it in `next`: ask for a look, or explain how they get in.

## Does the address work

- `https` or `www` wrong: people see "Not secure" or an error. High in the five.
- `certificate`, `expiry`: soon over? Ask whether it renews by itself. A site that is gone on a Saturday costs more than all the rest.
- `dangling`: a name such as shop.example.com points to a service that was stopped. With some hosts a stranger can claim it and put up anything under their name. Small work: fix or first in the rest.
- `ownDomain`: the site lives at the address of its builder.
- `nameservers`, `dnssec`: for a `maker`, or in the rest. DNSSEC, CAA and IPv6 are good habits, not a reason to lose sleep.

## Mail

| Check | In plain words | When it counts |
| --- | --- | --- |
| `mx` | Where mail to them arrives | The site shows an address and there is nowhere for it to go: number one |
| `spf` | The list of who may send mail in their name | Missing, double, or more than 10 lookups: their own offers and invoices end up with the spam sooner |
| `dmarc` | What a receiver does with mail that only pretends to come from them | Missing on a business that sends invoices or quotes: worth a place in the five. `p=none` is a first step, not a mistake |
| `dkim` | The signature under their mail | Only `good` or `?`. The script tries the usual names, and nobody can see from outside that it is missing. Ask for a mail from them and read its headers |
| `blacklist` | Are they on a list of spammers? | Only looked up with a key of MXToolbox. On a list: high, but look at which one first, not all of them matter |
| `freeMail` | An address at Gmail or their internet provider on the site | For trust, a small point |

Google asks every sender to Gmail for SPF or DKIM, and those who send around 5,000 mails a day or more also for DMARC: [Email sender guidelines](https://support.google.com/mail/answer/81126). Open that page before you quote it. It is a rule of Gmail, not a law.

SPF, DKIM and DMARC are one fix together, never three. The order matters, and belongs in `do`:

1. Make a list of everything that mails in their name: the mailbox, the newsletter, the shop, the invoices, the form on the site.
2. One SPF record with all of them. Switch on DKIM at each.
3. DMARC with `p=none` and an address for the reports that somebody reads.
4. After a few weeks without surprises: `p=quarantine`, later `p=reject`.

**Going straight to `reject` can stop their own invoices.** Only a domain that never mails may start there. Give the record for step 3 as `better`, never a finished SPF record: you do not know everything that mails for them. Say who does this: whoever manages the domain name, not whoever made the site.

## Saying it to an owner

Not: "Your domain has no DMARC policy." But: "Anybody can send a mail that seems to come from you. Nothing tells the receiver to refuse it." Without fear, and without "hackers". The technical name goes in `do`, because that is what they forward.

For a possible client: these results are public, anybody can look them up. Be as kind about them as about the rest, and never pretend there was a break-in.

## By hand, and MXToolbox

The script prints links to MXToolbox, internet.nl and Search Console. They are for a person in a browser: MXToolbox does not want programs on its pages, so do not open them with a script. It does have an official API with a key. With `MXTOOLBOX_API_KEY` in the environment `domain.mjs` uses it for the blacklists. Offer that only when the user has a key or asks. In a cloud session the key and `api.mxtoolbox.com` have to be allowed in its settings; never ask for a key in the chat.

Does a result surprise you? Let the user compare it with those pages before it goes in a report to a client. DNS changes can take a day to arrive everywhere.
