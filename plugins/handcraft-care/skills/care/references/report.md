# The report

Made for somebody who pays for care and has five minutes. Two pages, sometimes one, never a list of everything that was in order.

`S` is the folder with the scripts: `care/tools/scripts` in a scheduled run, `${CLAUDE_SKILL_DIR}/scripts` in a session with the plugin.

1. **The facts**
   ```
   node S/report.mjs <site> 2026-11 --facts --dir care
   ```
2. **The words**, in `care/<site>/reports/2026-11.json`, in the language it says:
   ```json
   {
     "title": "The order form was gone for a day",
     "say": "On 9 November the form was gone after an update. The next day it was back. Nothing else needed anybody.",
     "notes": { "form-1abc": "The new version did not work with your theme. We went back one version." },
     "advice": [ { "what": "Send yourself an order every month", "why": "We see that the form is there, not that it arrives.", "work": "You: 2 minutes" } ],
     "mail": "Hi Noor, …",
     "by": { "name": "…", "contact": "…", "logo": "brand/logo.svg" }
   }
   ```
3. **The PDF**
   ```
   node S/report.mjs <site> 2026-11 --dir care      (--brand brand/tokens.css for the colours of the studio)
   ```
   Every FIX goes, every LOOK gets an answer. Open the picture it names and look at every page.
4. **Never send it yourself.** Give the PDF and the mail to the user; they send it.

For a year: the same with `2026`. Is it in a scheduled run and do you not know who sends the report or what was done? Leave `by` and `notes` out, and say in your message what the user can add.

## The words

- **title**: what this month was, in under 60 characters. The most important thing that happened, or simply "Nothing to do this month". Not "Monthly report".
- **say**: two or three sentences for whoever reads nothing else. What went wrong, whether it is solved, what they have to do.
- **notes**, per problem: what a visitor noticed and what was done. Only what you know. "We solved it" only when the user says that they did.
- **advice**: three at most, none is fine. What, why, and who does it with how much time. Something you can prove from the facts, not a service to sell. The same advice every month is not advice: leave it out after the second time, or ask why it is not done.
- **mail**: under 120 words. Starts with what they want to know, ends with what they have to do, or with nothing to do. No "I hope this mail finds you well".
- **skip**: problems that do not have to be in it. Something important that went wrong is always in it, also when it was your own fault.

No words from the trade: not "SPF record" but "who may send mail in your name". A quiet month gets a short report; do not fill it up.

## What it says and what it cannot say

The strip shows the days on which somebody looked, a tall block for a full check. "5 of 6 times the site opened" is true; "100% available" is not, and the script refuses it. Speed is measured on an imitated slow phone; it is good for comparing one month with another, not as a promise. Clicks go up and down with the season. Never say that care caused a rise.
