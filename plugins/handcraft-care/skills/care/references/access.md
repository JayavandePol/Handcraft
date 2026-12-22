# Looking behind a site

Only when the owner wants it, and always the least that is enough. Without any access care works fine.

**Never ask for a password or a key in the chat, and never write one in `care.json` or a commit.** It belongs in the environment: a variable on this computer, a secret on GitHub, or in a cloud session the place its settings have for secrets. Do you have a tool that asks the user for a credential in a form? Use that. Look only; nothing here writes.

## Visitor numbers
`"access": { "figures": "file" }`: the owner exports, you read. In Search Console: Performance, Export; the file with the dates. In Analytics: a report per day, as CSV.
```bash
node scripts/figures.mjs <site> Dates.csv
```
It keeps a sum per month, nothing about persons. Only whole months are compared, and a fall is only told when it is more than a third, with at least a hundred to begin with, and not the same as last year.

`"figures": "key", "property": "sc-domain:example.com"`: it asks Search Console itself. Google Cloud, a project, turn on the Search Console API, a service account with a key (a JSON file). Add the mail address of that account in Search Console as a user with **restricted** rights. `SEARCH_CONSOLE_KEY` points to the file. More work, worth it from about five sites.

## The code
`"access": { "code": "../the-site" }`, or `--code` with a path.
```bash
node scripts/updates.mjs <site>
```
Known security holes in npm and Composer packages, and parts that are a large version behind. It installs nothing. A hole in a tool that only runs while building is not a hole in the site: look before you alarm anybody.

## WordPress
`"access": { "platform": "wordpress" }`. From outside only the version of WordPress itself can be seen, and not always. For plugins and themes: an application password, made in WordPress under Users, Profile.

Tell them honestly: seeing plugins takes a user who may manage them, and **such a password can do everything that user can**. The script only reads. If that feels like too much: they send you a picture of the updates page once a month, which is just as good.

`CARE_WP_BAKKERIJ_NOOR="user:xxxx xxxx xxxx xxxx"`: the id of the site in capitals, a dash becomes `_`. In a cloud session that can keep a secret per address: save it there as user and password for the address of the site, and give the variable `x:x`; the real one is filled in on the way. Paid plugins are not in the public directory: look at those by hand. After use they can withdraw the password on the same page.

## Shopify
Shopify updates itself. With a Shopify connector in the session, look only, and look at: products for sale without a price, picture or text; a theme that has a newer version; an app that was removed and left something in the theme. A scheduled task has the connector only when it was given to it.

## Other systems
Wix, Squarespace, Webflow: nothing to update from outside. Anything else: ask who does the updates, and put that question in the report once a year.
