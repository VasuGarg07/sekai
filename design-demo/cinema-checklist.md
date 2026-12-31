# Cinema: feature checklist and plan

Everything the app does today, taken from reading all of `src/`, and where it goes in the Cinema design.

## Every page
| Feature today | In Cinema |
|---|---|
| Menu: Recently Released, Most Popular, Top Airing, Completed (Favourite only linked from home) | "Top lists" in the header, with all five as tabs. Phones get a bottom bar |
| Search box: hint under 3 letters, loading, 5 results with synopsis, score, type, year, length and add button, "View all", no results, closes on Escape or outside click | Same, as a glass panel with larger posters |
| Filter shortcut in the search box | Button inside the search box |
| Logged out: login button. Logged in: avatar menu with name, email, Watchlist, Settings, Sign out | Same |
| Adding while logged out shows "Log in to add anime" | Same, with a Log in button |
| Toasts: success, error, warning, info; up to 3; close button | Same, plus Undo where it helps |
| Loading, empty and error screens with artwork and actions | Same artwork, on a lit stage |
| Footer: about, 4 social links, quick links, copyright, AniList credit | Same |
| Watchlist and Settings need login, then return you where you were going | Same |

## Home `/`
Spotlight of 10 with auto-advance (5s), swipe, slide picker, type, length, episodes, start date, synopsis, add, details. Four lists of 5 with "View all". Recently released grid.
**Cinema:** full-width hero with a thumbnail strip instead of dots, a pause on hover, four rows, then the grid.

## Poster card
Score, type, status. Hover or focus preview: synopsis, other names, season, aired date, episodes, length, genre links, add.
**Cinema:** 3D tilt and light, a + button that also works on touch, and the same preview beside the card.

## Lists `/top-airing /popular /favourite /recents /completed`
Grid or tile view, 30 per page, pagination, page kept in the address.
**Cinema:** top three large, the rest numbered where order is a ranking.

## Genre `/genre/:genre`
Sorts: Popular, Top Rated, Trending, Newest. Pagination, both views, 18+ block.
**Cinema:** large genre title over artwork from its top show.

## Explore `/explore` and `/search`
Title, type (many), airing status (many), genres (include or exclude), season, year, country, 8 sorts, reset, both views, pagination, filters kept in the address.
**Cinema:** side panel on desktop, sheet on phones, results update straight away, removable chips.

## Details `/anime/:id`
Banner with fallback, cover, both titles, type, status, season, episodes, length, country, score, popularity, favourites, genre links, next episode time, synopsis, add, trailer (YouTube plays in the page, Dailymotion links out), relations with type and status, tags, up to 24 recommendations. Screens for bad link, not found and 18+.
**Cinema:** all of it, plus changing the watch status here.

## Watchlist `/watchlist`
Welcome banner with avatar, refresh, grid, tile and table views (remembered), table with 13 columns you can sort, change status, remove, loads more as you scroll, empty and error screens.
**Cinema:** "Watching now" first, then list, grid or table. New: status tabs, search, sort.

## Settings `/settings`
Email, sign-in methods, verify email (resend, check again), set a password with live rules, 5 theme colours, default watch status (6), 18+ mode, export as CSV, JSON or XML.

## Log in `/login`
Google, GitHub, email sign-in, sign-up with name and live password rules, show or hide password, forgot password with a "sent" screen, error messages.

## Changed on purpose
- Changing a status is one dropdown instead of a dialog.
- Removing a show happens straight away with Undo, instead of "This action cannot be undone".
- Explore has no Apply button.
- Genres have separate Include and Hide buttons, so the tooltip isn't needed.
- Spoiler tags are hidden until you ask for them. Today they are shown.
- "No synopsis yet." replaces the 12 joke messages.
- Related manga and novels are shown but not clickable. Today they are links that lead to "Not available", because the details page only loads anime.

## Left out of the demo only
- Ecchi and adult titles are not shown in the demo's artwork. The real app keeps its current rules.
- Sign-in, email and password steps are simulated. Nothing is sent or saved.
