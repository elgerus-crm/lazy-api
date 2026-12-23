# Production phase 5: large tables

- **Date:** 2026-12-23
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

Pages keep working when a table has thousands of rows. Until now, a select field offered only the first 200 records, and
the buttons for the previous and next record ended after 200. Part of
[Production readiness](2026-12-23-production-readiness.md).

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Choices in a view | The first 50 by name, and the one that is used | Small answers, and the current value always has a label |
| Other choices | `GET .../choices/{field}` searches them on the server | The page never needs the whole table |
| Which field is drawn | A normal select, or one with search if `hasMoreChoices` is set | Short lists stay simple |
| Where the choices open | Inside the form, below the field | Cards cut off windows that are larger than them |
| Previous and next record | `GET .../{entityId}/neighbours` | The server finds them without sending the list |
| Order of these buttons | That of the list from which the user came, with its search | "Next" means the next row that the user saw |
| Going back to a list | The same page of the list, loaded again | The user may have changed a record meanwhile |

## What will be done

1. `findNeighbours` in the adapter, with contract tests for the later database.
2. Both endpoints for the three kinds of views, with the limits of the organization and the responsibility.
3. `SearchSelectControl`, which also works with the keyboard and with screen readers.

## How it is verified

- `src/large-tables.spec.ts` with 260 more accounts, `src/access.spec.ts`, tests of the page, and a browser test.
- `npm run check`, both builds and `npm run test:e2e` pass.

## Out of scope

- Creating a record from inside a select field.
- Speed with very large tables, which depends on the database of phase 8.
