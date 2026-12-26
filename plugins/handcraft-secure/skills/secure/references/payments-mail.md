# Payments and mail

## Payments
- Use the provider's hosted page or fields; card numbers never touch your server.
- The server computes the amount. The return URL proves nothing: the paid status comes from the provider.
- Stripe: verify the `Stripe-Signature` header on the raw body.
- Mollie: next-gen webhooks are signed (`X-Mollie-Signature`, HMAC-SHA256 of the raw body). Classic payment webhooks are not: take only the id and fetch the payment from the API.
- Check amount, currency and order. Handle each event once; events arrive twice and out of order.
- Test keys and live keys apart.

## Mail
- SPF, DKIM and DMARC on the sending domain.
- No user input in headers (line breaks inject recipients). Rate limit every mail a visitor can trigger.
- Links in mail come from a configured base URL.

Sources: https://docs.mollie.com/reference/webhooks-best-practices, https://docs.stripe.com/webhooks
