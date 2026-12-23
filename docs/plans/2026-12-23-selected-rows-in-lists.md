# Selected rows in lists

- **Date:** 2026-12-23
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

Each row of a list knows whether it is selected. A row is selected as soon as a list opens, and a click anywhere in a
row selects it, not only a click on the name.

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Row click where records have a page of their own | It only selects; the name still opens the page | People can select without leaving the list |
| Lists with the form on the same page | The first record is selected and its form opens | The selected row and the form always show the same record |
| Lists of linked records | The same behaviour, one selection for each list | All lists work alike |
| In the store | One selected id for each list; `isSelected` of a row is calculated from it | Two rows can never be selected by mistake, and it survives loading the list again |
| Coming back to a list | The last selected row is selected again, if it is on the first page | People find the record they were working on |
| Focus | The form takes the focus only after the user chose a record | Otherwise the page would jump down when a list opens |

## What will be done

1. Add `isSelected` to the rows, and the event `Record Selected` with its reducer to the list store.
2. Dispatch that event for the first row when a list without a selection is loaded.
3. Let `app-ui-list` report clicks and keys on a row, and open the form of the selected record.

## How it is verified

- `npm run check` passes, with tests for each kind of list, the keyboard and unsaved changes.
- In a real browser: a list of each kind, on desktop and phone; the page does not scroll by itself.

## Out of scope

- Selecting several rows, actions on a selected row, and keeping the selection after the browser reloads the page.
