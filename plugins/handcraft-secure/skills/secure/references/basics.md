# Basics, for every stack

Follows the OWASP Top 10:2025: broken access control first, then configuration and supply chain.

## Validation

- **Server: always, and it decides.** One schema per entry point for body, query, route parameters, headers you use and uploaded files. Allow list: known fields, types, lengths, ranges, formats. Reject unknown fields on writes. Limit array sizes and nesting.
- **Client: for comfort only.** Quick messages near the field. Share the schema with the server when you can. Removing it must not make anything unsafe.
- Work with the validated result, never with the raw request.
- Valid is not the same as allowed. Check permission separately.

## Who may do what

- Default is deny. Public routes are a short, explicit list.
- Check the item, not only the role: does this record belong to this user or tenant? Put the owner in the query itself.
- Never take user id, role, tenant or price from the request. Take them from the session and the database.
- Allow list the fields a user may write. `role`, `is_admin`, `owner_id`, `price` never come along by accident.
- Lists, exports, search and bulk actions need the same check per item.

## Logins

- Use the framework's login or a maintained library. Do not write your own crypto or sessions.
- Passwords: the framework hasher (argon2id or bcrypt).
- Session cookie: `HttpOnly`, `Secure`, `SameSite=Lax` or stricter. New session id after login. Logout and password change end sessions on the server.
- Limit attempts on login, reset, 2FA and every code, per account and per IP. Same answer whether an account exists or not.
- Offer 2FA wherever an account can do damage.
- Reset tokens: random, stored hashed, one use, short life. Build the link from a configured URL, never from the Host header.

## Data going out and into other things

- SQL: parameters or the query builder. Column names and sort order from an allow list; parameters do not protect names.
- HTML: let the framework escape. Raw HTML only after a maintained sanitizer. Links from users: only `https:`, `http:`, `mailto:`.
- Shell: avoid it. If you must, an argument array, no shell, `--` before user values, fixed commands.
- Return only the fields the screen needs, never a whole record.

## Files

- Limit size and count. Decide the type from the content, not the name or the declared type.
- Own generated file name, stored outside the web root, never executable. Serve with a fixed type, `nosniff`, and as download unless it is a picture you re-encoded.
- Never build a path from user input.

## Calling a URL that someone else gave

Allow list of hosts. If that cannot be: only `https`, refuse private, loopback and link-local addresses after resolving, check again on every redirect, set a time and size limit.

## Errors, logs, settings

- When a check errors or times out, refuse.
- Visitors get a short message; details go to the log. Debug mode off in production.
- Log logins, refusals and changes to rights or money. Never passwords, tokens, cookies or full card data.
- Headers: HSTS, `X-Content-Type-Options: nosniff`, `frame-ancestors`, `Referrer-Policy`, a Content-Security-Policy.
- CORS: named origins. Never reflect the origin together with credentials.
- Secrets in environment or a secret store, `.env` in `.gitignore`. A secret that reached git is rotated, not only removed.
- Test and preview environments do not use production data or keys, and are not public without a login.
- Backups exist and a restore has been tried.

## Money and limits

The server calculates prices. Payment webhooks: verify the signature, check amount and currency, handle each event once. Rate limit everything that sends mail or SMS, costs money or does heavy work.
