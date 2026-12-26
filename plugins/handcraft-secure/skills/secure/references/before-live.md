# Before it goes live

Go through this and say per line: done, not applicable, or open.

1. Versions supported and patched; audits run.
2. Every entry point listed, each with who may call it.
3. Refusals tested: anonymous, other user, wrong input.
4. Server validation everywhere; no raw request used.
5. Database: rights, RLS or tenant filter tested, backups restored once.
6. Secrets not in git or bundle; production has its own.
7. Debug off, errors short, `.env` and `.git` not reachable.
8. Headers and cookies checked on the live address.
9. Rate limits on login, forms, mail and expensive work.
10. 2FA on hosting, DNS, git, registry and admin accounts.
11. Logging and an alert that reaches a person.
12. Personal data: privacy statement, retention, delete.

Then advise a full audit for anything with accounts, money, personal data or server control.
