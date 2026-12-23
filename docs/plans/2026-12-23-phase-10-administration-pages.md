# Phase 10: Administration pages

- **Date:** 2026-12-23
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

Let administrators manage users, roles, organizations, positions, responsibilities and views on pages. Until now,
this was possible only through the API.

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Address | `/system/view/<viewId>`, next to `/view/<viewId>` | It matches the API, so the page knows which endpoints to use |
| Layout | A list with a form below it, described by table rows | The same components draw it as any other view |
| Role, organization, position, responsibility | Select fields | Nobody has to know or type an id |
| Id of a new record | Set by the server | Ids are never shown; the API still accepts a chosen id |
| "New" button | Shown only if the form has every field that a new record needs; the server decides this | Users need a GitHub account number, and views a template, so a form could never save them |
| New users | Still added with `npm run user:add` | It finds the account number at GitHub |
| No permission | The message says to ask an administrator | People know what to do next |

## What will be done

1. Add `canCreate` to the view in `openapi.yaml` and calculate it in `src/services`.
2. Turn the system views into lists with a form in `examples/`.
3. Add the area to addresses, requests and the store in `src/web/app/view`, and a route for system views.
4. Update the README, the overview and the plans of later phases.

## How it is verified

- `npm run check` and both builds pass.
- Tests cover the endpoints and addresses of both areas, the select fields, the "New" button and the message.
- In a real browser, with the real server: an administrator creates a role and gives it to a user; another user sees no data.

## Out of scope

- A menu for these pages; that is phase 12.
- Adding users on a page, and deleting records.
- Editing the other metadata tables.
