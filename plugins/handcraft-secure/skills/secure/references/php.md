# Laravel, Symfony, PHP

## Versions

Run `composer audit`, then read the advisory pages: a fix is not always in the database the same day. December 2026 brought several fixes in Laravel (12.77.0 / 13.46.0 or later), Fortify, Octane, Filament, Pulse, Symfony UX and Twig (3.32.1 or later, check for newer). Laravel 11 no longer gets these fixes. Use a PHP version that php.net still supports.

## Laravel

- Validate with a Form Request and use `$request->validated()`, never `$request->all()` for writes. `authorize()` must really check something.
- Every action on a record: a Policy (`Gate::authorize`, `can:` middleware). Scope queries to the owner.
- Models: explicit `$fillable`. No `$guarded = []`, no `forceFill` with input.
- Blade `{{ }}` escapes; `{!! !!}` only for sanitized HTML.
- No input in `DB::raw`, `whereRaw`, `orderBy` or column names. Use the three-argument form of `where`, `whereRelation` and `wherePivot` when a value comes from a user.
- CSRF: keep `PreventRequestForgery` on. Exclude only webhooks, and verify their signature.
- `trustProxies` names the real proxies, not `'*'`. Set trusted hosts.
- Livewire: public properties and every public method can be called by the visitor. Authorize in the action, lock ids with `#[Locked]`. Keep Livewire and Filament current; Livewire had a remote code execution flaw (CVE-2025-54068).
- `APP_KEY` is a master key: never in git, rotate after a leak. `APP_DEBUG=false` in production. Web root is `public/`.
- Uploads: `File::types()` with a max size, stored on a private disk.
- Throttle login, reset and API routes.

## Symfony

- Input through `#[MapRequestPayload]` / `#[MapQueryString]` to a DTO with validator constraints, or a Form with `csrf_protection` on. Never bind a request straight onto an entity.
- Permission: a Voter with `#[IsGranted]` or `denyAccessUnlessGranted()` on the object itself. `access_control` is a coarse second line, first match wins.
- `login_throttling` on. Password hasher `auto`. `form_login` needs `enable_csrf: true`; logout by POST.
- Doctrine: parameters in DQL and SQL, allow list for sort fields.
- Twig: autoescape on, no `|raw` on user data, never render a template string that holds input. Do not count on the Twig sandbox alone for untrusted templates.
- `APP_ENV=prod`, profiler off, secrets through Symfony secrets or the server environment.

## Plain PHP

- PDO with prepared statements and `ATTR_EMULATE_PREPARES` false.
- `password_hash` / `password_verify`, `random_bytes`, `hash_equals`.
- `htmlspecialchars` for HTML; other contexts need their own encoding.
- No `unserialize` on outside data, no `eval`, no `include` with a variable path, `===` for security comparisons.
- `session_regenerate_id(true)` after login. `display_errors=Off`. Only the public folder is served.

Sources: https://laravel.com/docs/13.x/csrf, https://symfony.com/doc/current/security.html, https://symfony.com/blog/category/security-advisories
