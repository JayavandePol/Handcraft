# What makes a text sound generated

A text sounds generated when its words could have been chosen without knowing the subject, the reader or the writer. Most items below are fine once; the problem is that they arrive by default, together, and in every text. Ids match `scripts/check.mjs`. **FIX** has to go. **LOOK** is a question: keep it when you can say in one sentence why this text needs it.

## The swap test

Put another name above the text. If it still works, it says nothing yet. Do this for the whole text, then for the first line, then for every claim.

## Hidden characters

Generated and copied text often carries characters nobody sees. They make the text detectable, break search and screen readers, and show up as odd gaps or question marks elsewhere. `scripts/clean.mjs` removes them; it never touches visible words.

| id | | What it is |
|---|---|---|
| `hidden-char` | FIX | Zero-width space, joiner or non-joiner outside emoji, word joiner, byte order mark in the middle, soft hyphen, direction marks, invisible operators, tag characters and variation selectors that hide data |
| `odd-space` | FIX | Narrow no-break space, en and em spaces, thin and hair spaces, ideographic space. A normal no-break space is reported only when it is not between a number and its unit |
| `homoglyph` | FIX | A Cyrillic or Greek letter that looks Latin inside a Latin word: а е о р с х у і |
| `chat-leftover` | FIX | "Certainly!", "Here is a…", "I hope this helps", "Let me know if…", "As an AI", "Natuurlijk! Hier is…", "Ik hoop dat dit helpt" |
| `placeholder` | FIX | [Name], [Bedrijf], {{field}}, XX%, Lorem ipsum, and `[CHECK: …]` still in the text. Fill it or ask |

## Punctuation and layout

| id | | Instead |
|---|---|---|
| `em-dash` | FIX | The best-known tell. Use a comma, a colon, a full stop or brackets. In Dutch a spaced en dash ( – ) is correct typography, but once per text at most |
| `dash-habit` | LOOK | More than two spaced dashes. One thought per sentence |
| `question-reveal` | LOOK | "The result? …", "Het geheim? …", "Why does this matter? Because…". State it |
| `exclaim` | LOOK | More than one exclamation mark per hundred words. Let the fact carry the excitement |
| `emoji-bullet` | LOOK | ✅ 🚀 👉 💡 🔥 at the start of lines. Write sentences, or use a plain list where a list helps |
| `arrow` | LOOK | → in running text. Write the verb |
| `bold-lead` | LOOK | Every bullet starting with a bold label and a colon. That is a slide, not a text |
| `markdown` | FIX | Asterisks, hashes or bullets in a text for LinkedIn, Instagram, an email or plain text. They show as characters there |
| `unicode-bold` | FIX | 𝗕𝗼𝗹𝗱 or 𝘪𝘵𝘢𝘭𝘪𝘤 letters made from maths symbols. Screen readers spell them out and search cannot find them |
| `title-case` | FIX (Dutch) / LOOK | Headings With Every Word Capitalised. Dutch never does this; in English use sentence case unless the house style says otherwise. Not checked in German, where every noun has a capital |
| `hashtag-pile` | LOOK | More than five hashtags, or hashtags inside sentences. Three that people actually follow, at the end |

## Words and phrases

Use these only when they are the plain, exact word, which is rare. `check.mjs` knows the lists below.

**English, `buzzword`** (LOOK): delve, tapestry, testament, realm, landscape (figurative), navigate (figurative), elevate, unlock, unleash, seamless, robust, leverage, harness, embark, journey (figurative), game-changer, cutting-edge, revolutionise, transformative, pivotal, crucial, vital, foster, empower, holistic, synergy, multifaceted, intricate, vibrant, bustling, nestled, boasts, showcase, underscore, meticulous, commendable, paramount, myriad, plethora, bespoke, curated, ever-evolving, fast-paced, dynamic, innovative, world-class, best-in-class, state-of-the-art.

**English, `stock-phrase`** (FIX): in today's fast-paced world, in the ever-evolving landscape, it's important to note, it's worth noting, plays a crucial role, a testament to, rich tapestry, embark on a journey, look no further, let's dive in, dive into, in conclusion, at the end of the day, here's the thing, here's why, the best part?, let that sink in, I'm thrilled to announce, I'm excited to share, I'm humbled, without further ado, whether you're a … or a …, take your … to the next level, unlock the power of, the power of, more than just a.

**Dutch, `buzzword`** (LOOK): naadloos, cruciaal, essentieel, van cruciaal belang, onmisbaar, baanbrekend, revolutionair, transformatief, holistisch, synergie, innovatief, toonaangevend, state-of-the-art, op maat gemaakt, ontzorgen, passie, gepassioneerd, uniek, optimaal, krachtig, betoverend, verborgen parel, levendig, bruisend, ongeëvenaard, zorgvuldig samengesteld, next level, game changer.

**Dutch, `stock-phrase`** (FIX): in de snel veranderende wereld van, in het huidige digitale landschap, in de wereld van vandaag, duik in, laten we eens kijken, laten we erin duiken, het is belangrijk om op te merken, het is vermeldenswaard, speelt een cruciale rol, een bewijs van, een rijk palet, til … naar een hoger niveau, naar een hoger niveau tillen, een wereld van verschil, of je nu … of …, ontdek de kracht van, ontgrendel, stap in de wereld van, in het hart van, kortom, samenvattend, al met al, in een notendop, maar dat is niet alles, hier is waarom, laat dat even bezinken, ik ben trots om te delen, ik ben verheugd om aan te kondigen, klaar om … ?, benieuwd hoe?, kwaliteit staat bij ons voorop, uw partner in, jouw partner voor.

**Dutch, `calque`** (FIX): English sentences in Dutch words. aan het eind van de dag (uiteindelijk), dat maakt sense / dat maakt zin (dat klopt, dat is logisch), voel je vrij om (je mag gerust), in termen van (wat betreft), neem een kijkje (kijk), dit is waar X binnenkomt (hier helpt X), heb een geweldige dag, ik kijk ernaar uit om (ik verheug me erop), het is aan jou, laat me je vertellen, op het einde van de dag, excited, impact maken (effect hebben, verschil maken), een verschil maken (verschil maken).

**German, `buzzword`** (LOOK): nahtlos, maßgeschneidert, ganzheitlich, innovativ, zukunftsweisend, wegweisend, bahnbrechend, revolutionär, transformativ, Synergie, essenziell, unverzichtbar, einzigartig, Leidenschaft, leidenschaftlich, optimal, State of the Art, Mehrwert, Game Changer, Next Level, facettenreich, pulsierend, vielfältig, Herzstück, eintauchen, die spannende Reise.

**German, `stock-phrase`** (FIX): in der heutigen schnelllebigen Welt, in der sich ständig wandelnden Welt, in einer Welt, in der, es ist wichtig zu beachten, es ist erwähnenswert, spielt eine entscheidende Rolle, ein Zeugnis für, tauchen Sie ein in, lassen Sie uns eintauchen, auf das nächste Level, egal ob … oder, entdecken Sie die Kraft, entfesseln, Ihr Partner für, Qualität steht bei uns an erster Stelle, zusammenfassend, abschließend lässt sich sagen, alles in allem, kurz gesagt, aber das ist noch nicht alles, hier ist der Grund, bereit, … ?, der Schlüssel zum Erfolg, ich freue mich, euch mitteilen zu dürfen, ich bin stolz, … zu verkünden, mit Herz und Seele.

**German, `calque`** (FIX): English sentences in German words. Sinn machen (Sinn ergeben, stimmen), am Ende des Tages (letztlich), in 2026 (2026, im Jahr 2026), einen Unterschied machen (etwas bewirken), fühl dich frei (du kannst gern), das ist, wo (hier), hab einen schönen Tag, ich erinnere das (ich erinnere mich daran), Impact (Wirkung), excited.

## Sentences and structure

| id | | Instead |
|---|---|---|
| `not-but` | LOOK | "It's not X, it's Y", "Geen X, maar Y", "Niet alleen X, maar ook Y", "Nicht nur X, sondern auch Y", more than once. Say what it is |
| `triad` | LOOK | Lists of three by reflex: "fast, simple and reliable". Two strong ones, or one with proof |
| `opener` | FIX | "In today's…", "Imagine…", "Have you ever wondered…", "Stel je voor…", "Heb je je ooit afgevraagd…", "We leven in een tijd waarin…", "Stellen Sie sich vor…", "Hast du dich jemals gefragt…", "Wussten Sie, dass…". Start with the fact, the scene or the point |
| `closer` | LOOK | "In conclusion", "Thoughts?", "Agree?", "What do you think?", "Wat vind jij?", "Herkenbaar?", "Fazit:", "Was denkt ihr?". End on the last thing worth saying |
| `even-rhythm` | LOOK | Every sentence about the same length. Vary on purpose |
| `one-liners` | LOOK | Nearly every paragraph a single sentence on its own line. Some, yes; all of them reads like a template |
| `hedge` | LOOK | "may potentially", "could possibly", "kan mogelijk", "wellicht eventueel", "könnte möglicherweise", "eventuell vielleicht". Say it or don't |
| `intensifier` | LOOK | truly, really, incredibly, absolutely, echt, ontzettend, enorm, super, wirklich, unglaublich, extrem, total, more than one per hundred words |
| `long-sentence` | LOOK | Over 30 words (25 in Dutch, 28 in German, for a broad audience). Split it, unless the length is the point |
| `passive` | LOOK | "Er wordt…", "is being…", "Es wird…", "wird … durchgeführt", many times. Say who does it |
| `nominal` | LOOK | Dutch: "het uitvoeren van", "zorg dragen voor", "overgaan tot". German: "zur Durchführung bringen", "Berücksichtigung finden", "eine Prüfung vornehmen", "in Erwägung ziehen". Use the verb |

## Also, by ear

- **Symmetry.** Every paragraph the same length, every list the same number of items, every heading the same shape.
- **Upbeat about everything.** Real writers have an opinion, a doubt, a limit. Name what it is not for.
- **Abstract nouns doing the work**: solutions, experience, quality, value, journey, impact. Replace each with the thing itself.
- **The summary at the end** of something short enough to remember.
- **Praise of the reader's question** or of the topic: "Great question", "Wat een mooi onderwerp".
- **Fake specificity**: a number with no source, a "study shows", "experts agree".
- **One voice for everyone.** A baker and a law firm should not sound alike.
