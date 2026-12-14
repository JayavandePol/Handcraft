# App screens: sidebars, rails, top bars, trees, tabs, records, settings, boards and drawers

For what people use after they sign in: task managers, people and HR tools, CRMs, admin panels, bot dashboards, booking back offices. A landing page tells a story once; an app screen is used fifty times a week. The rules shift with that: recognition over surprise, density over drama, and every control works.

`designs/crew`, `designs/docket` and `designs/brief` show the sidebar, rail, card grid, board and drawer working; `designs/rapport` (a CRM record with tabs and subtabs), `designs/counter` (top navigation with menus, a command palette and a bottom tab bar on phones), `designs/binder` (two sidebars and a tree) and `designs/fieldset` (settings) show the rest. `kit/shell.css` and `kit/shell.js` are the frame (`theme.mjs add <name> <dir> --kit shell`).

## The one big idea, on an app screen

It is still there, but it is the job of the screen, said in one sentence at the top of the work area: "Wednesday is two cooks short", "12 bugs, 3 due today", "Brand book: 4 of 8 subtasks done". Never a page title that only says "Dashboard". Everything else on the screen helps answer or act on that sentence.

## The frame

```
┌─────────┬──────────────────────────────────────────┐
│ brand ‹ │ ☰  title, range or date       search  +  │  bar: 56 to 64px, sticky
│ switch  ├──────────────────────────────────────────┤
│ nav     │                                          │
│ ─────   │  the work: list, board, card grid,       │
│ group ▾ │  calendar, or a table                    │
│  · item │                              ┌──────────┤
│  · item │                              │ drawer   │  details of one thing
│ ─────   │                              │          │
│ help    │                              │          │
│ you     │                              └──────────┤
└─────────┴──────────────────────────────────────────┘
```

### Sidebar
- **Width** 248 to 272px open, 64 to 72px as a rail. One button folds it, with the state remembered (`data-shell="name"` does this).
- **Top**: the brand mark and name, then the **switcher** for workspace, team, project or location, as a full-width button that opens a menu. The switcher shows the current choice in words, never only a logo.
- **Primary nav**: 3 to 6 places, each an icon and a word. Counts sit on the right in tabular figures, only where a number asks for action (unread, due, failing). "99+" means the number is no longer useful: show a dot or a filter instead.
- **Groups** fold with a chevron (`data-shell-group`, `aria-expanded`). Nested items hang from a thin line, like a tree.
- **Status filters** carry a shape as well as a colour: circle, triangle, square, star. Colour alone fails for one man in twelve.
- **Active place**: a filled background and `aria-current="page"`. Not only a coloured icon.
- **Foot**: help, settings and the signed-in person, pushed to the bottom.
- Separate blocks with one hairline and space, not with boxes inside boxes.

### Rail
- Icons only, centred, the same order as the open sidebar. Labels stay in the HTML (shell.css hides them visually), so screen readers and search still find them.
- Hover or keyboard focus shows a tooltip with the word and the count (shell.js draws it).
- A count becomes a dot on the icon.
- The switcher becomes a square button; its menu **flies out to the right** of the rail, with a mark, a name and one line of detail per entry. Drag handles only if dragging really reorders.

### Bar
The sentence or title, then the range or date control, then search (with its shortcut written out, such as Ctrl K), then the one main action. Secondary actions go in a menu with three dots and a name for screen readers.

### Phones
The sidebar becomes a drawer behind a menu button, with the focus kept inside, Escape to close, and the work area inert while it is open. Never a squeezed rail at 390px: icons without words on a phone are guesses. Choosing a place closes the drawer (links do this already; give buttons `data-shell-go`), choosing a filter keeps it open. When there are four or five places and nothing else, a bottom tab bar is the better choice.

### Top navigation instead of a sidebar
When there are five to seven places and each has a few pages under it, a bar across the top leaves the whole width to the work (shops, admin panels, anything with wide tables).
- The brand left, the places as buttons in the middle, search and the person right. The current place is marked with `aria-current="page"` and a line or a filled pill, never colour alone.
- A place with pages under it opens a **menu** (`data-shell-menu` and a `.shell-pop`): a short list for three to six pages, or a **mega menu** with two or three titled columns and a line of explanation per page when there are more. It opens on click, not hover, and closes with Escape and a click outside.
- **Breadcrumbs** under the bar once pages nest more than one level: each part a link, the last one plain text with `aria-current="page"`.
- On phones, a **bottom tab bar** with four places and a "More" sheet for the rest. Tabs at least 48px high, with an icon and a word each.

### Two sidebars
Chat, mail, wikis and file tools often need two levels side by side: a narrow column of spaces (workspaces, teams, mailboxes) as icons with names in tooltips, and beside it the pages of the chosen space. The second column carries the title of the space at its top. On phones the two become one drawer: the spaces as a row of chips over the list.

### Tree
Nested pages or folders as a real tree (`role="tree"`, `data-shell-tree`): one tab stop, Up and Down to move, Right to open or go in, Left to close or go up, Enter to open the page. Clicking the arrow only opens or closes; clicking the name opens the page. Indent each level 15 to 24px with a thin line. Remember what was open. Past three levels, the structure is the problem, not the tree.

### Command palette
For apps with many places or actions: Ctrl+K or ⌘K, and a visible search button in the bar that says so. A native `<dialog>` with a search field, results grouped (pages, people, actions) with the matched letters marked, Up and Down to move through results while focus stays in the field (`aria-activedescendant`), Enter to go. Show recent items before anything is typed and say plainly when nothing matches.

## The work area

### Card grid (bento)
- **Every card answers one question about the same subject.** A grid of unrelated boxes is the generated look (`slop.md`). Here the subject is one week, one team, one project.
- One card header pattern everywhere: title left, then a range control or a menu on the right. Same padding (18 to 22px), same radius, same gap (12 to 16px).
- Size follows importance: the card with the sentence's evidence is the widest. Small number tiles (one figure, one word, one icon) fill the gaps.
- A chart in a card follows `dataviz` rules as everywhere: one axis, labels in text colours, a table behind it, hover readouts.
- An **empty card** says what will appear there and gives the one action that fills it. Never a grey box with "No data".

### List and table
Rows of 44 to 52px, the name first, then status as icon and word, then who and when. Selecting a row opens it in the drawer or a detail page, never both. Bulk actions appear in the bar when rows are selected.

### Board
Columns with a name, a count and an add button at the end. Cards show only what decides the next step: title, priority, tag, who, progress. Moving a card must work without dragging: a status control in the drawer, or a "Move to" menu on the card. On a phone, show one column at a time with tabs for the others.

### Detail drawer
- Slides in from the right over the work, 420 to 520px wide, full screen on phones. A native `<dialog>` with `showModal()` gives the focus trap and Escape for free; return focus to the card that opened it.
- On wide screens it can dock beside the work instead: the same `<dialog>` opened with `show()`, the work area padded by its width, Escape handled by you. Below that width, `showModal()` again (brief does both).
- Title, then the properties as a definition list: priority, status, dates, progress, people. Each property can be changed in place.
- Then the description, attachments, and tabs for subtasks, comments and activity, each with a count.
- Changes show at once in the work behind it: tick a subtask and the card's progress moves.

### Tabs and subtabs
- **Page tabs** split one thing into views of it: a customer's Overview, Activity, Deals and Files. Each tab says its count when it has one. They sit under the title and stay in place when the content scrolls. `role="tablist"` with `data-shell-tabs` gives arrow keys and the panels.
- **Subtabs** filter inside a tab: Activity as All, Emails, Calls, Notes. Draw them smaller and different (pills under a line of tabs), so nobody mistakes the two levels.
- **Never a third level.** If it seems needed, one of the levels is a filter or a separate page.
- Tabs never hide what needs doing: when something needs a decision in a tab you are not on, its tab shows a dot and the number.
- On phones, the tab row scrolls sideways with the current tab in view; the first tabs must be the important ones.
- Tabs that are really places (each with its own address) are links with `aria-current`, not `role="tab"`.

### Record page (one customer, one order, one person)
The name and the one fact that matters now at the top ("Renewal in 12 days, 4 seats"), with the two or three actions for it. A **stage path** when the record moves through steps, with the current step marked by shape and word. Then tabs. Beside the tabs on wide screens, a narrow column of properties that can each be changed in place, with "Show all" for the long tail. Activity as a timeline with the newest first and a form to log a call, a note or an email right above it.

### Settings
- A second, narrower navigation for the sections (Profile, Notifications, Security, Members, Billing, Integrations), grouped by whose settings they are: yours or the workspace's. The app's own sidebar folds to a rail while settings are open.
- One section per page, in groups with a title and a line that says what the group does. Label left, control right on wide screens; stacked on phones.
- **Save**: switches and choices take effect at once and say so in a small "Saved" note. Text fields and longer forms collect changes and show one bar at the bottom ("2 unsaved changes", Discard, Save) that stays until you act; leaving the page with unsaved changes asks first.
- **Dangerous actions** sit at the end in their own outlined group, say exactly what is lost, and ask you to type the name before the button works.
- On phones, settings are a list of sections; choosing one opens it as a page with a back button, not a squeezed two-column layout.
- Secrets (API keys) show their last four characters, with buttons to show, copy and revoke.

### Calendar and timelines
People down the side, days across, bars for leave or work with the kind written on them and an icon. Requests that wait for a decision get the buttons on the bar itself.

## Dark apps
- Build the dark from 3 or 4 surface steps (page, sidebar, card, raised card), each a little lighter. Not pure black, and not borders on everything.
- One accent for actions and the active state; status colours are reserved for status, each with an icon.
- Text on dark: body at least #c8ccd4 on #15171c; muted text still at 4.5:1.
- Shadows hardly read on dark: use a lighter surface or a 1px light line at the top of a card.

## Density and type
- UI text 14 to 15px, small labels 13px, never under 12px. Numbers in tabular figures.
- Controls at least 40px high for a mouse and 44px where the pointer is coarse: `@media (pointer: coarse)`.
- A single sans family usually serves the whole app; the brand face can take the screen's sentence.

## Never
- A fake product screenshot instead of a working screen.
- Photos of real people as avatars. Use initials or drawn marks.
- Badges on every nav item, or counts that never change.
- Icon-only buttons without a name for screen readers.
- Glass blur and glow on every card.
- A sidebar that scrolls with the page, or two scrollbars fighting in one column.
- Tabs that reload the page, and a board that only works with a mouse.
