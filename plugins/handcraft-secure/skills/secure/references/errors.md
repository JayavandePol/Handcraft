# Errors, try/catch and the usual things

## Two kinds

- **Expected** (wrong input, not found, no rights, sold out): return it as a result or the right status (400/422, 401, 403, 404, 409, 429). Not an exception to swallow.
- **Unexpected** (bug, database down): let it reach one central handler that logs it and shows a short message with a reference id.

## try/catch

- Only where you can do something: add context, retry, clean up, or turn it into a clear answer. Not around everything.
- Never an empty `catch`. Never `catch` and continue as if it worked.
- A failed security check, or one that errors, means **no**.
- `finally` for cleanup. Several writes that belong together: one transaction.
- Catch the specific error you expect; rethrow the rest.
- Outside calls get a timeout. Retry only what is safe to repeat, with a limit and a pause.
- Never send `error.message`, stack traces or SQL to the visitor. Never log passwords or tokens with the error.

## Next.js and TypeScript

- Server Actions: expected errors are return values (`useActionState`), unexpected ones throw to `error.tsx`; add `global-error.tsx`.
- `redirect()` and `notFound()` work by throwing. Call them outside `try`, or call `unstable_rethrow(error)` first in the `catch`.
- Error boundaries do not catch event handlers or async code: handle those there.
- `catch (error)` is `unknown`: check before reading it. Await every promise.

## Laravel, Symfony, PHP

Use the framework's exception handler and logger, with its own HTTP exceptions. `DB::transaction()` or Doctrine `wrapInTransaction()`. Debug off in production.

## The usual things on every screen and endpoint

Loading, empty, error and success states. A button that cannot be sent twice, and a server that survives it when it is. Pagination with a maximum. Timeouts. A health check that reveals nothing.

Sources: https://nextjs.org/docs/app/getting-started/error-handling, https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html
