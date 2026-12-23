# Phase 12: Navigation

- **Date:** 2026-12-23
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

Reach every page from a menu. Until now, people had to type its address.

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Menu | On the left; on small screens it opens with a button | It is always at hand, but leaves room on phones |
| Contents | The server lists the views that the user may open | New views appear by themselves, and other users never learn about system views |
| Views of one record | Hidden with `isInMenu: false` in the view table | They are opened from a list |
| Views without data | Left out | They would open an empty page |
| Accounts | A new list, whose rows open the page of an account | Otherwise the menu would always open the first account |
| `openView` | Now also works for the main list of a view | The account list needs only table rows |
| "New" in such a list | Opens the form of that other view | The list has no form of its own |
| Start page | `/` opens the first view of the menu | The example account may not exist |
| Unsaved changes | The page asks before it is left, as before | The menu uses the same navigation |

## What will be done

1. Add `isInMenu`, the menu endpoint `/api/v1/menu` and its service in `src/services`.
2. Extend `openView`, and add the account list to `examples/`.
3. Add the menu and the start page in `src/web/app/menu`.
4. Update the README and the overview.

## How it is verified

- `npm run check` and both builds pass.
- Tests cover the menu of each role, new and hidden views, the start page and the warning about unsaved changes.
- In a real browser, on a wide and a narrow screen: reach and open pages through the menu only.

## Out of scope

- Icons, search, submenus and an order chosen by the user.
- Highlighting the list from which a record was opened.
