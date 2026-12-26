# Next.js, React, TypeScript, Node

## Versions

Next.js has planned security releases (about monthly since July 2026) and urgent ones in between. Check https://nextjs.org/blog/security before you choose or keep a version. State of 26 December 2026: 16.5.2 and 15.5.31. React Server Components had a critical flaw in November 2026 (CVE-2026-126187): the `react-server-dom-*` packages need 19.0.9, 19.1.10, 19.2.9, 19.3.1 or later. Next.js bundles its own copy, so update Next.js itself.

## Next.js

- **Proxy (middleware) is not an authorization boundary.** Next.js says so and no longer treats a bypass as a vulnerability (December 2026). Use it for redirects only.
- **A Data Access Layer**: modules with `import 'server-only'` that hold all database access and `process.env` secrets, check permission, and return small objects made for the screen.
- **Every Server Action is a public POST endpoint**, also when nothing imports it in the browser. Inside it: session, validate the arguments, check ownership, return only what is needed. A check on the page does not cover the action.
- **Route Handlers** have no CSRF protection of their own. Cookie login plus a change of state: check `Origin` or use a token. Server Actions compare Origin and Host; keep `serverActions.allowedOrigins` as short as possible.
- **Server to client**: every prop of a Client Component is visible to the visitor. Never pass a database row.
- `NEXT_PUBLIC_` is public. No secret gets that prefix.
- `params` and `searchParams` are input. Never read `isAdmin` from them.
- No writes during rendering.
- Caching: nothing that depends on a user goes into a shared cache without that user in the key.
- Image optimization: no user uploads or broad `remotePatterns` without limits on type and size.
- Do not set `distDir` inside a folder that is served.
- A streaming `GET` route handler gets its own bodyless `HEAD` handler.
- Self-hosting on several servers: set `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` as a secret.

## TypeScript

- Types vanish at runtime. Input from outside is `unknown` until a schema (Zod or the like) has parsed it. No `as User` on a request body.
- `strict` on. No `any` or `@ts-ignore` around input or auth.
- Schema: `z.strictObject` for writes, so extra fields are refused.
- Never merge request objects into records (`{ ...body }`): mass assignment and prototype pollution.
- ORMs: no `$queryRawUnsafe` or `sql.raw` with input. A filter value from JSON must be checked as a string or number, or an operator object slips in.
- Compare secrets and signatures with `crypto.timingSafeEqual`. Random values from `crypto`, never `Math.random`.
- Verify a JWT with a fixed algorithm list, issuer, audience and expiry. Decoding is not verifying.

Sources: https://nextjs.org/docs/app/guides/data-security, https://nextjs.org/blog/december-2026-security-release

## Astro
Actions and endpoints are public: check session, input (Zod) and ownership inside each. `PUBLIC_` variables reach the browser. `set:html` only with sanitized content. Keep the origin check on for on-demand pages. Middleware is not the only permission check.

## Node and Express
Body size limits, timeouts, `helmet` or own headers, `trust proxy` set to the real number of proxies, `NODE_ENV=production`. No `eval`, `child_process.exec` or dynamic `import()` with input.

## GraphQL
Permission in the resolvers per object and field, limits on depth, complexity and batching, no introspection in public production unless meant.
