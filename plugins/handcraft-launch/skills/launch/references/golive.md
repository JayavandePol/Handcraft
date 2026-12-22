# The day it goes live

Changing the live site, its domain or its mail is the user's to do or to order. Prepare it, say exactly what will change and what happens when it goes wrong, and wait for a yes for each step that others will notice.

## The week before

1. **Everything the old site did.** Collect the old addresses while the old site is still up: its sitemap, the pages in the search console, the ones other sites link to. One per line in `launch/old.txt`.
2. **A redirect for each address that changes**, permanent (301 or 308), in one step, to the page that replaces it. Not all to the home page: a visitor who wanted opening hours is lost there, and search engines treat it as a missing page. What has no successor may honestly be gone (410).

   | Where | How |
   |---|---|
   | Netlify, Cloudflare Pages | a `_redirects` file: `/oud /nieuw 301` |
   | Vercel | `redirects` in `vercel.json` |
   | Apache | `Redirect 301 /oud /nieuw` in `.htaccess` |
   | nginx | `location = /oud { return 301 /nieuw; }` |
   | WordPress, Shopify, Wix, Webflow | their own list of redirects |

3. **A way back.** A copy of the old site and its database, and somebody who knows how to put it back. Try it once.
4. **DNS.** Lower the TTL to 300 seconds a day or two ahead. Write down every record before you touch one. **The mail records (MX, SPF, DKIM, DMARC) stay as they are**: moving a domain and losing the mail is the classic accident.
5. **Who hears about it.** Colleagues, the person who answers the phone, whoever runs the advertisements that point to old pages.

## The moment

A quiet hour on a day when people are at work, so not on a Friday afternoon and not before a holiday.

1. Take off the password, the `noindex` and the `Disallow: /` of the test site.
2. Payments, maps and other services from test mode to live, with their own keys. Keys never in the code of the page.
3. Switch, then check the real address:

```bash
node "${CLAUDE_SKILL_DIR}/scripts/check.mjs" https://the-address --old launch/old.txt
node "${CLAUDE_SKILL_DIR}/scripts/visit.mjs" https://the-address --out .launch
```

4. By hand, on a phone that has never seen the site, on mobile data: the main job from start to end. In a shop: a real order with a real payment, the confirmation, the refund.
5. Every form once more. Share the link in a chat and look at the picture.

## The week after

- Hand the sitemap to the search console, and look there for pages that are not found.
- Look at the server's list of 404s each day and add the redirects that were missed.
- Raise the TTL again.
- Look at the first real orders or messages: is something missing that people ask about?

## What needs somebody to look after it

Give the user one short list with dates: domain and certificate renewal, updates, back-ups, who gets the form messages, the first date under Coming in `launch/law.md`, and a new legal check within a year.
