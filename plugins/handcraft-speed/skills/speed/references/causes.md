# What makes it slow, and what to do

The word in front is what `measure` prints. Work from top to bottom: what holds up the first screen counts for everybody, what sits far down the page for a few.

## The numbers

| | Good | What somebody notices |
|---|---|---|
| First thing to see | 1.8 s | "Is it working?" |
| Largest part there (LCP) | 2.5 s | "There it is" |
| Jumps (CLS) | 0.1 | Tapping the wrong button, because everything moved |
| Phone too busy to answer | 200 ms | Tapping, and nothing happens |

These come from one simulated phone. Google judges real visitors, three out of four of whom have to get the good value, and looks at answering a tap (INP: 200 ms) instead of "too busy". The owner sees those numbers in Search Console, under Core Web Vitals. Do they differ from yours? Then theirs are the truth, and yours only help to find the cause.

"Too busy" is counted from the first thing to see. Does a page show itself earlier, while the same script runs? Then this number can go up although nobody waits longer. Better: let the script do less, or start later.

## The first screen

**`largest`: the largest part comes late.** Usually the photo at the top. In this order:
1. Let the browser find it in the HTML: an `<img>`, not a background in CSS and not put there by a script. It can still fill a block: `position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover`.
2. `fetchpriority="high"` and never `loading="lazy"` on this one. One picture per page; everything first is nothing first.
3. The right size: `srcset` and `sizes`, see `toolarge`.
4. Must it stay in CSS? `<link rel="preload" as="image" href="…" fetchpriority="high">`, with `imagesrcset` and `imagesizes` when there are several sizes.
5. Is the first screen a slider? Then the first slide stands in the HTML and shows without a script.
6. Does it fade in? A part that starts at `opacity: 0` counts only when it can be seen. Let the first screen stand still, or move without hiding.

When it is text: look at `invisible`, and at scripts that put the text there or reveal it.

**`blocking`: files that hold up everything.**
- A script in the `<head>`: `defer`. It then runs in the same order, after the page is read. `async` only for a script nobody waits for. **Goes wrong when** a piece of script in the page itself uses it at once (`$(…)` just below jQuery): then that piece has to move too, or wait for `DOMContentLoaded`.
- A script nobody uses: out, after a search through the project for its name.
- Styles from another host: bring them in, if the licence allows it. For Google Fonts: the files on your own server also keep visitor addresses at home.
- `@import` in a stylesheet: each one waits for the one before. Put them in the HTML or in one file.
- One stylesheet under about 15 kB is fine. Do not write half of it into the page to win a tenth; somebody has to maintain that.

**`server`: the server thinks too long.** Everything waits for this. A cache for whole pages helps most. Look at `platforms.md`. In code: which query or which other server does the page wait for, and does it have to be asked for every visitor?

**`detour`**: let links, the sitemap and advertisements point to the final address straight away. One detour from http to https is normal.

**`page`: the page itself is heavy.** Pictures written into the HTML as `data:`, the whole menu three times, or all data of the site in a `<script>`. Pictures become files again; data only for what is on this page.

**`invisible`: text waits for its letters.** `font-display: swap`. The text then stands there at once in another letter. Does it jump? Give the replacement the same width with `size-adjust` and `ascent-override` in an `@font-face` with `src: local("Arial")`.

## Pictures

**`toolarge`.** A phone shows about 780 pixels across, a large screen a wide photo at 1600 to 2000.
```html
<img src="img/pair-960.webp" srcset="img/pair-480.webp 480w, img/pair-960.webp 960w, img/pair-1600.webp 1600w"
     sizes="(min-width: 800px) 33vw, 100vw" width="1600" height="1066" alt="…" loading="lazy">
```
`sizes` is how wide it is shown, and is where it goes wrong most often: without it the browser takes 100vw, also for a thumbnail. A picture that fills a tall block (`object-fit: cover`) is shown wider than the screen: height × its own proportion.

**`format`.** WebP at 82 cannot be told apart in a photo. Drawings, logos and screenshots with letters: look at the edges, and take 90 or an SVG. A picture for a mail or as share picture stays JPG or PNG. Is there a build that makes pictures (Astro `<Image>`, Next `next/image`)? Use that and not the script.

**`early`.** `loading="lazy"` on everything below the first screen, also on an `<iframe>`. Never on what is seen at once.

**`unsized` and `jumps`.** `width` and `height` in the HTML are the real numbers of the file; the size on the screen stays with CSS, with `height: auto`. Other things that push: a notice that comes in at the top (lay it over the page), an advertisement or review block without reserved height (`min-height`), letters that differ in width.

**`gif`, `video`.** A moving GIF becomes `<video autoplay muted loop playsinline>` with a `poster`. A film below the first screen: `preload="none"` and a poster. A film from YouTube or Vimeo: a picture with a play button, that fetches the player after the tap. That is kinder to privacy as well.

## Scripts and others

**`others`.** First know what it is, then what it costs (`speed.mjs without`), then ask who uses it.

| What | Usually |
|---|---|
| Chat window | After the first tap or scroll, or a button of your own that opens it |
| Map | A picture of the map with a link; the real one after a tap |
| Reviews, Instagram | Lazy, with reserved height. Or the three best ones as text |
| Trackers, tag manager | The owner decides. Clean the container: tags of campaigns that ended |
| Tests (A/B) that hide the page | Out when no test is running. They hold up everything on purpose |
| Fonts, jQuery, icons from a CDN | From your own server, only what is used |

**`busy`.** Large scripts have to be read and run, also when nobody uses them. Out, smaller, or later. `defer` makes them start later, not shorter. Work in pieces of under 50 ms when it is your own code. For one icon or one date: not a whole package.

**`unused`.** Measured while the page loads and nobody touches anything. A menu that opens is therefore "unused" too. Never remove code because of this list; use it to find what could come later or only on some pages.

**`twice`.** Two versions of the same tool: often a theme and a plugin that both bring it. Take one out and try everything that uses it.

**`fonts`, `oldfonts`.** Two families, four files. A variable font replaces them all. Only the characters that are needed: latin, and latin-ext for names. Preload one, the letter of the first screen.

## The way it is sent

**`flat`**: turn on compression (Brotli or gzip) at the host. **`cache`**: files with a fingerprint in their name (`app.3f9c.js`) may be kept for a year: `Cache-Control: public, max-age=31536000, immutable`. Files without one: a week at most, or visitors keep seeing the old one. The HTML: always ask again. **`http1`**: a switch at the host or a CDN. A folder on this computer cannot show these three; measure them online.

**`lost`**: repair the address or take the request out. **`elements`**: long lists in pages, or `content-visibility: auto` on sections far down.

## Does it not help?

Put it back. A change without a gain is only a change. And look whether the next thing in line now holds the page up: when one goes, another becomes the largest.
