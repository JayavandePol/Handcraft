# Brief and storyboard

## Four kinds of film

| Kind | Length | Size (`--for`) | What it has to do |
| --- | --- | --- | --- |
| **Social or ad** | 6 to 15 s | `reel` 1080×1920; `post` 1080×1350 or `square` for the feed; `wide` for YouTube | Say something in the first second, one thing in total, end with what to do |
| **Product or app film** | 10 to 30 s | `wide` 1920×1080 for a site, `reel` for a phone | Show one job from beginning to end, with the real thing |
| **Logo that moves** | 2 to 4 s | `alpha`: transparent .mov, .webm and .png | Show why the logo looks the way it does, then stand still |
| **Loop for a website** | 6 to 12 s | `site`: .webm, .mp4 and a picture | Be there without asking for attention. No words, no sound, no seam |

`gif` is for places that take nothing else, such as mail. It is large and has no sound.

Longer than asked is never better. Two scenes too many? Take out the weakest one, do not speed everything up.

## What there is to work with

- **Only words.** Then type is the picture. One typeface with a strong character, two sizes, one idea about how the words behave. See `films/clock`.
- **Photos.** Look at every one. Four good ones carry twelve seconds. Large photos only (at least as wide as the film). Cut out one thing and it can move by itself. See `films/swell` and `films/cone`.
- **Clips.** Look at each one first: `ffmpeg -i clip.mov -vf "fps=1,scale=320:-1,tile=6x3" -frames:v 1 clip.jpg` gives eighteen moments of it. Write down the good seconds, and choose from those. Most clips have one good second and a half. Never stretch them; crop on what matters with `object-position`.
- **A screen or an app.** Build the screen again in HTML with the real words and one real job, so it stays sharp when you come close. Show only what the product does. See `films/tour`.
- **Nothing.** Ask for three photos made with a phone, and say of what. If that is not possible: type, or something drawn on a canvas. See `films/dune`. No stock handshakes.

## The storyboard

In the chat, in this shape:

> **Idea.** The day runs past on a clock. Everything closes, and the library is still open.
> **10 seconds, 1080×1920, sound made by code: a tick on every minute.**
>
> | Seconds | You see | It moves | Words | You hear |
> | --- | --- | --- | --- | --- |
> | 0 to 2 | 09:00, very large, on yellow | The minutes tick | You are at work. | A tick on each beat |
> | 2 to 4 | 17:30 on light blue | The hand of a clock wipes the yellow away | So is everybody else. | Air, then a knock |
> | 4 to 6 | 20:00 on orange | The same hand | The shops are shut. | The same |
> | 6 to 10 | 23:58 on night blue, then 00:00 | The hand, then only the minutes | The library is open until one. | One clear bell at midnight |
>
> **Missing:** the opening hours, are they right on a Sunday too?

Test it before you show it:
- Read only the words. Is that the message?
- Cover the words. Do you still see what it is about?
- Could a competitor use this film with their own logo? Then the idea is not about them yet.
- Is the last thing what they should do or remember?

## Words

Short. Six words in a scene is a lot. Say it as the client would say it at the counter. No "Discover", "Elevate", "Introducing", "The future of". A price, a day and a place are worth more than an adjective. If `handcraft-writing` is there, use it for the texts.
