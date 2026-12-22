# The setup

## Ask

Three rounds at most, and propose an answer wherever you can. Open each site before the second round: you then know the pages, the phone number and the form yourself.

**Round 1**
1. **Which sites?** The address, the name, and is it their own or of a client. For a client: who reads the report, and in which language.
2. **How should it run?** See the table below. Say which one fits, and why.
3. **How often?** Weekly short and monthly in full is right for most sites. Daily for a shop that earns money every day. Monthly for a site that hardly changes. Or only when they ask.

**Round 2**
4. **What to watch?** Everything (the default), or a choice of: does it work, what changed, speed, texts that get old.
5. **What may never go missing?** Propose it: the phone number, the button to order, the opening hours, the price of the thing they sell most. Two to five per site. This is what makes a check worth more than a computer that says "200 OK".
6. **Which report?** A PDF every month, a mail to go with it, one for the whole year, or none. More than one is possible.

**Round 3**, only for who wants it
7. **What may it look at behind the site?** Visitor numbers, the code, WordPress or Shopify. Or only what everybody can see: the default, and enough to begin with. See `access.md`.

Tell them once, in one sentence: it only reports, and changes nothing.

## Where it runs

| `how` | What it is | Good to know |
|---|---|---|
| `claude` | A scheduled task in Claude, in the cloud | Runs with the computer off, and Claude reads the result before you do. Needs a repository on GitHub with the folder in it, a plan with scheduled tasks, and the addresses allowed in its network settings. Counts as normal use |
| `desktop` | A scheduled task in the Claude app on this computer | Nothing leaves the computer. Runs only while the app is open and the computer is awake |
| `github` | A workflow on GitHub | Costs no Claude use. Nobody reads along: you get the bare result, and the report is made when you ask for it |
| `asked` | Only when they ask | Nothing to set up. Fine to begin with |

Which one? A studio with clients: `claude`. One own site and always at the same computer: `desktop`. Somebody who lives on GitHub: `github`. In doubt: `asked`, and change it in a month.

**The repository**: private, and one of its own (`site-care`), not the one of a site. A push to the repository of a site can put that site live again, and the file of a client does not belong in it.

### `claude`
1. The folder is committed and pushed to the default branch: a run starts from a fresh copy of that.
2. Allow the addresses that `setup` printed, in the network settings of the environment the task runs in. Without that every site is "not seen".
3. Make the task, with the tool you have for it or with `/schedule`; or they make it themselves on claude.ai/code/routines. The repository, the time that `setup` proposed, and as text the line that `setup` printed. That line gives leave to push the folder to the default branch: without it a run pushes to a branch of its own, and the next one starts without a memory.
4. Notifications: turn on the one for the phone if the tool or the page offers it. `RUN.md` asks for a message only when something is new.
5. Start it once by hand, read the result, and look whether the commit is there.

These things change. In doubt, look at code.claude.com/docs before you promise something.

### `desktop`
In the app: Code, Scheduled, New task, on this computer, in the folder that holds `care/`. The text is the line that `setup` printed. The folder needs no git; with git, put `"git": true` in `care.json` and it commits as well.

### `github`
`setup` writes `.github/workflows/site-care.yml`. It has to be on the default branch. It fails when something is new, on purpose: that is what makes GitHub send a mail, to whoever last changed the schedule. So check that their GitHub mails about failed workflows are on. The time is in UTC and GitHub can be late. The report of the month: they ask you, in that repository.

## care.json

```json
{
  "lang": "nl",
  "how": "claude",
  "often": "weekly",
  "watch": ["works", "changes", "speed", "aging"],
  "report": ["pdf", "mail"],
  "branch": "main",
  "sites": [
    {
      "id": "bakkerij-noor",
      "name": "Bakkerij Noor",
      "address": "https://…",
      "whose": "client",
      "contact": "Noor",
      "lang": "nl",
      "key": ["/", "/bestellen", "/contact"],
      "must": [
        { "page": "/", "text": "013 - 123 45 67" },
        { "page": "/bestellen", "text": "Bestel voor morgen" }
      ],
      "ignore": ["^Nog \\d+ plekken"],
      "max": 60
    }
  ]
}
```

- `often`: daily, weekly, monthly, asked. The first check of a month is always a full one.
- `key`: two to six pages, looked at every time, also as a picture. `must`: words that have to stay, exactly as a visitor reads them.
- `ignore`: lines that are different every day, as a pattern. What differs between two visits a moment apart it learns by itself.
- `max`: how many pages a full check opens, 60 if you leave it out. A large shop: the pages that matter in `key`, and 100 to 150 here.
- `lang` of a site is the language of its report; the one above is yours.
- `access`: see `access.md`. `git`: only for `desktop`.
- Messages exist in English, Dutch and German. For another language put sentences in `"words"` (the keys are in `scripts/words.mjs`, with `{page}` for what differs) and `"report_words"` (the keys at the top of `scripts/report.mjs`).

Another site later: add it, run `setup` again, and do a full check of that one. For the cloud: allow its address too. After an update of this plugin, `setup` also puts the new tools in the folder.

## What the folder holds

```
care/
  care.json      what you answered
  RUN.md         what a run does, step by step
  tools/         the scripts, so that a run needs no plugin
  <site>/
    log.jsonl    one line per check
    open.json    every problem, from the first time seen until solved
    last.json    what the site said at the last full check
    shots/       how it looked, and before and after when that changed
    reports/     what went out
```
