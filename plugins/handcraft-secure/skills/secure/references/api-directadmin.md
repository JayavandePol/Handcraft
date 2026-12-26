# APIs, webhooks and control panels

## Your own API

- Authentication is the default on every route; public ones are listed.
- Per object and per field: may this caller read and write it (OWASP API Security Top 10).
- Schema on input, explicit fields on output. Page size has a maximum.
- Rate limits and body size limits. No old versions left running.
- API keys: random, stored hashed, with a scope and an end date, revocable.
- Webhooks in: verify signature and timestamp on the raw body, handle once.

## Calling another API

Keys stay on the server. TLS verification on, always. Time limit, size limit, no following redirects with credentials to another host. Treat the answer as input: validate and escape it. Do not pass their error text to visitors.

## A custom frontend for DirectAdmin

This controls hosting accounts and, with admin rights, the server. Treat it as the most sensitive thing you build.

**Shape:** browser → your own backend → DirectAdmin. The browser never sees a DirectAdmin password or login key and never calls DirectAdmin itself.

- **No generic proxy.** One endpoint per action (`createMailbox`, `listDomains`), each with its own schema. Never let the request choose the `CMD_…` name or add parameters. Build the parameters field by field.
- **Who:** the DirectAdmin username comes from your server session. Never from the request.
- **Impersonation** (`admin|user` in Basic auth) gives admins every account. Avoid it; if needed, check the pipe character is refused in all input and the target belongs to this session.
- **Login keys** instead of the account password: one per integration, only the commands needed, "Allowed IPs" set to your backend, an expiry, "Allow HTM" off. Never give `ALL_USER`, `CMD_LOGIN_KEYS` or `CMD_API_LOGIN_KEYS`.
- Do not store users' passwords. Keys that you must keep are encrypted, never logged.
- On the panel: 2FA on, password-only API access off, brute force limit on, firewall, only allow port 2222 from where it is needed.
- **Version:** 1.715 or later. Up to 1.714 has an OS command injection in the TLS part (CVE-2026-154158). Keep automatic updates or check the changelog.
- The examples in the docs use `curl -k`. Do not copy that: give the panel a valid certificate.
- Domain names, mailbox names, paths, cron lines and DNS records each get a strict schema. No free text reaches a path or a command. Cron, file manager and database actions need an extra confirmation.
- Log who did what on which account. Require 2FA in your own frontend too.
- Develop against a test server, never the live panel.

Sources: https://docs.directadmin.com/developer/api/, https://docs.directadmin.com/directadmin/general-usage/securing-da-panel.html, https://github.com/advisories/GHSA-xf3x-r556-cvhx
