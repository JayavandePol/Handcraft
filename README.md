<p align="center">
  <img src="assets/banner.svg" alt="handcraft" width="100%">
</p>

<p align="center">
  <strong>Handmade skills for Claude Code.</strong><br>
  Each one teaches Claude to do one kind of work with care. Install only the ones you want.
</p>

<p align="center">
  <a href="#install">Install</a> &nbsp;·&nbsp;
  <a href="#skills">Skills</a> &nbsp;·&nbsp;
  <a href="#add-a-skill">Add a skill</a> &nbsp;·&nbsp;
  <a href="#license">License</a>
</p>

<br>

## Install

Add the collection to Claude Code once:

```
/plugin marketplace add JayavandePol/Handcraft
```

Then install a skill by name:

```
/plugin install design@handcraft
```

## Skills

| Skill | What it does | Run it with | Status |
| :-- | :-- | :-- | :-- |
| [**design**](plugins/design/skills/design/SKILL.md) | Designs interfaces with a point of view, from first direction to final check. | `/design:design` | Draft |

A draft skill only runs when you type its command. Once it is finished, Claude can also pick it up by itself when your request calls for it.

## How it fits together

Every skill is its own plugin, so installing one never brings in the others.

```
handcraft
├── .claude-plugin
│   └── marketplace.json         the list of everything you can install
└── plugins
    └── design
        ├── .claude-plugin
        │   └── plugin.json      name, version and description
        └── skills
            └── design
                └── SKILL.md     the instructions Claude follows
```

## Add a skill

1. Copy `plugins/design` and rename both `design` folders to the name of your skill.
2. Update `name` and `description` in `plugin.json`, and set `version` to `0.1.0`.
3. Write `SKILL.md`, starting with its own `name` and `description`. The description is what Claude reads to decide when to use the skill, so name the situations it is for.
4. Add the plugin to `marketplace.json` and to the table above.
5. Try it from your local copy before you push:

   ```
   /plugin marketplace add ./
   ```

Raise `version` in `plugin.json` with each release. People who already have the skill only get your changes when that number goes up.

## License

[MIT](LICENSE). Use it, change it, share it.
