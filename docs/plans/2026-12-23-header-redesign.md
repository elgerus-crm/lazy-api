# Header redesign

- **Date:** 2026-12-23
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

Give the application a clearer header. On a phone the title is cut off, nothing shows where the user is, and the chosen
font is never loaded. Mockups in `docs/design/header/` compared four alternatives. Version B, "Workspace", was chosen.

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Layout | A bar over the full width with the app name and the user; below it, each page has its path, title and buttons | The title has room on a phone, and Save is next to what it saves |
| Bottom of the page | Only messages; the button bar goes away | The buttons are in the header now |
| Colours and font | Graphite and teal, dark only; IBM Plex Sans, included in the build | As in the chosen mockup; every computer shows the same font |
| Path of a record | The menu tells which view opens the records of a list (`recordViewId`) | The browser could not know that "Account" belongs to "Accounts" |
| Sign-in page | Loses its own bar | The bar of the application is there too |

## What will be done

1. Set the colours and the font in `src/web/styles.css`.
2. Add `recordViewId` to the menu items of the API, for the application and for other data models.
3. Add the bar with the app name and a user panel, and the page header with path, title and buttons.
4. Mark the menu entry of a list also while one of its records is open.

## How it is verified

- `npm run check` passes, with tests for the path, the title, the buttons and the user panel.
- In a real browser, at desktop and phone width: no cut titles, and a contrast of at least 4.5 to 1.

## Out of scope

- A light theme, a real logo, and new functions such as a search.
