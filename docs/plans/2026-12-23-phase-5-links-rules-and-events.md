# Phase 5: Links, rules and events

- **Date:** 2026-12-23
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

Load an account together with its addresses, and check rules that compare several fields, such as "only an
active account can have credit". A table says which rule runs when, so that no code has to change for it.

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Rules | Tested functions in `src/rules`, without server code | The browser will run the same rules in phase 7 |
| Event table | One row per rule, with a list of the UI events that run it | One row per UI event would repeat rules |
| Which rules run | A rule for a field runs only if that field changed | Otherwise an account that already breaks a rule could not even be renamed |
| When the server checks | While it writes, with the changes merged | Two simultaneous saves could otherwise break a rule together |
| Wrong table references | All listed when the server starts, and the server stops | Checking on every request would let one wrong row stop every view |
| Example view | Gets a "Credit limit" field | No field in it could break a rule |

## What was done

1. Describe the event table and the entity that joins accounts and addresses in `openapi.yaml`.
2. Add the rules and the service that runs them in `src/rules`.
3. Add the services that load linked entities and translate UI events in `src/services/entity`.
4. Run the rules when an account is saved, and convert numbers from the text that the page sends.
5. Check the references between the tables when the server starts.
6. Update the README and the plans of the later phases.

## How it was verified

- `npm run check` and both builds pass.
- Tests cover direct links, links through a third entity, the order of rules, and each wrong reference.
- When one request suspends an account and another gives it credit, exactly one succeeds.
- In a real browser, credit for a pending account shows a message and is not saved.

## Out of scope

- The endpoint for UI events, which comes in phase 6, and rules in the browser, which come in phase 7.
- Showing addresses on the page and proper number fields, which come in phase 8.
- Editing linked entities, and rules that calculate values.
