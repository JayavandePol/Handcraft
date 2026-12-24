# Where to change it

`measure` names the platform when it recognises it. Menus and names change: when a button is not where it stands here, look it up in the platform's own help, and not in your memory.

## Code in a folder

Measure the build, not the development server.

| | Pictures | Scripts and styles | Watch out |
|---|---|---|---|
| Plain HTML | `speed.mjs pictures`, `srcset` by hand | `defer`, one stylesheet | The same head on every page: change them all |
| Astro | `<Image>` and `<Picture>` from `astro:assets`, only for files in `src/`. `priority` for the first one, in recent versions | `client:visible` or `client:idle` instead of `client:load`; none at all when nothing moves | Files in `public/` are not made lighter |
| Next.js | `next/image` with `sizes`; for the first one see the docs of the installed version, the name of that setting changed | Less `"use client"`; `next/script` with `lazyOnload`; `next/font` | A static export has no picture server |
| Nuxt | `<NuxtImg>` with `sizes` | `Lazy…` components, `@nuxt/fonts` | The module has to be installed |
| Vite, Vue, React | `speed.mjs pictures` | `import()` per route; look in the build output at what is large | An empty HTML page that a script fills is always late: consider prerendering |
| Laravel, PHP | `speed.mjs pictures`, or on upload | `@vite`, not files loose in the head | `php artisan optimize`, a cache around slow queries, and look for a query in a loop |

A new package only when the project gains more from it than it weighs, and after the user knows it.

## WordPress

Three layers: the host, the theme, the plugins. Most of the time it is a page builder with twenty plugins on a slow host, and no page cache. Take the layers in this order.

1. **Server.** Slow answer? Page cache first: often it belongs to the host, else one plugin for it. **Never two cache plugins.** A current PHP version. An object cache (Redis) for a shop, where cart and account cannot come from the page cache.
2. **Plugins.** Measure what each one brings with `without /wp-content/plugins/<name>/`. A form or slider plugin that loads on every page while it is used on one: load it only there.
3. **Pictures.** WordPress makes the sizes itself. It also puts `loading="lazy"` and, since 6.3, `fetchpriority="high"` on pictures. It guesses which one is the largest, and by its own measurements it is right about half the time. So check it: is the first picture lazy, or is the wrong one first? A background in a page builder gets neither.
4. **Scripts.** Since 6.3 a script can be registered with `'strategy' => 'defer'`. In a child theme or a small plugin of your own, never in the files of a theme or plugin somebody else updates:

```php
// only where the form is
add_action( 'wp_enqueue_scripts', function () {
    if ( ! is_page( 'contact' ) ) {
        wp_dequeue_script( 'contact-form-7' );
        wp_dequeue_style( 'contact-form-7' );
    }
}, 100 );
```
Look up the real names in the source of the page (`id="contact-form-7-js"`). Does a popup or footer hold a form on every page? Then it has to stay.

After each change: empty the cache (plugin, host, CDN), otherwise you measure yesterday. Look at it logged out. Plugins that "delay all JavaScript" give a beautiful number and a menu that does not open at the first tap; use them per script.

No access to the files? Then steps for the owner: the name of the plugin, the setting, and what to check afterwards.

## Shopify

The server, the CDN, compression and the cache are Shopify's, and good. What is left: the theme, the apps and the pictures. Work in a copy of the theme (Online Store → Themes → Duplicate) and measure its preview; the bar of the preview itself counts a little, so compare preview with preview.

- **Pictures** through the filters, never an address put together by hand. They make the sizes, the width and height, and send WebP or AVIF:

```liquid
{% if section.index == 1 %}
  {{ section.settings.image | image_url: width: 2400 | image_tag: widths: '800, 1200, 1600, 2400', sizes: '100vw', loading: 'eager', fetchpriority: 'high' }}
{% elsif section.index > 3 %}
  {{ section.settings.image | image_url: width: 2400 | image_tag: widths: '800, 1200, 1600, 2400', sizes: '100vw', loading: 'lazy' }}
{% else %}
  {{ section.settings.image | image_url: width: 2400 | image_tag: widths: '800, 1200, 1600, 2400', sizes: '100vw', loading: 'eager' }}
{% endif %}
```
  `section.index` is empty in the theme editor and in static sections, and starts again at 1 for every group (header, template, footer). That is why the test for lazy is "greater than", and the rest is eager.
- **Apps.** Every app can put a script on every page. `without cdn.shopify.com/extensions/<…>` or the host of the app shows what it costs. App embeds go off in the theme editor. **An app that was removed often leaves its code in the theme**: search in `layout/theme.liquid`, `snippets/` and `sections/` for its name.
- **`content_for_header`** belongs to Shopify. Do not touch, split or postpone it.
- **Lists**: `paginate` at 24 or fewer, one picture per product, the second one after a hover.
- Payment and checkout are not in the theme. Leave them.

The owner finds the numbers of real visitors in the admin, in the web performance reports.

## Without the code: Wix, Squarespace, Webflow and others

Server, compression, cache and the platform's own scripts cannot be changed. Say that, so that nobody spends money on it. What the owner can do:

- **Pictures**: upload at 2000 to 2500 pixels at most, photos as JPG. The platform makes the smaller ones.
- **The first screen**: one still picture instead of a slider or film. Nothing that floats in.
- **Embedded things and custom code**: chat, maps, feeds, popups. `without` shows which one counts.
- **Apps and add-ons** that nobody uses: out.
- **Letters**: two families.
- **Long pages**: divide them.
- Webflow has more: turn off what a page does not use, lazy per picture, and code in the head to the end of the page.

Is it still slow after that? Then this is the platform. Say so honestly, with the measurement, and that moving is a project of its own.
