---
name: handcraft-email
description: Designs and builds HTML emails that look made by a studio and work in Outlook, Gmail, Apple Mail and on phones - newsletters, welcome mails, announcements, invitations, cart reminders, order and shipping confirmations, receipts and password resets - with dark mode, a preheader, a plain-text version and a check before sending. Also for Mailchimp, Klaviyo, Brevo and MailerLite templates, Shopify notifications, WooCommerce and Laravel mail. Use when the user asks for an email, newsletter, mail template, email design or a transactional email, or asks why an email looks broken in Outlook or Gmail.
argument-hint: "[what the email is for, for whom, which platform | review <file> | fix <file>]"
---

# Email

Make one email that says one thing to one reader, and build it so it holds together in every inbox. The tools and guides are in `${CLAUDE_SKILL_DIR}`; paths such as `references/…`, `scripts/…`, `kit/…` and `examples/…` start there.

## What is in here

- `references/build.md`: how an email holds up in Outlook, Gmail and Apple Mail: tables, inline styles, images, buttons, dark mode, size, links, accessibility, the law, platforms and testing. Ids match the check.
- `references/kinds.md`: subject and preheader, and the shape of every kind of email, from a password reset to a newsletter.
- `references/tells.md`: what makes an email look generated.
- `kit/base.html`: the skeleton with the hard parts done: Outlook ghost tables, a button that is clickable in Word, two columns that stack on phones, the preheader, dark mode.
- `examples/`: a newsletter (Dutch) and an order confirmation (English) built from the kit. Look at them for the quality bar.
- `scripts/check.mjs` reads the HTML; `scripts/look.mjs` photographs it on a desktop, a phone, in dark mode and with images off; `scripts/text.mjs` writes the plain-text version.

## Which job

| The user wants | Do |
|---|---|
| A new email | The five steps below |
| `review`, "what do you think" | `check.mjs` and `look.mjs`, then read it against `tells.md` and `kinds.md`. Change nothing |
| `fix`, "it breaks in Outlook" | `check.mjs`, then fix every FIX with `build.md`. Keep the design |
| A template for a platform | The steps, then the platform's merge tags from `build.md`, each with a fallback |
| Shopify or WooCommerce notifications | Their template language around the kit's structure; `build.md`, Platforms |

## The five steps

### 1. Know the email
- **What kind** (`references/kinds.md`), and **marketing or transactional**: marketing needs consent, an unsubscribe link and an address.
- **The one thing** the reader should know or do. One main action.
- **The brand**: `brand/tokens.css` and `brand/voice.md` when they exist (handcraft-brand makes them), else the site's colours, fonts and logo. Ask for the logo as a hosted PNG, or set the name in type.
- **The platform**: Mailchimp, Klaviyo, Shopify, WooCommerce, Laravel, or plain HTML to paste.

Ask at most two questions, and only when the answer changes the email. Otherwise decide and say what you assumed.

### 2. Write
Subject, preheader, heading, body, button label, footer, in that order, before any layout. The point in the first two lines. With handcraft-writing installed, use it; otherwise keep to `kinds.md` and the tells in `tells.md`. **Invent nothing**: no made-up prices, dates, order details, quotes or reviews; mark gaps `[CHECK: …]` and name them.

### 3. Build
Copy `kit/base.html`, fill every `{{UPPER_CASE}}` value, keep the blocks the email needs and delete the rest. Colours from the brand tokens, plus a dark version of each. Text left-aligned, body 16px, one column unless two really help.

Images only when they show the real thing: hosted on `https://`, a `width` attribute, `alt` text, no words baked in, no SVG. An email with no images at all is fine and often best.

### 4. Check
```bash
node "${CLAUDE_SKILL_DIR}/scripts/check.mjs" <email.html> [--kind marketing|transactional]
node "${CLAUDE_SKILL_DIR}/scripts/look.mjs" <email.html> --out .look
node "${CLAUDE_SKILL_DIR}/scripts/text.mjs" <email.html> --out <email.txt>
```
Every FIX goes; every LOOK gets an answer. **Open the four pictures** and ask: does the first screen say the one thing? Is it as good on the phone? Does dark mode keep every word and the logo? Does it still make sense with images off? Read the plain text once.

`look.mjs` uses a browser, which is close to Apple Mail, rough for Gmail and blind to Outlook. Say so, and tell the user to send real tests (`build.md`, Testing) before a real send.

### 5. Hand over
The HTML file, the plain-text file, the subject and the preheader. Then briefly: what the email does, which blocks it uses, which merge tags and where to set their fallbacks, what to replace (image URLs, links, `[CHECK]` gaps), and how to test it for real. Remove `.look/`.

## Always

1. **One email, one point, one main action.**
2. **Works where it is read**: tables and inline styles, an Outlook ghost table, under 102 KB, no SVG, no script, no form, no web-only CSS.
3. **Readable by everyone**: 16px text, 4.5:1 contrast also in dark mode, alt text, real headings, link text that says where it goes, a plain-text version.
4. **Honest**: no fake urgency, no invented scarcity or social proof, no "Re:" in the subject, no marketing inside a transactional email.
5. **Legal**: marketing only with consent, a working unsubscribe and the sender's name and address. `build.md` has the general rules; the user's lawyer has the last word.
6. **None of the generated look**: no banner with the headline in the picture, no centred paragraphs, no three icons in a row, no "We're thrilled", no seven social icons. `references/tells.md`.

## Order of authority

What the user says → facts and law → the brand (`brand/` or the site) → House style → the kit → this skill.

## House style

Empty for now. What the user wants in every email goes here, one line each. Add something only when they ask for it.
