# Phase 6: API endpoints and system administration

- **Date:** 2026-12-23
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

Complete the API: read the metadata, list and create records, and run the rules of a UI event. Administrators
get the same operations for users, roles, organizations, positions, responsibilities and views.

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| System tables | Marked in `openapi.yaml` with `x-system: true` | The normal endpoints can then refuse them all |
| Administrator rights | Only the role with the id `administrator` gives them | Editing a role can never grant them by accident |
| New users | Belong to a default organization, position and responsibility, which are created when the server starts | Chosen by the project owner; users from before this phase get them too |
| Accounts | Reached only through views; `/api/v1/accounts` is removed from the description | The server never had it, and rules always apply this way |
| Creating | The server sets the id and creation date; system tables may name their own id | Clients must not overwrite existing records |
| Filters | Only fields that the view shows | A filter could otherwise reveal hidden values |
| Own role | Nobody can change it | An administrator could lock themselves out |

## What was done

1. Describe the new tables and endpoints in `openapi.yaml`.
2. Create the default rows in `src/services/system-defaults.ts` when the server starts.
3. Add lists, creating and events to the views, with separate areas for normal and system tables.
4. Protect everything below `/api/v1/system` with the administrator role.
5. Add a view for each system table to `examples/`.
6. Update the README and the plans of the later phases.

## How it was verified

- `npm run check` and both builds pass.
- A test compares the paths in `openapi.yaml` with the real ones.
- Every system path returns 401 without a session, 403 for a user, and works for an administrator.
- An administrator lists and changes users in the running application, also when compiled.

## Out of scope

- Pages for lists, new records and administration, which come in phases 7 and 8.
- Rights that depend on an organization, position or responsibility.
- Deleting and sorting records, and editing more of a view than its name and description.
