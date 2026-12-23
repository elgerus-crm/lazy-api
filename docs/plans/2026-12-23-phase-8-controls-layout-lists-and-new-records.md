# Phase 8: controls, layout, lists and new records

- **Date:** 2026-12-23
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

Draw a screen completely from the metadata tables: its layout, its kinds of fields, its lists and its forms. Until
now, the page drew every field as a text field and showed one record. Afterwards, a new screen needs only new
table rows.

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Contacts | Committed separately, then used as the example | They already describe a list view and a view of one record |
| Layout data | The view contains its slots, its type, and whether each part is a list or a form | The page has no access to the tables |
| Selected record in a list | In the address, as `?record=<id>` | The list stays on screen, and the address can be shared |
| Choices of select fields | Sent by the server, from the table that a field refers to or from its fixed values | Users choose an account by name instead of typing its id |
| Choices from system tables | Never offered in business views | They would reveal users and roles |
| New records | The server sends an empty record with its fields, defaults and choices | The page draws it like any other record |
| Components | Only receive data and report events; the page connects them to the store | They can be tested and reused on their own |

## What will be done

1. Extend the tables and the view in `openapi.yaml` and `src/services`, and add the account to the contact views.
2. Write the layout, form, list and control components in `src/web/app/ui`.
3. Add lists with pages, and buttons for the previous and next record.
4. Offer choices in select fields, and a "New" button.
5. Warn before unsaved changes are lost.
6. Update the README, the overview and the plans of later phases.

## How it is verified

- `npm run check` and both builds pass; running `prepare:web-app` again changes nothing.
- Every kind of control has a test for its value, events, message and disabled state.
- A test adds a screen with table rows only.
- In a real browser: list, choose, edit, save and create a contact, also with only the keyboard and in a narrow window.

## Out of scope

- Administration pages, linked records, and a menu or start page. Each gets a plan of its own.
- Deleting records, and sorting or filtering lists on the page.
- Rules for contacts.
