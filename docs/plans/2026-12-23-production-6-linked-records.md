# Production phase 6: linked records

- **Date:** 2026-12-23
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

Users work with linked records on the page of the parent record. Until now, such a list showed only its first 50 records,
and a new contact of an account had to be created elsewhere. Part of
[Production readiness](2026-12-23-production-readiness.md).

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Other pages of a list | An endpoint of its own for one list | The form keeps what the user typed |
| "Add" | Opens the normal form with the parent filled in | One form for each kind of record |
| Where "Add" appears | If the form of the other view has the field for the parent; `parentField` in the view | The server decides, from the metadata tables |
| "Link" and "Unlink" | Only for many-to-many links; `canLink` in the view | In other links, the record itself names its parent |
| What "Unlink" does | Marks the row between both records as deleted | Both records stay |
| Links whose rows need more values | Cannot be changed here | The server could not fill in these values |
| Saving a new record | The page sends all values, not only those that the user entered | Otherwise the parent would get lost |

## What will be done

1. Endpoints under `.../{entityId}/linked/{viewItemId}` for pages, candidates, linking and unlinking.
2. `record-links.ts` changes the rows between two records. No metadata table changes.
3. Buttons and pages in linked lists. The search panel is the same one as in select fields.

## How it is verified

- `src/linked-records.spec.ts`, `src/access.spec.ts` for foreign records, tests of the page, and a browser test.
- `npm run check`, both builds and `npm run test:e2e` pass.

## Out of scope

- Editing linked records inside the list, and searching or sorting it.
- Moving a record to another parent from the list. The form of the record does this.
