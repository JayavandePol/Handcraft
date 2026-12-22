# The site itself

What `check.mjs` and `visit.mjs` find, why it matters and what to do. The ids match the output. FIX goes; LOOK gets an answer.

## Being found

| Id | What to do |
|---|---|
| `title` | One per page, what the page is and then the name: "Sourdough course in Utrecht – Bakkerij Mol". Up to 65 characters |
| `description` | One or two sentences that say what somebody finds here, 50 to 160 characters. Written for a person who is choosing between ten results |
| `h1` | One, saying what the page is about |
| `lang` | `<html lang="nl">`, and `hreflang` links between translations of the same page |
| `canonical` | The full, final address of the page itself |
| `noindex` | Only on pages nobody should find: thank-you, basket, account. The setting that kept the test site hidden is the most forgotten one of all |
| `robots` | `robots.txt` that allows everything and names the sitemap. Hiding something is a job for a login, not for this file |
| `sitemap` | Every page that should be found, only addresses that answer 200 |
| `data` | Structured data (JSON-LD) for what is really on the page: `LocalBusiness` with address and hours, `Product` with price and stock, `Event`, `Article`. No ratings the page does not show. Check it with the search engine's own test page |

## Being shared

`share`: `og:title`, `og:description` and an `og:image` with its **full** address, 1200 × 630, PNG or JPG. One for the whole site is a start; pages that get shared (products, articles, events) earn their own.

```bash
cp "${CLAUDE_SKILL_DIR}/kit/share.html" launch/share.html      # fill in, with the site's own fonts, colours and picture
node "${CLAUDE_SKILL_DIR}/scripts/share.mjs" launch/share.html --out <site>/share.png
```

It is seen at the size of a matchbox: a name and one thing. Open the PNG and look at it small. Messaging apps keep the old picture for days, so give a changed picture a new file name.

`icon`: `favicon.svg` or `.ico`, and `apple-touch-icon.png` of 180 × 180 with a filled ground. handcraft-brand makes them.

## Nothing left behind

| Id | What to do |
|---|---|
| `leftover` | Filler text, `[CHECK: …]`, template marks and addresses of the test site. A `[CHECK]` is a question for the user, not something to fill in yourself |
| `dead-link` | Every link and every `#anchor` leads somewhere. Remove what does not exist yet |
| `contact` | Real addresses; `tel:` with the country code |
| `missing-file`, `heavy` | Pictures under about 300 kB, in the size they are shown, AVIF or WebP |
| `http` | Everything over https, also what is loaded from others |
| `404` | A page of your own that says what happened and offers a way on, and answers with status 404 |
| `skeleton`, `zoom` | Doctype, charset, viewport, and zooming allowed |

## For everybody

`alt` on every picture: what it shows, or `alt=""` when it only decorates. A label on every field. The check sees only the simplest mistakes. Go through the main job once with the keyboard alone, once at 200% zoom, and read the pages with a screen reader when the site has to be accessible by law. handcraft-design's `look.mjs` measures contrast and tap targets.

## Forms

`form`, `consent-box`. **Send every form yourself**, with a real address, and see the message arrive: in the inbox, not in the spam folder, with a reply address that works. Then send it empty, and with a mistake: does it say what is wrong, next to the field, and keep what was typed? A thank-you that says what happens next and when. A box for a newsletter starts empty and stands apart from the terms.

## What a visitor gives away

`visit.mjs` opens the site as somebody who clicks nothing and lists what is stored and who is called. Whether that needs permission is for the law step. Often the best answer is to need none:

- **Fonts**: host the files yourself. It is faster too.
- **Video and maps**: a picture with a play button; load the rest after the click.
- **Statistics**: a tool without cookies, or the server's own log.
- **Buttons to share**: plain links, no scripts.

With a consent tool, check three states: first visit, refused, accepted. After a refusal nothing extra may be stored or called, and the choice has to stay reachable.

## Speed

Main content within 2.5 seconds, layout shift under 0.1 on a phone. The first picture gets `fetchpriority="high"` and a width and height, everything below the first screen `loading="lazy"`. Fonts as WOFF2, two families at most.
