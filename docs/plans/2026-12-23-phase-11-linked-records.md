# Phase 11: Linked records

- **Date:** 2026-12-23
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

Show the contacts and addresses of an account on its page. The server could already load them, but the page left
them out.

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Place | Two lists below the form of the account | The account stays the main subject of the page |
| Opening a contact | In its own page, for now | That page exists, with its own rules and warnings |
| Which page a row opens | A new optional field `openView` in the table of view items | A new screen still needs only table rows |
| Addresses | Text without a link | They have no page yet |
| Wrong `openView` | Stops the server at start-up, like other wrong references | A link that leads nowhere is found early |
| Many linked records | The first 50, with the total number | One account must not slow down its page |
| New account | The lists appear after the first save | It cannot have linked records before |

## What will be done

1. Add `openView` to `openapi.yaml`, check it in `src/services/metadata-references.ts`, and limit linked records.
2. Add both lists to the account view in `examples/`.
3. Draw linked lists in `src/web/app/ui` and open their records from `src/web/app/view`.
4. Update the README, the overview and the plan of the navigation.

## How it is verified

- `npm run check` and both builds pass.
- Tests cover the limit, wrong references, both lists, a new account, opening a contact and the warning about unsaved changes.
- In a real browser: open a contact from its account, change it, go back and see the change.

## Out of scope

- Adding, linking or removing contacts and addresses on the page of an account.
- A page for addresses, and names instead of ids in select columns of linked lists.
- Turning pages in linked lists.
