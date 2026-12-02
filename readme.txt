Tap Notes | INF 133 A5

Authors
Name: Samuel Choung
Email: [Add your UCI email]

1. What framework did you use?
Angular 21 with standalone components, Angular Router, and Angular Forms.
The site uses plain CSS and the browser's IndexedDB API.

2. How can we run your app?
Install Node.js 22.12+ (22.x LTS) or Node.js 24 LTS. Open a terminal in the
project folder containing package.json and run:

    npm ci
    npm start

Open http://localhost:4200/ in a browser. Run npm run build for a production
build. The journal, leaderboard, and editor share the same local database.
On the first visit, three fictional entries are labeled Sample entry.
Click a beer name to edit or delete an entry.

3. How long did it take?
[Enter your actual total time in hours.]

4. What online resources did you consult?
Angular CLI scaffold: https://www.npmjs.com/package/@angular/cli
Display font: https://fonts.google.com/specimen/Bricolage+Grotesque
Font license: https://github.com/google/fonts/tree/main/ofl/bricolagegrotesque
ChatGPT/Codex was used for ideation, implementation, and verification.
Example prompt: "can you help me build this entire project. i need some
ideas as well i was thikingt some more personal like a beer ranking
app/website or something fun along those lines"
The hero photograph was generated with OpenAI image generation.
Example prompt excerpt: "three different craft beer glasses on dark walnut
bar, amber pint glass, dark stout glass, pale golden pilsner glass."

5. What classmates or other people did you consult?
[Add who you consulted and what you discussed, or write None if accurate.]

6. How many assignment points do you believe you completed?
Proposed self-assessment: 11/10 (includes one design bonus point).
- 1/1 Styling
- 1/1 Re-used Component
- 1/1 Multiple pages
- 2/2 Interactivity
- 3/3 Advanced feature
- 2/2 Design and accessibility (1 base + 1 bonus)
- 1/2 Overall compelling submission

7. Styling
I used Bricolage Grotesque for headings and scores, with system sans-serif
for longer text. The warm cream, espresso, and amber palette reflects
the tasting journal theme. Rounded borders and consistent padding tie
together the cards, form controls, buttons, and summary panels.

8. Reusable components
The TastingCard component takes a tasting as an input. The journal and
leaderboard use the same component for each entry, so the beer, brewery,
score, notes, and tasting date stay consistent. The Collection component
also shares search and style filtering between those two routes.

9. Multiple pages
Journal shows a summary and searchable tasting collection. Leaderboard
ranks entries by rating, breaking ties by tasting date and name. Log a
tasting opens a dedicated form. Each saved tasting links to an edit page.

10. Interactivity
Users can log a tasting, choose a half-point score, edit or delete an
entry, and search by beer, brewery, style, or tasting note. They can
combine search with a style filter. The journal can sort by most recent
or highest rated, while the leaderboard always sorts by rating.

11. Advanced feature
IndexedDB stores each tasting record with its beer name, brewery, style,
date, score, and notes. Changes are committed in transactions before the
journal updates, so a refresh keeps the entries and their ranks. The journal
can also export a versioned JSON file and restore it from the Backup options
menu. An import validates the file before writing and adds only missing
records by ID, so it can recover deleted entries without overwriting
current edits. This allows a tasting history to grow across visits and
gives users a portable copy if they move to another browser.

12. Design and accessibility
Responsive design matters because someone might log a tasting on their
phone and review rankings later on a laptop. The journal changes from
three columns to two and then one, and the entry form stacks on phones.
The rating buttons wrap to two rows and main controls have at least
44 pixels of height for touch use.

Keyboard and screen-reader access matter because rating and finding a
tasting are the two primary actions. The rating selector uses native
radio inputs in a named group and supports arrow keys, with a visible
focus indicator around the focused rating. Navigation moves focus to
the destination heading, the skip link bypasses the header, and a status
region announces changes to the number of matching tastings without
pulling focus away from the search input.
