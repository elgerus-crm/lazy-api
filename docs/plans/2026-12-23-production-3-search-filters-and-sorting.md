# Production phase 3: search, filters and sorting

- **Date:** 2026-12-23
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

Users find a record in a long list without turning pages. Until now, a list had a fixed order and no search. Part of
[Production readiness](2026-12-23-production-readiness.md).

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Where the work is done | On the server | The page has only 50 records, so it would miss the others |
| Text search | New filter operator `=contains=`, upper and lower case are equal | `==` finds only the complete value |
| Fields that refer to a record | Searched by the name of that record | Users see the name and not the id |
| Sorting | One column; the id decides between equal values | Pages never repeat or skip a record |
| Fields that refer to a record | Cannot be sorted | The order would follow the hidden ids |
| Which columns can do what | The server says it in `valueType` and `isSortable` | The page needs no knowledge of the data model |
| Allowed fields | Only those that the view shows | Nobody can guess hidden values with a filter |
| Text that is no number, in a number column | Finds nothing | An error message while typing would only disturb |
| Requests | After 300 ms without another key | Not every key needs an answer |
| Memory | Each list keeps its search until the page is loaded again | Users come back to the same list from a record |

## What will be done

1. `sort` and `=contains=` in the data source, the three `/records` endpoints and `openapi.yaml`. The shared contract tests
   define both for the later database.
2. The store keeps the criteria per list, and `list-query.ts` writes the filter text.
3. `UiListComponent` shows a search field, a row of filters and titles that sort. Lists of linked records stay as they are.

## How it is verified

- API tests, contract tests, tests of the page, and a browser test in `e2e/records.e2e.ts`.
- `npm run check`, both builds and `npm run test:e2e` pass.

## Out of scope

- Sorting by the name of a referred record, and by several columns.
- Saved searches, and the search in the address of the page.
