# CI, secrets, logging and incidents

## GitHub Actions
- `permissions:` read-only by default, raised per job.
- Pin third-party actions to a full commit SHA.
- Never put PR titles, branch names or issue text inside `run:`; pass them through `env`.
- No `pull_request_target` or `workflow_run` that checks out untrusted code with secrets.
- Short-lived OIDC credentials instead of stored cloud keys. CODEOWNERS on workflows.

## Secrets
Secret scanning and push protection on. One per environment, least rights, rotatable. A leaked secret is rotated first, then cleaned up.

## Deploy
No `.git`, `.env`, backups, directory listings, debug or internal docs reachable. Different credentials per environment. Dependency updates switched on.

## Logging
Logins and failures, refusals, rights and money changes: who, what, when, from where. Not secrets or full personal data. Clean user text so it cannot fake lines. Keep logs where the app cannot erase them, and alert on what matters. Monitor uptime, errors and cost.

## When it goes wrong
Know beforehand: how to take it offline, rotate every key, end all sessions, restore a backup, and whom to tell (see `privacy.md`). Publish a contact for reports (`/.well-known/security.txt`).

Sources: https://docs.github.com/en/actions/reference/security/secure-use
