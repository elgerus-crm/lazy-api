# Production phase 10: metadata pages

- **Date:** 2026-12-23
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

Administrators can change the screens in the application instead of in JSON files. Last part of
[Production readiness](2026-12-23-production-readiness.md).

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Pages | A list and a page of one record for each of the six metadata tables of the application | They are described by table rows, like all other screens |
| Saving | Only a click on "Save metadata". The enter key saves nothing | A change affects all users at once |
| What the button does | It calls a service of its own, `MetadataSaveService`. For now, this checks the references and saves | A later plan adds a full validation and the generation of the code there |
| Other ways to save | The normal endpoints refuse these tables | The later validation cannot be bypassed |
| Nested values | JSON text, checked when saving. The message names the place inside the value | No special form is needed for each kind of value |
| Id | Chosen when the row is created, then fixed | Other rows refer to it |
| Deleting | Refused if another row needs the deleted one | The server could otherwise not start again |

## What will be done

1. Rows for the pages in `examples/`, with a menu group "Metadata".
2. `PUT` and `POST` below `/api/v1/metadata/{viewId}`, and `isMetadata` in the view, which selects the button.
3. JSON text for nested values in all views, and search by their name in lists.

## How it is verified

- `src/metadata-pages.spec.ts`: every page saves an unchanged row without changing it, wrong values and references are
  refused, and a complete new screen is created row by row.
- Tests of the page, and `e2e/metadata.e2e.ts` in a real browser.
- `npm run check`, both builds and `npm run test:e2e` pass.

## Out of scope

- Generating code, a visual builder, and pages for the metadata of Siebel.
- Undoing a change. The files in Git can replace the tables.
