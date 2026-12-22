---
name: handcraft-motion
description: Makes short films that look directed instead of generated - videos for Instagram, TikTok, YouTube Shorts and ads, product and app films, a logo that moves, and seamless loops for a website. Asks what the film is for, what material there is (only words, photos, clips or nothing) and what it should sound like (silent, the user's own music cut on the beat, or simple sound made by code), shows the storyboard in words, waits for a yes, then makes real video files (mp4, webm, gif, or with a transparent background) and checks reading time, safe areas, contrast and flashes. Use when the user asks for a video, reel, story, short, ad, motion design, animation as a file, animated logo, logo reveal, intro, product film, explainer, or a background video for a site. Not for animation inside a web page (that is design) and not for slides (that is slides).
argument-hint: "[subject, photos, clips or logo] [social | product | logo | loop]"
---

# Motion

A short film is one idea that needs time to be told. Find the idea, agree on it in words, then make it. A film here is a web page that can show any moment of itself; the tools take the pictures and make a video of them. Everything is in `${CLAUDE_SKILL_DIR}`; paths such as `references/…` start there.

## What is in here

- `references/brief.md`: the questions, the four kinds of film, sizes, how a storyboard looks.
- `references/craft.md`: ideas, timing, type in motion, what gives a generated video away.
- `references/film.md`: how to write the film page: `f.to`, `f.scene`, clips, loops, and every option of the tool.
- `references/sound.md`: silent, their own music, or sound made by code, and who may use which music.
- `films/`: six finished films to learn from, each with its pictures (`films/<name>/film.webp`). `clock` (only words, a clock hand changes the scenes), `swell` (four photos in strips that roll like waves), `cone` (one product, cut out, words behind it), `tour` (an app screen, one job from beginning to end), `seven` (a logo that puts itself together, transparent), `dune` (a drawn loop for a website).
- `kit/film.js` runs the film. `scripts/film.mjs` checks and renders it. `scripts/sound.mjs` finds the beat in a song.

Needs Node 22, Chrome (or Edge, Chromium) and `ffmpeg`. Check `ffmpeg -version` first; when it is missing, say how to install it on their computer and wait.

## The six steps

### 1. Ask
Together, with your question tool when you have one, and wait for the answers:

1. **What is it for?** A video for social media or an ad, a product or app film, a logo that moves, a loop for a website.
2. **What is there to work with?** Only words, photos, clips they filmed, a logo file, or nothing yet. This differs for every project, so always ask, and ask where the files are.
3. **What should it sound like?** Always ask. Silent; their own music, with the cuts on the beat; or simple sound made by code.
4. **What does somebody do or know after watching?** One thing. Offer what you expect as the first answer.

Ask only when you do not know and it matters: where it is shown (that sets the size), how long, the date or price that has to be in it. A loop for a website has no sound: do not ask question 3 there. Is there a `brand/` folder or a site? Read it first.

### 2. Storyboard
With `references/brief.md` and `references/craft.md`. Show it in the chat: the idea in one sentence, then a line per scene with the seconds, what you see, how it moves, the exact words and what you hear. And what is still missing.

**Then stop and wait for a yes.** Nothing is made before that.

### 3. Build
Make a folder for the film, copy `kit/film.js` into it, and write `film.html` with `references/film.md`. Look at the pictures of one or two films in `films/` that come close, read their code, and make something that belongs to this subject. Never hand over one of them with other words in it.

### 4. Look
```bash
node "${CLAUDE_SKILL_DIR}/scripts/film.mjs" film.html --look
```
Every FIX goes, every LOOK gets an answer. Then open `.film/<size>.jpg`: twelve moments in a row. Are the first picture and the last one worth a poster? Can you follow the story without sound? Do the words cover a face or the thing it is about, in any size? Does one thing move at a time? Look closer at a change you doubt with `--from 3 --to 4.5 --draft` and a few frames of it.

### 5. Draft, then the real one
```bash
node "${CLAUDE_SKILL_DIR}/scripts/film.mjs" film.html --draft --sound made    # small and quick, for a first opinion
node "${CLAUDE_SKILL_DIR}/scripts/film.mjs" film.html --sound made            # or --sound song.mp3, or --sound silent
```
Send the draft and ask what has to change. After that the real one, in every size they need (`--for reel,post,wide`). Each size gets its own look at step 4: a high film cut wide is not a wide film.

### 6. Hand over
The files, what each is for, how long and how large. Say what you could not check: you see pictures, you do not hear the film or watch it on a phone. Ask them to do that once, with the sound on and off. For ads, let them hold it against the template of the platform itself. Keep `film.html`; remove `.film/`.

## Always

1. **Storyboard first, film after the yes.**
2. **One idea, one film.** If you cannot say it in one sentence, it is two films.
3. **It works without sound.** The words are in the picture. Sound makes it better, never clearer.
4. **The first picture already says something.** No fade from black, no logo first, no empty ground.
5. **Movement means something.** The hand of a clock wipes, a wave rolls, a cursor clicks. If it could be in any film, find another.
6. **Give people time to read.** Then the next thing, and not both at once.
7. **Nothing invented.** No made-up reviews, numbers, customers or awards. A screen shows what the product really does.
8. **Never more than three flashes in a second.** That is dangerous for some people.
9. **Only music and pictures they may use.** Ask where it comes from. A song from the app itself is added in the app.
10. **Real people stay as they are.** Do not change a face or a body, and put nobody in a place or a role they did not have.

## Order of authority

What the user says → the facts → the approved storyboard → `brand/` → House style → this skill.

## House style

Empty for now. What the user wants in every film goes here, one line each. Add something only when they ask for it.
