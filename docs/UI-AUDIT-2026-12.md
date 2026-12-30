# Interface audit, December 2026

Every page type was opened at 1440, 1280, 1024, 768 and 390 pixels, measured, changed and opened again. Nothing here has been published. The homepage was then rebuilt around option A, which you chose.

## Result

| Page | Height at 1440 | Height at 390 | Text sizes | Elements with a shadow |
|---|---|---|---|---|
| Home | 5,907 → 937 | 8,274 → 1,459 | 29 → 5 | 18 → 3 |
| Roles | 14,586 → 7,925 | 37,897 → 14,478 | 16 → 8 | 437 → 0 |
| One role | 5,065 → 4,018 | 9,123 → 7,338 | 22 → 8 | 34 → 0 |
| Topics | 19,748 → 12,456 | 52,241 → 23,156 | 13 → 8 | 392 → 0 |
| One topic | 4,533 → 1,915 | 7,160 → 3,487 | 18 → 7 | 23 → 0 |
| Tools | 12,491 → 8,057 | 30,827 → 13,234 | 13 → 8 | 151 → 0 |
| One tool | 5,859 → 3,155 | 9,605 → 5,646 | 26 → 8 | 37 → 0 |
| SQL lessons | 10,069 → 7,555 | 16,177 → 12,483 | 26 → 9 | 75 → 0 |
| Repos | 7,449 → 5,957 | 17,140 → 9,808 | 13 → 8 | 59 → 0 |
| One collection | 3,714 → 2,469 | 6,623 → 4,587 | 17 → 8 | 32 → 0 |
| Practice | 38,451 → 22,248 | not captured → 41,087 | 18 → 8 | 1350 → 0 |
| Designs | 7,170 → 3,073 | 21,093 → 4,981 | 12 → 8 | 79 → 0 |
| One design | 6,307 → 4,666 | 11,682 → 8,987 | 24 → 14 | 51 → 0 |
| Certifications | 13,124 → 9,057 | 32,178 → 16,302 | 14 → 8 | 390 → 0 |
| Match a job | 900 → 900 | 1,374 → 1,178 | 6 → 5 | 2 → 0 |
| How routes are checked | 2,284 → 1,642 | 3,513 → 2,599 | 7 → 4 | 5 → 0 |

Heights are in pixels. A shorter page is not always better, but here most of the loss was repeated text, count tiles and lists that nobody had asked to open. Long lists now open with two rows and a “Show all” button.

Every page now uses three font weights. Before, a page used between 4 and 10.

## 1. Page by page

| Page | What was wrong | What changed |
|---|---|---|
| Every page | Each section had a numbered capital label and a second, longer heading saying the same thing. Gold shadows, coloured side bars, a tinted dotted background, a glow that followed the pointer and sections that faded in. | One plain heading per section. All of that decoration is gone. The yellow station sign stays as the one strong element. The header keeps one height while you scroll, and its links fit on one row from 900 pixels. |
| Home | Six numbered sections. The job count and “no account” appeared twice, statistics counted up from zero, a scrolling explainer repeated the example beside the ticket, and a closing band repeated “Plan my route”. | One screen. Your route appears under the ticket as soon as you choose a job, with its first stops, the time, what was left out and how it was checked. Until then, the same space shows one real example. |
| Roles | Four count tiles pushed the search box down, and “Checked” was a badge on almost every card. | Search comes near the top. Only drafts carry a badge. The map of jobs is here now, behind a List/Map switch. |
| One role | The number of listings behind a route was given three times. The planner started below a box of facts, and the next stop was a small link. | One line of evidence, then the planner. “Start with Java” is the page’s one filled button. |
| Topics, Tools | Count tiles, 15 to 20 filled shortcut buttons, and three different designs of filter bar across the site. | One shared filter bar, outlined shortcuts, and “Start with” links in a single line. |
| One topic | “Builds on” and “Leads to” appeared at the top and again as a diagram at the bottom. | Said once, at the top. The page is less than half its old height. |
| One tool, SQL lessons | Topic boxes had a bar that filled as you ticked, plus a number, a border and a button. | A numbered list with “Mark as done”. |
| Repos, one collection | Yellow side bars and tinted panels. A four-part filter even on a collection of one repo. | Plain facts beside each repo. The filter appears only for more than 12. |
| Practice | One card listed 21 topics, and the page was over 38,000 pixels tall. | Three topics, then “more”. Groups open with two rows. |
| Designs, one design | The diagram sat below a box of facts. The selected walkthrough was yellow here and navy everywhere else. | The diagram starts on the first screen of a laptop. Selected always means navy. |
| Certifications | “Free” as a badge inside the section called Free. | Fees are plain text, and are left out in the Free section. |
| Match a job | Heavier borders and a larger title than other pages. | Same title size, borders and spacing as the rest. |
| How routes are checked | A box around every paragraph, and count tiles. | Plain text. |
| Missing page | “No such station”. | “Page not found”. |

## 2. Main problems, most serious first

1. **The next action was hard to find on a role page.** People come for a study plan, but the first stop was a small text link under several facts. It is now a filled button. *Checked:* the site check presses it, opens the stop, and recovers from a failed download.
2. **Search and filters started below count tiles.** The tiles took space without answering anything. They are gone. *Checked:* pictures at five widths.
3. **Endless lists.** Finding the second group on a phone meant scrolling past the whole of the first. Groups now open with two rows (four cards on a phone). Filtering, or following a link to a card, shows everything. *Checked:* a new test presses “Show all”, counts the cards and confirms that keyboard focus moves to the first new one.
4. **The same action had several names.** Bookmark or Save, Mark complete, Mark practised, Mark read or Check off. Now “Save” and “Mark as done” everywhere.
5. **Ordinary facts looked like warnings.** Badges now mean only draft, paid or next.
6. **The header menu wrapped onto two rows** on tablets and small laptops. It now fits on one, or becomes the menu button below 900 pixels.

## 3. Removed

- Numbered labels, second headings, count tiles, and the homepage’s closing band and count-up numbers.
- Gold shadows (kept on the homepage ticket only), coloured side bars, background dots and tint, pointer glow, fade-in on scroll, press effects, the pulsing next stop, and the staggered entrance of stops.
- “Before and after” on topic pages, fill bars on topic lists, and the separate card, chip, heading and button styles that tool pages had.
- On the homepage: the animated examples, the sample stop, the scrolling explainer and the checking statistics, which are still on the “How routes are checked” page.
- The map’s own search box and list view, which repeated the Roles page it now sits on.
- Most text that explained the screen itself, such as how sections are grouped.

The link from a tool to its Topics page went, because that page repeats the tool page. Two things moved: the beginner project is now below the planner, and the jump links for weeks appear only on longer routes.

## 4. Wording, before and after

| Where | Before | After |
|---|---|---|
| Home, introduction | Choose your degree or current job, then the role or exam you’re aiming for. Terminus uses what you already know to build a study plan with free resources and a time estimate. | Tell us where you’re starting and the job or exam you want. Free, no account. |
| Map of jobs | Each line connects jobs that share a set of skills. Select a line to explore its roles, or look for a shared stop to see where your experience could help you switch careers. | Jobs on the same line share skills. Pick a line to see its jobs. |
| One role | From where you are to backend engineer. | Your route |
| Role planner | Next stop: Java | Start with Java |
| One design | How much capacity do we need? | Estimates |
| One design | What could fail, and how would we recover? | What can fail |
| Tools | Bookmark, Mark complete, Check off | Save, Mark as done |
| Filters | Reset | Clear filters (shown only when something is filtered) |
| Certifications | credentials | certifications |
| Menu | All roles | Roles |
| Missing page | No such station | Page not found |

## 5. Shared parts

- One set of type sizes, defined once: four for text and four for names and controls, plus headings. Weights are now regular, semibold and bold.
- One filter bar for all seven lists, where there were three.
- `Tiles.astro`, a short row of links with “more”, replaced separate versions on role, topic, tool, repo, practice and certification pages.
- `src/lib/preview.ts` works out the homepage route, both for the example at build time and for your own ticket in the browser.
- `ShowAll.astro` is the only “Show all” control for cards.
- Tool pages use the same header, cards and buttons as every other page.

## 6. Before and after

Same page, window size and data. The left picture is the version that is live now.

**Home**

![Home before and after](img/audit/home.jpg)

**Roles**

![Roles before and after](img/audit/roles.jpg)

**One role**

![One role before and after](img/audit/role.jpg)

**Topics**

![Topics before and after](img/audit/topics.jpg)

**One topic**

![One topic before and after](img/audit/topic.jpg)

**Tools**

![Tools before and after](img/audit/tools.jpg)

**One tool**

![One tool before and after](img/audit/tool.jpg)

**SQL lessons**

![SQL lessons before and after](img/audit/sql.jpg)

**Repos**

![Repos before and after](img/audit/repos.jpg)

**One collection**

![One collection before and after](img/audit/repo.jpg)

**Practice**

![Practice before and after](img/audit/practice.jpg)

**Designs**

![Designs before and after](img/audit/designs.jpg)

**One design**

![One design before and after](img/audit/design.jpg)

**Certifications**

![Certifications before and after](img/audit/certs.jpg)

**Match a job**

![Match a job before and after](img/audit/match.jpg)

**How routes are checked**

![How routes are checked before and after](img/audit/method.jpg)

**Missing page**

![Missing page before and after](img/audit/missing.jpg)

## 7. Screen sizes

18 pages at 5 widths, 90 views in Chrome: no sideways scrolling and no script errors in any of them. Also looked at by eye: the open menu at 820, a search with no matches, the stop panel, search results, one line of the map, and résumé results on a phone.

Fixed along the way: the homepage ticket cut off its own text at 1024.

## 8. Does everything still work?

| Check | Result |
|---|---|
| Type check | Passes |
| Unit tests | 148 of 148 pass |
| Content check | Passes |
| Build | 1,128 pages |
| Interactive check: ticket, maps, planner, calendar, saved progress, filters, comparisons, lessons, designs, résumé matching, blocked storage | Passes |
| Crawl of every page: links, headings, ids, labels and layout | No issues, 7,951 internal links |
| Interactive check on the GitHub Pages version (`/terminus`) | Passes |
| Homepage size, compressed | 42,428 → 13,009 bytes |

Tests for parts that no longer exist (the pointer glow, the example player, the scrolling explainer and the map’s own search) were replaced with tests for the new homepage route, the List/Map switch and “Starting as”. The link check now accepts links that open a stop on a role page, if that stop exists. No other check was loosened.

## 9. Code removed

2,847 lines removed and 1,298 added across 48 files in `src`, so 1,549 fewer overall. The shared stylesheet went from 507 lines to 440.

A script then looked for styles with no element using them, unused imports and undefined style values. None are left.

## 10. Decisions

**Decided: the homepage.** You chose option A, “Answer on the page”, over “Browse first” and “Three ways in”. All three are still in [the mock-ups](prototypes/home-options.html). Three details differ from the picture:

- The ticket starts empty with a labelled example under it, because Terminus never assumes a starting point.
- “Check my résumé” stays under “Plan my route”, where you asked for it, and not beside it.
- “Open the full plan” is outlined, so “Plan my route” is the page’s one filled button.

**Decided: colours for subjects.** Red, orange and brown subject names looked like warnings. Six subjects and two job lines have new colours, used on the map, routes and diagrams, and a test keeps warning colours out. The pictures above were taken before this change.

**Still open:**

1. **Three rows of shortcuts on Topics and Practice.** They repeat the headings below, but are the only overview of 20 groups. A list down the side would be calmer, and would narrow the cards.
2. **Text inside system diagrams** is small on a phone, and the diagram scrolls sideways. Fixing that means redrawing them for narrow screens.
