# Phase 10: Administration pages

- **Status:** done, see `docs/plans/2026-12-23-phase-10-administration-pages.md`

## Goal and prerequisites

Let administrators manage users, roles, organizations, positions, responsibilities and views on pages. Needs phase 8.

## References

- The endpoints below `/api/v1/system/view` from phase 6
- The `system-...-view` rows in `examples/view.json`

## Detailed design

- `ViewApiService` always uses `/api/v1/view`. It needs the area of a view, for example from an address such as
  `/system/view/<viewId>`, so the store must keep the area next to the view id.
- The views need the `viewType` `list` and an item with the `itemType` `list`.
- Role, organization, position and responsibility become `select` controls. They have `x-references` already, and
  system views may offer rows of system tables.
- New system records may name their own id. The form has no field for it yet.
- A 403 needs a message that says who can help.

## Acceptance criteria

- [x] An administrator can add a role and give it to a user without typing an id.
- [x] Other users see neither the pages nor their data.
