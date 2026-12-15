# Building an email that works everywhere

Email clients are not browsers. Outlook on Windows draws HTML with Word, Gmail removes much of what it does not know, and every phone app has its own dark mode. Build from `kit/base.html`, which has the hard parts done, and keep to the rules below. Ids match `scripts/check.mjs`.

## The skeleton

- `<!DOCTYPE html>`, `<html lang="…">` with the VML namespaces, `<meta charset="utf-8">`, the viewport meta, and `<title>` set to the subject.
- **Tables for layout**, every one with `role="presentation"`, `cellpadding="0" cellspacing="0" border="0"`. No flexbox, grid, `position` or floats: Outlook and Gmail ignore or break them (`no-modern-layout`).
- **One centred column, 600px at most.** A `max-width` div with an Outlook-only ghost table of `width="600"` around it, as in the kit.
- **Two columns** stack on phones without media queries: inline-block divs with a max-width, with ghost table cells for Outlook (the kit's `columns` block). Use them rarely; one column reads best on a phone.

## Styles

- **Inline styles on every element.** The `<style>` in the head holds only what cannot be inline: resets, the phone media query, dark mode and hover. Some clients drop the head styles; the email must still look right without them (`style-only`).
- Gmail drops the whole `<style>` block when it is larger than about 16 KB or holds an error. Keep it small and valid.
- Margins on block elements are unreliable in Outlook: space with `padding` on table cells.
- Colours as six-digit hex. No `rgba()`, `var()`, `calc()`, `clamp()` or shorthand that Outlook cannot read (`modern-css`).
- Line height in px with `mso-line-height-rule: exactly` where exact spacing matters.

## Type

- Body text 16px, never under 14px (`tiny-text`); headings 22 to 32px; line height about 1.5.
- Web fonts load in Apple Mail, iOS Mail and some Android apps, not in Gmail or Outlook. Every `font-family` ends in a fallback that looks right on its own, and the kit tells Outlook to use the fallback, not Times New Roman.
- Left-aligned text for anything longer than two lines. Centred paragraphs read badly.

## Images

- Absolute `https://` URLs only (`relative-src`). The image must be hosted: the user's site, the ESP's library or a CDN.
- `width` attribute in pixels (Outlook uses it) plus `style="display:block;width:100%;max-width:…px;height:auto;border:0"` (`img-width`).
- `alt` on every image (`img-alt`): the content of the picture for a reader who cannot see it; `alt=""` for decoration. Many clients block images until the reader allows them, so the email must make sense without them.
- No text in images: it disappears when images are blocked, cannot be read by a screen reader and does not scale (`text-image`).
- **No SVG** (`svg`): Gmail and Outlook do not show it. Export the logo as PNG at twice its display size.
- Background images need a background colour behind them and a VML version for Outlook; avoid them unless the email depends on it (`bg-image`).
- Animated GIFs: Outlook on Windows may show only the first frame, so the first frame must say the thing.
- Total images under 1 MB; each under 200 KB where possible.

## Buttons

Use the kit's button: a link with padding inside a table cell, with the Outlook-only spacers that make the whole button clickable in Word. Never an image as a button (`image-button`). The label says what happens: "Pay the invoice", "Track your parcel", not "Click here" or "Learn more" (`vague-link`). One main button per email; other links can be text.

## Dark mode

- Apple Mail and iOS Mail follow `@media (prefers-color-scheme: dark)`; the kit has the block and `<meta name="color-scheme" content="light dark">`.
- Outlook.com and the Outlook apps use their own attribute selectors (`[data-ogsc]`, `[data-ogsb]`); the kit includes them.
- The Gmail apps invert colours themselves and cannot be controlled. Choose colours that survive that: no pure white logo on a transparent PNG (give it its own ground or an outline), no light grey text on white.
- Test in dark with `look.mjs`, and on a real phone.

## Size and the first lines

- Keep the HTML under 102 KB, or Gmail cuts it off with "[Message clipped]", hiding the footer and the unsubscribe link (`clipped`). No comments, no unused CSS, short class names.
- **Preheader**: the hidden text that follows the subject in the inbox, 40 to 110 characters, continuing the subject rather than repeating it. The kit's preheader adds invisible padding (`&#847;&zwnj;&nbsp;`) so the first line of the body does not leak in after it (`preheader`).

## Links

- Full `https://` URLs, never `#` or empty (`bad-link`). Tracking parameters (`utm_source=newsletter`) when the user uses them.
- Link text says where it goes. Underline links in body text: colour alone is not enough.
- Phone numbers as `tel:` links, addresses linked to a map when it helps.

## Accessibility

- `lang` on `<html>`, `role="presentation"` on layout tables, real `<h1>`–`<h3>` with inline styles, a `<title>`.
- Contrast 4.5:1 for text, also in dark mode.
- Reading order is the source order: a screen reader reads tables row by row.

## Plain text

Every email goes out with a plain-text part. `scripts/text.mjs` writes it from the HTML; read it once, because some ESPs send it and some readers only see it.

## The law (EU and the Netherlands)

- **Marketing email** (newsletters, offers, cart reminders) needs consent: an opt-in, or for existing customers about similar products the soft opt-in with a way to refuse at every mail. In the Netherlands: Telecommunicatiewet article 11.7 and the AVG.
- Every marketing email has a **working unsubscribe link** and says who sends it: the company name and an address (`no-unsubscribe`, `no-address`).
- **Transactional email** (orders, shipping, password, invoices) needs no unsubscribe, but must not turn into an advertisement. A small line about a related service is the limit.
- This is general information, not legal advice; the user's ESP and lawyer have the last word.

## Platforms

| Platform | First name | Unsubscribe | Notes |
|---|---|---|---|
| Mailchimp | `*\|FNAME\|*` | `*\|UNSUB\|*` | Paste the full HTML into a "Code your own" template |
| Klaviyo | `{{ first_name\|default:'' }}` | `{% unsubscribe %}` | Use an HTML template; keep the fallback in merge tags |
| Brevo | `{{ contact.FIRSTNAME }}` | `{{ unsubscribe }}` | Import as HTML in the template editor |
| MailerLite | `{$name}` | `{$unsubscribe}` | Custom HTML editor |
| Shopify notifications | `{{ customer.first_name }}` | not needed | Settings → Notifications; Liquid: `{{ order.name }}`, `{% for line in subtotal_line_items %}` |
| WooCommerce | `$order->get_billing_first_name()` | not needed | Copy `woocommerce/templates/emails/*.php` to `yourtheme/woocommerce/emails/` and edit there; Woo inlines the CSS from `email-styles.php` |
| Laravel | `{{ $user->name }}` | your own route | A Mailable with a Blade view; keep styles inline |

Check the current tag syntax in the platform's help when in doubt: they change. A merge tag always gets a fallback, so nobody reads "Hi ,".

## Testing

1. `check.mjs` for the code, `look.mjs` for pictures at 640 and 375 px and in dark mode.
2. Send a real test to Gmail (web and app), Outlook (Windows if possible) and Apple Mail or an iPhone. Read it with images off once.
3. Click every link. Check the merge tags with a test contact, and with an empty first name.
4. For important sends, a rendering service such as Litmus or Email on Acid shows the many Outlook versions at once.
