# Compact UI

- **Date:** 2026-12-23
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

Pages show their data with much less empty space around it. On a record page, 80 px were empty between the page header
and the first field, and each field took 73 px. Users who like more space can switch back to the roomy layout.

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Default | Compact | It is the reason for this change; roomy is the choice for who wants it. |
| Switch | "Compact layout" in the user menu | It is on every page and does not take room in the top bar. |
| Where the choice is kept | In the browser, not with the user on the server | It depends on the screen, and needs no change to the data model. |
| How the layouts differ | Only in the values of CSS variables in `src/web/styles.css` | Components do not need to know which layout is on, and unsaved changes stay. |
| Touch screens | Fields, menu rows and table rows stay at least 44 px high | Smaller rows are hard to hit with a finger. |
| Field colours | Unchanged. The old, never applied styles for background and border are deleted | Applied, they pushed the label into the text and could hide the border of a field with an error. |
| Lines between fields | Removed in both layouts | Each field already has a border. |

## What will be done

1. Forms lose the extra margins, lines and fixed row height around their fields. The label of a field with an error is no
   longer cut off (`src/web/app/ui/ui-form.component.*`).
2. The height, corners and font size of fields are in `src/web/app/ui/controls/control.css`, which every control uses.
   Until now these styles did not reach the fields.
3. The page, its header, lists and the menu use the shared spacing values.
4. The store keeps the chosen layout, and effects save it in the browser (`src/web/app/layout/`).
5. The user menu gets the switch (`src/web/app/auth/user-menu.component.ts`).

## How it is verified

- Measured in a real browser at 1300 px, compact: first field about 32 px below the page header, fields about 56 px apart
  and 44 px high, page header about 60 px, table rows about 36 px, menu rows about 40 px.
- Roomy has the same measurements as before the change.
- Tests for the default, saving, restoring, an unknown saved value, and a browser that blocks storage.
- `npm run check` and `npm run build:web` pass.

## Out of scope

- Saving the choice with the user on the server.
- The height of the top bar, the sign-in page, colours, and the order or width of fields.
