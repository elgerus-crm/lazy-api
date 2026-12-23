# Production readiness

- **Date:** 2026-12-23
- **Branch:** `feature/initial-model`
- **Status:** in progress

## Goal

Turn the prototype into an application that can run in production: with access rights, a database, deleting, searching,
hosting and automatic checks. Ten reports described this work separately. This plan orders them so that nothing is built
twice.

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Order | Checks first, then access, then everything that changes the storage interface, then MongoDB | Every later endpoint is built with access rights, and the MongoDB adapter is written once |
| Views | A user has one responsibility, which lists the views that the user can open | The menu and the server follow one table |
| Records | Every business record belongs to an organization. Users see those of their own organization and of all below it | Organizations form a tree |
| Forgotten access check | The data source refuses a request for business data without an access scope | An error is better than a leak |
| Database | MongoDB, also for the metadata tables. JSON files stay the default for development | Administrators edit the metadata in the application |
| Deleting | Records are marked as deleted | Other records may still refer to them |
| Metadata | Saved only by a click on "Save metadata" | A later plan adds full validation and code generation to this button |
| Hosting | Nginx in front of Node.js, both in Docker | One origin for the page and the API |
| Browser tests | Playwright, with a server that exists only in the tests | The real server gets no way around the sign-in |

## What will be done

Each phase has its own summary in this folder when it starts, and ends with one commit.

1. Workflow with all checks and builds, browser tests, and one alias for `src/services`.
2. Access by responsibility and organization.
3. Search, filters and sorting in lists.
4. Deleting records.
5. Searchable choices, and previous and next records in tables of any size.
6. Adding, linking and unlinking records on the page of their parent.
7. More business rules.
8. MongoDB adapter and seeding.
9. Docker and Nginx.
10. Pages for the metadata tables.

## How it is verified

- `npm run check`, `npm run build`, `npm run build:web` and `npm run test:e2e` pass after each phase.
- Every endpoint is tested with users of a parent, a child and an unrelated organization, and with a responsibility
  without the view.
- The JSON and the MongoDB adapter pass the same contract tests.

## Out of scope

- Code generation from the metadata pages, a visual view builder, and pages for the Siebel metadata.
- Business rules in the browser, moving a record to another organization, and restoring deleted records.
- A server, a domain, certificates and backups.
