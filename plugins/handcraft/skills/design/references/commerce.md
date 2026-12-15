# Shops

A shop may have as much character as any other site: in the photos, the type, the packaging, the product page. Finding, choosing and paying stay ordinary. The rule: **a visitor never has to learn anything in order to pay.**

Starting dials: home 2/2 · list 1/0 · product 1/2 · cart and checkout 0/0.

## Contents
1. List · 2. Product page · 3. Cart and checkout · 4. Components · 5. 3D in a shop · 6. Shopify · 7. WooCommerce · 8. PrestaShop · 9. Before it goes live

## 1. List

- One card per product, with its colours underneath. Colours as swatches with a name; cut the last one off or show "+3" when there are more.
- The name, the price and the one difference that matters ("fits 5 to 10 cards") on the card.
- Filters in the customer's words, with the number of results. Active filters as removable tags above the list.
- Pictures in one style and one ratio. Second picture on hover, as an extra.
- Labels such as New or Last pieces in one fixed place, at most one per card, and true.
- The whole card is one link. Quick add is a second, separate button.
- Search: a clear field with a button, and useful results when there is nothing found.
- The menu shows where you are and has "View all" on every level.

## 2. Product page

Two columns on wide screens: pictures left, a buying column that stays in view on the right. On a phone: picture, name, price, choice, button, in that order.

- **Sizes as buttons**, all visible. Sold out stays visible, struck through, and says so to a screen reader too.
- **The chosen colour in words** above the swatches. Choosing changes picture, price, stock, URL and, when the theme allows it, the colour of the page.
- **The button says what is missing**: "Choose a size", then "Add to cart, €48". At least 48px high, full width of the column, ready at once.
- Next to the button: delivery date, shipping costs or from which amount it is free, returns with a link.
- At least one picture that shows the size, next to a hand, a person or a table.
- Price per litre, kilo or piece when there are several contents.
- Details in fold-outs with clear titles, the first one open: material, size, care.
- Reviews: the average with the number, a narrow column to read, "bought here" when that is certain. Also show the bad ones.
- A wish list works without an account.

## 3. Cart and checkout

- **All costs in the cart**, including shipping and tax. Unexpected costs are the main reason people leave (Baymard).
- Adding opens a drawer with the product, the number, the total and the way to pay. The page behind it stays where it was.
- Ordering as a guest is the most visible choice.
- As few fields as possible, with `autocomplete`, the right keyboard, and postcode lookup where that exists.
- Name a delivery date, not "2 to 5 working days".
- Errors beside the field, saying what to do. Nothing typed gets lost.
- No 3D, no scroll scenes, no pop-ups here. The logo, the steps, the total, the button.

## 4. Components

| Part | Works when |
|---|---|
| Promise bar | At most four, short and true, one line. On a phone a swipe row, no automatic carousel |
| Buying column | `position: sticky`, never higher than the screen |
| Sticky buy bar (phone) | Appears when the real button has gone out of view, never covers it |
| Cart drawer | `<dialog>`, focus goes in and comes back, Escape closes it, the total is always visible |
| Cookie notice | Accept and refuse look the same, and it covers no button |
| Newsletter | In the page or a small bar. Not over the product, not in the first 30 seconds |
| Footer | Contact details, returns, shipping, company number, payment methods |

Design these too: no results, empty cart (with a way back), sold out (with a notification), payment failed, order received.

## 5. 3D in a shop

Use it when turning helps in choosing: shape, material, size, colour, how it works. Not for a T-shirt; that needs a person wearing it.

- The photo comes first and is the LCP; the 3D comes behind a button "Turn it" or when it comes into view.
- **The buy button never waits** for a model, an animation or a font.
- The colour choice changes the material and the photo together. `product()` gives the materials by name; for `<model-viewer>`: `viewer.model.materials[0].pbrMetallicRoughness.setBaseColorFactor('#c9230f')`.
- AR: `<model-viewer ar>` with a GLB; Apple devices also want a USDZ (`ios-src`) for the best result. Right size in metres, otherwise AR misleads people.
- Model around 4 MB at most. Colours close to reality, so compare with the real product.

## 6. Shopify

- Work in the theme the shop has. Components become **sections with blocks**, with settings in the schema, so that the owner can change text and order. Theme colours and fonts as CSS variables from `settings`.
- Every section with motion or 3D gets a checkbox to switch it off.
- Scripts in `assets`, loaded with `type="module"`, no jQuery. Start again on `shopify:section:load` and clean up on `shopify:section:unload`, otherwise the theme editor breaks.
- Filters: Search & Discovery. Swatches: from the option values. Other product data: metafields.
- Models are ordinary product media:
```liquid
{% for media in product.media %}
  {% if media.media_type == 'model' %}{{ media | model_viewer_tag: 'reveal': 'interaction', 'toggleable': true }}{% endif %}
{% endfor %}
```
- Use `routes`, `money` and `t` filters; no fixed URLs, prices or texts.

## 7. WooCommerce (WordPress)

- Colours, fonts, sizes and spacing in `theme.json`; sections as **block patterns**; the product page as a block template. Use a child theme when the theme is not yours.
- Scripts with `wp_enqueue_script_module()`, only on the pages that need them.
- A model in its own product field, escaped on output:
```php
add_action( 'woocommerce_before_single_product_summary', function () {
    global $product;
    $url = $product ? $product->get_meta( 'glb_url' ) : '';
    if ( ! $url ) { return; }
    wp_enqueue_script_module( 'model-viewer', 'https://cdn.jsdelivr.net/npm/@google/model-viewer@4.4.0/dist/model-viewer.min.js', array(), null );
    printf( '<model-viewer src="%s" poster="%s" alt="%s" camera-controls touch-action="pan-y" ar loading="lazy"></model-viewer>',
        esc_url( $url ), esc_url( wp_get_attachment_url( $product->get_image_id() ) ), esc_attr( $product->get_name() ) );
}, 25 );
```
- Block themes do not always run the classic template hooks. Check which kind the shop has; in a block theme make a small block instead.

## 8. PrestaShop

- Child theme, templates in Smarty, your own modules on hooks (`displayHome`, `displayHeader`, `displayProductAdditionalInfo`). Never change core files.
- Promise bar: `blockreassurance`. Filters: `ps_facetedsearch`. Swatches and sizes: attribute groups of the type colour or radio. Labels: product flags.
- A model through a product feature, escaped:
```smarty
{foreach from=$product.grouped_features item=feature}
  {if $feature.name == '3D model'}
    <model-viewer src="{$feature.value|escape:'html':'UTF-8'}" alt="{$product.name|escape:'html':'UTF-8'}" camera-controls touch-action="pan-y" ar loading="lazy"></model-viewer>
  {/if}
{/foreach}
```
- After a choice PrestaShop replaces parts of the page. Start scripts again on `prestashop.on('updatedProduct', …)`.

The platform code above follows the documentation and has not been run in your shop. Test it in a copy of the shop and check the versions first.

## 9. Before it goes live

Place a test order on a real phone: search, choose, sold out, wrong card, guest, confirmation. Then: no widget covers a button, prices and stock match the admin, the order email arrives, and everything works with motion switched off.
