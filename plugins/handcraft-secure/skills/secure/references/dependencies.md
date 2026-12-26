# Packages and supply chain

2026 had many attacks through packages: worms on npm, also through trusted publishing, and poisoned Packagist packages that hid code in `package.json`.

## Before adding a package

Is it needed? Check the exact name (typos are bait), who maintains it, when it was released. A release of the last few days waits, unless it fixes a hole you have.

## Always

Commit the lock file. CI installs from it (`npm ci`, `pnpm install --frozen-lockfile`, `composer install`). Run `npm audit` / `pnpm audit` / `composer audit`. A clean audit does not mean clean.

## pnpm (11 and later)

In `pnpm-workspace.yaml`:
```yaml
minimumReleaseAge: 10080      # minutes, a week (default is one day)
blockExoticSubdeps: true      # default
strictDepBuilds: true         # default
trustPolicy: no-downgrade
```
Name the packages that may run build scripts in `allowBuilds`. Never `dangerouslyAllowAllBuilds`.

## npm (12 and later)

Install scripts of dependencies and git or URL dependencies are off by default. Keep it that way; approve single packages with `npm install-scripts approve`. Add `min-release-age=7` (days) to `.npmrc`.

## Composer (2.10 and later)

Leave `policy.advisories.block` and `policy.malware.block` at `true`. Set a waiting time with `policy.cooldown.period` (check the syntax for your version in the docs). Limit `allow-plugins` to what you use. Do not work around a block without reading the advisory.

## CI and accounts

Least rights for tokens, short life. Pin actions to a commit hash. No secrets in builds of forks or pull requests. 2FA on GitHub, npm, Packagist and the hosting.

Sources: https://pnpm.io/supply-chain-security, https://docs.npmjs.com/cli/v12/using-npm/changelog/, https://getcomposer.org/doc/06-config.md, https://blog.packagist.com/an-update-on-composer-packagist-supply-chain-security/
