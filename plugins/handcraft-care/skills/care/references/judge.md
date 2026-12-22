# What a finding means

The script says what is different. You say what it means, and whether it is worth somebody's time.

## Three levels

- **now**: visitors, orders or money are lost at this moment, or somebody else may be in the site. Tell them today.
- **soon**: it breaks later, or puts people off a little every day. This week.
- **know**: nice to know. In the list, never in a notification.

Only something **new** in now or soon is a reason to disturb somebody. What is still open comes back in the report, not every week.

## Before you say it

Open the page yourself, as a visitor. Then:

| It says | Look first | What it can be |
|---|---|---|
| does not open | Open it once more. What does the visitor see? | The host has a fault, an invoice was not paid, the domain ran out, an update went wrong |
| keeps this check out | Does it open in a normal browser? Then nothing is wrong | A firewall that stops programs. Ask whoever manages it to let the check in, or accept it |
| the address leads somewhere else | Who made that? | A move, or the site was taken over. **Do not log in anywhere from that page** |
| an important text is gone | Is it there in other words? | Somebody rewrote it, or a block fell out. In other words: change `must` |
| the bank account changed | Never decide this yourself. **Call the owner**, on a number you already had, not one from the site | A new account, or fraud |
| words that do not belong | Look at the source, they are often invisible | A break-in: change passwords, call the host, put back a clean copy, look at who has access. It can also be a real article about the subject |
| many new pages | Look at three of them | A break-in, or somebody put a catalogue online |
| hidden from Google | One page or all? | A page that is not finished, or a box that was ticked at an update |
| the form is gone | Look on a phone and a large screen | An update of a form plugin. Until it is solved: the mail address in its place |
| an empty screen | Look at the picture in `shots/` | A script that fails |
| domain or mail | The note says what and which value | Somebody changed something at the domain. Did they mean to? |
| a dead link | Try it | The page moved: send visitors on to the new address |
| heavier or slower | Which picture, video or script is new? | A photo straight from the camera, a chat window, a new cookie notice |
| old text | Is the date really over? | A holiday, an offer, an event. The most seen and the easiest to solve |
| a figure fell | Same fall last year? What changed on the site that month? Look in `log.jsonl` | A page that is gone, a holiday, a campaign that ended, or measuring that stopped |
| a security hole | Is that part used on the site at all? | Update it, first on a copy |

## Changes

A change is not a mistake. Somebody works on the site, and that is good. Look whether a change **belongs together**: a new price on one page and the old one on another; a new phone number at the top and the old one below; a new page that nothing links to. That is what a person sees and the script does not.

A picture that changed: open before and after. Is something on top of something else, is a photo gone, is it only another photo?

## What it cannot see

- What happens between two checks. For a shop that has to be open every minute, a service that looks every minute is needed as well; say so.
- Whether a form or a payment arrives. It sees that the form is there and never sends it. Propose that the owner sends one themselves every month.
- Behind a login, in the basket, in another country.
- `Not seen: …` at the bottom of a check says what was skipped. That is not "in order". In a cloud session the certificate and www can often not be seen; from a computer they can.

## Say it like this

> **Bakkerij Noor**: the order form has been gone since Monday. Visitors see an empty space between the text and the footer and cannot order. It looks like the form plugin; the host updated it on Sunday. First put the phone number there, then let the plugin go back one version.

What, since when, what a visitor notices, what to do first. Guess at a cause only when you say that it is a guess.
