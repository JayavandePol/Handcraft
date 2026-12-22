# Sound

Always ask which of the three, except for a loop on a website and a gif.

## Silent
`--sound silent`. Good for ads in a feed and for films that get a song inside the app. Many people watch without sound anyway.

**They want a song from Instagram or TikTok itself.** You cannot put it in the file, and they may not either. Deliver the film silent, and give the moments of the cuts, so they can shift the song until it fits: "cuts at 2.0, 4.0 and 6.0 seconds; that is a song of 120 beats a minute". Songs in the library of an app are often not allowed for businesses and ads: they have to look for the music that is marked for commercial use.

## Their own music
```bash
node "${CLAUDE_SKILL_DIR}/scripts/sound.mjs" beats song.mp3 --from 32
```
It finds the tempo, every beat, the strong ones (the one of each bar, a guess) and the loud parts, and writes `song.beats.json` beside the song. `--from 32` starts the film at second 32 of the song: choose just before a loud part. After that `f.beat(4)` in the film is the fourth beat of the song.

Then `--sound song.mp3`. The film uses the beats by itself, sets the loudness that platforms use (about -14 LUFS), and fades out at the end.

- Cut on strong beats, not on all of them. Every second bar is calm, every bar is lively, every beat is a headache.
- Put the largest moment on the loudest moment.
- "Not sure" means there is no clear beat. Ask which second something happens, and cut there.
- Sounds of `f.cue` are not mixed with their music.

**Ask where the music comes from.** Bought, made by themselves or free to use: fine, and write the name and the licence in the hand-over. A song from the radio, or from a streaming service: not allowed without permission, also not for five seconds. Say so and offer the other two.

## Sound made by code
`--sound made`. Nobody owns it, so it can be used everywhere. It is simple: a few clean sounds, and a quiet bed when you want one. It does not replace a composer; say that.

| `f.cue(at, …)` | What it is | For |
| --- | --- | --- |
| `hit` | A soft low knock | Something lands, a scene is there |
| `tick` | A short dry click | A clock, a counter, a click |
| `pop` | A small bubble, `{ note: 72 }` | Something small appears. Go up a scale for a row |
| `whoosh` | Air, loudest at the moment itself, `{ dur: 0.8 }` | Something large passes |
| `rise` | Goes up and stops at the moment itself, `{ dur: 1.4 }` | Before the one big moment |
| `chime` | A small bell, `{ note: 79 }` | The end, a message, a yes |
| `type` | A key | Typing |

`{ gain: 0.5, pan: -0.4 }` for softer and to the left. `note` is a MIDI number: 60 is middle C.

Bed: `bed: { mood: 'light', gain: 0.22 }` in the options, together with `bpm`.

- Fewer than you think. Not every movement makes a sound. The strongest film has one sound people remember.
- The sound comes with the contact, not with the start of the movement.
- You cannot hear it. Say that, and ask them to listen on a phone.
- To hear them all: `node sound.mjs try sounds.wav`.
