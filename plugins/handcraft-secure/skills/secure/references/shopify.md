# Shopify

## Apps

- Verify the HMAC of every webhook on the raw body before trusting anything, and handle each once.
- Verify session tokens on requests that change something. The shop comes from the verified token, never from a parameter.
- Verify the app proxy signature. Scope every query to the authenticated shop.
- Expiring offline access tokens: required for public apps made from 1 April 2026 and for custom apps made from 1 December 2026; public apps without them are delisted on 1 January 2027. Store tokens on the server, encrypted.
- Smallest set of scopes. `frame-ancestors` only the shop's admin for embedded apps.
- Handle the mandatory privacy webhooks for App Store apps.

## Themes

No secret or Admin API token in Liquid or JavaScript. Escape user-controlled values (`| escape`, `| json`). Third-party scripts only when needed. Price and discount rules live in Shopify, not in the theme.

Sources: https://shopify.dev/docs/apps/build/security
