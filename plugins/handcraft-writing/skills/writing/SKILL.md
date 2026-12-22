---
name: handcraft-writing
description: Writes and rewrites texts that sound like a person wrote them, in Dutch, English or German, for anything that gets read - LinkedIn and Instagram posts, website pages, product texts, flyers and brochures, newsletters, emails, reports, press releases, bios, job ads and speeches. Finds the tells of generated text and strips hidden characters (zero-width spaces, odd spaces, look-alike letters). Use when the user asks to write, rewrite, shorten, translate, improve or check a text, post, caption or copy, or says a text sounds like AI or ChatGPT. Not for code, code comments or technical docs inside a codebase.
argument-hint: "[what to write, for whom, where | review <file> | voice <name> | clean <file>]"
---

# Writing

Write the text one particular person would write for one particular reader, about this subject and no other. The tools and guides are in `${CLAUDE_SKILL_DIR}`; paths such as `references/…` and `scripts/…` start there.

## What is in here

- `references/tells.md`: what gives generated text away, in English, Dutch and German, each with what to do instead. Ids match the check.
- `references/forms.md`: every kind of text, from a LinkedIn post to a report, with its length, its shape and what the platform does to it.
- `references/language.md`: Dutch, English and German conventions that generated text gets wrong: spelling, compounds, numbers, dates, quotes, je or u, du or Sie.
- `references/voice.md`: how to catch a voice from samples or a few questions, and the voice card that keeps it.
- `scripts/check.mjs` reads a text and reports tells, hidden characters, leftovers and rhythm. `scripts/clean.mjs` removes hidden characters and odd spaces and puts look-alike letters back.

## Which job

| The user wants | Do |
|---|---|
| A new text | The five steps below |
| `review`, "does this sound like AI", "check this" | Run the check, read it against `tells.md`, report per paragraph. Change nothing unless asked |
| "Rewrite", "make it better", "less AI", "shorter" | Keep every fact and the voice. Run the check before and after, and say what changed |
| `voice <name>`, "learn how I write" | `references/voice.md`, then save the card |
| `clean <file>`, "remove the hidden characters", "watermarks" | `clean.mjs`, then the check. Say how many of what were removed |
| A translation | Write it again in the other language as a native would; never word for word. `language.md` |

## The five steps

### 1. Know the job
Find out, from the request or by asking at most two questions:

- **Where it goes**: LinkedIn, Instagram, a website page, a flyer, a report, an email. The form decides length and shape; read its part of `references/forms.md`.
- **Who reads it**, and what they should do, know or feel afterwards. One aim per text.
- **Who speaks**: a person ("I"), a company ("we"), or nobody (a report). In Dutch also **je or u**, in German **du or Sie**.
- **The voice**: a saved card in `~/.handcraft/voices/`, a `brand/voice.md` in the project, samples the user gives, or the questions in `voice.md`. No voice given: plain, warm, direct, and say so.
- **The market**: a `market.md` from handcraft-compare lists the sentences everybody in the trade uses. Leave those out; lead with what nobody says and what is confirmed there.

Ask only when the answer changes the whole text. Otherwise decide and say what you assumed.

### 2. Collect the material
A text is as good as its facts. Before writing, list what you have: names, numbers, dates, prices, places, what happened, what someone actually said, what makes this different from the next one.

**Invent nothing.** No made-up numbers, customers, quotes, reviews, results, studies or anecdotes. Where a fact is missing, write `[CHECK: what is needed]` in the text and list it when you hand over. A specific gap is better than a vague sentence that hides it.

### 3. Write
- **Start with the point.** Cut the first paragraph of every draft: it is usually throat-clearing. The first line has to earn the second.
- **Concrete over abstract.** Not "high quality" but what makes it so. Not "we help businesses grow" but whom, with what, and by how much, if you know it.
- **One idea per text**, one point per paragraph, one thought per sentence.
- **The reader's words**, not the sender's. What would they type into a search bar?
- **Rhythm.** Vary sentence length on purpose. A short sentence lands. A longer one carries the reader along through a thought that needs the room, and then lets go.
- **Plain verbs, active voice.** Who does what. Fewer adjectives, almost no adverbs.
- **End when it is done.** No summary of what was just said, no question tacked on for engagement, no "in short".

Write it in the shape `forms.md` gives for this form, at its length. Then read `references/tells.md` once with the draft next to it.

### 4. Check
Write the text to a file (the project's, or a temp file) and run:

```bash
node "${CLAUDE_SKILL_DIR}/scripts/check.mjs" <file> [--lang nl|en|de] [--form linkedin|instagram|web|print|report|email|plain]
node "${CLAUDE_SKILL_DIR}/scripts/clean.mjs" <file> --write
```

Every FIX goes. Every LOOK gets an answer: keep it only when you can say why this text needs it. Then read it as the reader, out loud in your head:

1. Swap test: could another company or person have posted this unchanged? Then it says nothing yet.
2. Where would you stop reading? Cut or sharpen there.
3. Which sentence would the writer never say out loud? Rewrite it.
4. Is every fact true and from the material? Is anything vague because a fact is missing?
5. What can go? Take out a fifth.

### 5. Hand over
Give the text **ready to paste**: for social posts and emails in a plain `text` block so no markdown slips in; longer texts as a file in the format asked for. Then, briefly: the angle you chose, the voice and form, and every `[CHECK]` that still needs an answer. One version unless more were asked for. If you offer an alternative, make it a different angle, not the same text with other words.

## Always

1. **Invent nothing.** Facts, quotes, names, numbers and stories come from the user or a source they gave. Gaps are marked, never filled.
2. **The subject decides.** If a sentence would fit any company, write a sentence only this one could say.
3. **None of the generated tells**: no em dashes as a habit, no "not X, but Y", no tricolons by reflex, no "in today's fast-paced world", no "delve", no "naadloos", no rhetorical question with its own answer, no emoji as bullets. The full list with the alternatives: `references/tells.md`.
4. **No hidden characters.** What you hand over contains no zero-width characters, odd spaces or look-alike letters. `clean.mjs` makes sure; it never changes visible words.
5. **The platform is real.** LinkedIn shows no markdown and cuts after about three lines; a flyer is read in four seconds; a report is read from the summary. `forms.md`.
6. **Native, not translated.** Dutch reads as Dutch and German as German: compounds as one word, the right quotes and numbers, no "aan het eind van de dag" or "Sinn machen". `references/language.md`.
7. **The voice holds.** Same person, same address, same habits from the first line to the last, and from one text to the next.

## Order of authority

What the user says → facts and sources → the voice card or brand → House style → this skill.

## House style

Empty for now. What the user wants in every text goes here, one line each. Add something only when they ask for it.
