# In the browser

## Headers
- `Strict-Transport-Security` with `max-age` of at least 31536000.
- `Content-Security-Policy`: start strict (nonce or hash for scripts, `object-src 'none'`, `base-uri 'none'`, `frame-ancestors 'none'` or named). Try it in report-only first. No `unsafe-inline` scripts.
- `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, a `Permissions-Policy` for camera, microphone and location.

## Cross-origin
- CORS: fixed origins. It does not stop requests; CSRF protection does.
- No state change on GET or HEAD.
- `postMessage`: check the exact origin and the shape; never send secrets to `*`.
- WebSockets: check `Origin` and the session at connect, and permission on every message.
- Redirects to another host only from an allow list.

## Code
- `textContent`, not `innerHTML`. `dangerouslySetInnerHTML`, `v-html`, `set:html` only with sanitized content.
- No session or refresh tokens in `localStorage`.
- Third-party scripts: as few as possible, with integrity hashes where the file is fixed.
- Service workers do not cache private answers across accounts.
- No source maps or secrets in the production bundle.
