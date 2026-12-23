# Siebel data model

- **Date:** 2026-12-23
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

Show the data model of Oracle Siebel CRM in the application, next to the shared CRM and ERP model. Siebel gets a tree of
its own in the folders, the API and the menu, so nobody can confuse the two models.

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Separation | A second model with its own schemas, rows, views and saved data in `models/siebel` | The shared model stays as it is, and neither can refer to records of the other |
| Addresses | `/api/v1/model/siebel/view/...` and the page `/model/siebel/view/...` | The address tells which model it is; current addresses do not change |
| Names | `S_ORG_EXT` becomes the class `SiebelOrgExt`; the schema keeps the names of the table and columns | Readable code that people who know Siebel still recognise |
| Parties | Accounts, contacts and positions are tables of their own that extend `S_PARTY` | Siebel does it this way |
| Users | `S_USER` holds example data only | Signing in uses the users of the application |
| Columns | Main columns only; those that Oracle's documentation did not confirm are marked | Oracle does not publish a full list of columns |
| Link to the shared model | Only the report shows which entity matches which table | A link in the data would mix the models |

## What will be done

1. Let the server, the generator and the web application handle more than one model.
2. Describe 48 Siebel tables in `models/siebel/openapi.yaml`, with connected example rows and pages for each.
3. Add one "Siebel" entry to the menu that opens into its areas.
4. Generate `docs/siebel/data-model-report.md`, with diagrams for each area.

## How it is verified

- `npm run check` and both builds pass.
- Tests check that every reference exists, that every page works, and that no model can read records of the other.
- In a real browser: the menu tree, a list and a record.

## Out of scope

- Industry tables, access rules and a connection to a Siebel system.
- Creating an account in one step; the party comes first.
- A page for administrators to change the Siebel views.
