# Accounts, sessions, tokens, OAuth, crypto

From OWASP ASVS 5.0 (V6, V7, V9-V12) and RFC 9700.

## Passwords
- At least 8 characters, 15 recommended; allow 64 or more. No composition rules, no forced periodic change.
- Check against breached and common passwords. Allow paste and password managers. Never trim or cut them.
- No default accounts. No security questions.
- Changing a password asks the current one.

## Second factor and recovery
- Prefer passkeys (WebAuthn, through a library), then TOTP; SMS last.
- Codes are random, single use, short lived (out-of-band at most 10 minutes), rate limited; recovery codes stored hashed.
- A password reset does not skip 2FA. Losing a factor needs proof as strong as enrolling.
- Changing email, phone or 2FA asks to sign in again, and notifies the old address.

## Sessions
- Cookie `__Host-` prefixed, `Secure`, `HttpOnly`, `SameSite`. New token at every login.
- Idle and absolute lifetime. Logout, disable and delete end sessions on the server; a password change offers to end the others.

## JWT and other signed tokens
Verify signature before reading; fixed algorithm list; keys from configuration, never from the token; check `exp`, `nbf`, `iss`, `aud` and the token type. If you need revocation, a normal server session is simpler.

## OAuth and OpenID Connect
- Authorization code with PKCE. No implicit or password grant.
- Exact redirect URIs, no open redirects. `state` or PKCE against CSRF; `nonce` for ID tokens.
- No tokens in URLs. Rotate refresh tokens for public clients.
- In a browser app, keep tokens in your backend and give the browser a session cookie.
- Identify a user by issuer plus subject, not by email alone.

## Crypto
Libraries only. AES-GCM or ChaCha20-Poly1305 to encrypt, SHA-256 or better to hash, argon2id/bcrypt/scrypt for passwords, no MD5, SHA-1 or ECB. Random values from the system generator, 128 bits for secrets. Keys outside the code, with a way to rotate. TLS 1.2 or 1.3 everywhere, certificates checked.

Sources: https://github.com/OWASP/ASVS, https://www.rfc-editor.org/rfc/rfc9700
