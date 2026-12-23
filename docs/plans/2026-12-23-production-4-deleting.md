# Production phase 4: deleting records

- **Date:** 2026-12-23
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

Users can remove a record that they no longer need, without losing data by mistake. Until now, nothing could be deleted.
Part of [Production readiness](2026-12-23-production-readiness.md).

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| What deleting does | The row gets the time in `deletedAt` and stays in the storage | A mistake can be corrected, and other records still have a name to show |
| Where deleted rows are hidden | In the storage adapter | No other code can forget it |
| Records that refer to a deleted one | Stay, and show "Name (deleted)" | Deleting an account must not delete its orders |
| Who decides | The server, with `canDelete` in the view | The page and the API follow the same rule |
| Protected system rows | Your own account, the default rows, and rows that others need | Users could lose their access |
| Last administrator | No rule of its own | Only administrators delete users, and never themselves, so one always remains |
| Organizations | The records of all data models are searched | Records without an existing organization would be invisible |
| Views that only list records | Cannot delete | They cannot show what is about to be deleted |
| Id of a deleted row | Can be used again | Someone whose access was removed can get it back with `npm run user:add` |

## What will be done

1. `delete` in the adapter, with contract tests for the later database, and `DELETE` on the three view endpoints.
2. `row-usage.ts` finds rows that still need a system row.
3. A "Delete" button with a question. Afterwards the page returns to the list, or shows another record.

## How it is verified

- `src/delete.spec.ts` for the rules, `src/access.spec.ts` for foreign records and hidden views, and a browser test.
- `npm run check`, both builds and `npm run test:e2e` pass.

## Out of scope

- A page to restore records, and removing old deleted rows for good.
- Deleting the records that belong to a deleted one.
