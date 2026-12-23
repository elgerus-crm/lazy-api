# Phase 7: NgRx store in the web application

- **Date:** 2026-12-23
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

Keep the data of the web application in one central store, and use it to check rules while someone fills in a
form. Until now, a broken rule only showed up after saving.

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Store | Classic NgRx store with actions, reducers and effects | Chosen by the project owner, as in the original brief; the standards asked for SignalStore and are updated |
| Order | First move the page to the store without changing its behaviour, then add the checks | Mistakes in the move are found before anything new is added |
| Where rules run | On the server, through the events endpoint | A rule can need fields that the page does not receive, such as the status of an account |
| When a check is sent | Only for UI events that have a rule; the view says which | A request for every key or click would be too much |
| Which messages appear | Those of fields that the user has left; after saving, all | A message for a field that nobody has reached yet is confusing |

## What will be done

1. Move the open view and the signed-in user to the store in `src/web/app`.
2. Let the server tell the page which UI events of a field have rules.
3. Send those events, and show the messages below their fields.
4. Update the coding standards, the README and the plan of the next phase.

## How it is verified

- `npm run check` and both builds pass; the tests of the page expect the same as before.
- Tests cover cancelled requests, a second click on "Save", late answers and an unreachable server.
- In a real browser, a credit limit for a pending account shows its message before saving.

## Out of scope

- Separate components for controls, lists and administration pages, which come in phase 8.
- Checks while creating a new record.
- Running rules in the browser. `src/rules` uses no server code, so this stays possible.
