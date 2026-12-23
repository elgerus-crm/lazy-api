# Phase 0: Overview and audit

- **Date:** 2026-12-23
- **Status:** draft, waiting for review
- **Source:** `docs/plans/evaluate-plan.md`, changed by the decisions below

## Goal

Build an application whose screens are described by metadata tables. The server combines the tables
with business data and sends a view; an Angular application draws it. Each phase has its own file and
ends with something that can be checked.

## Decisions

| Topic | Decision |
| --- | --- |
| UI classes | Generated from `openapi.yaml`, extending the hand-written `UiEntity` |
| Generated interfaces | Extend the base class. `npm run generate` warns when a schema in `openapi.yaml` does not match that class |
| Angular application | Lives in `src/web`, next to the API in `src` |
| `UiEntity` | Extends `BusinessModelItemEntityMetadata`. Only `Ui...` schemas use it; `Account`, `Address` and other business entities do not |
| `entityType` | A generated constant per schema: its name in snake case (`UiViewItem` becomes `ui_view_item`) |
| `BaseEntity` | Only `id` and `name` |
| `BusinessModelObject` | A new `openapi.yaml` component: a main item, linked items, and links |
| Links | Hold field names as plain strings, never record ids. Many-to-many uses an intermediate entity |
| `EntityMetadata` | Described in `openapi.yaml`, listed in `EXCLUDED_ENTITIES`, class written by hand |
| "Everything is a table" | Tables hold configuration. Rules are functions in the business service layer; a table row says which rule runs and when |
| Location of plans | `docs/plans/ui-metadata/` |
| README | May be corrected, not only extended |
| Order | A thin example from end to end is the first build phase |

## Phases

| File | Result | Needs |
| --- | --- | --- |
| `01-readme-and-architecture-docs.md` | Architecture described in the README | Nothing |
| `02-thin-end-to-end-example.md` | One view with two fields: loaded, edited and saved in the browser | 01 |
| `03-base-entities-and-metadata-models.md` | Class hierarchy, `BusinessModelObject`, `EntityMetadata` | 02 |
| `04-generic-datasource-and-local-json-adapter.md` | One way to read and write every entity | 03 |
| `05-entity-link-and-event-translation-services.md` | Links, rules and events | 04 |
| `06-express-api-v1-endpoints.md` | Metadata, view and system endpoints | 05 |
| `07-ngrx-store-and-reactive-view-services.md` | Client state and reactions to changes | 06 |
| `08-pure-angular-ionic-components.md` | Page shell and all controls | 07 |
| `09-dev-web-hosting.md` | One development command and one origin | 08 |

## What exists

| Area | Reference | State |
| --- | --- | --- |
| API description | `openapi.yaml`, `redocly.yaml` | Valid. Has account and view endpoints |
| Generator | `scripts/entity-generator.ts`, `templates/entity.ejs` | Every class extends `BusinessModelItemEntityMetadata` |
| Base model | `src/model/metadata/model/entity.entity.metadata.ts` | `BaseEntity` is an interface; `EntityEntityMetadata` is the root class |
| Business item | `src/model/metadata/model/business.model.item.metadata.ts` | Always sets `entityType` to `business_component` |
| Business object | `src/model/metadata/model/business.model.objet.metadata.ts` | Not used yet; replaced in phase 3 |
| Hand-written view types | `src/model/metadata/view/*.ts` | Duplicate the generated `UiView`, `UiViewItem` and `UiViewItemControl` |
| View tables | `src/model/metadata/model/view*.ts`, `ui.element.entity.ts` | Match the rows in `examples/*.json`, except the columns added in phase 2: `object`, `label` and `requiredLevel` |
| Server | `src/main.ts`, `src/app.ts`, `src/ioc.ts`, `tsoa.json` | Express 5, tsoa routes, tsyringe |
| View endpoint | `src/controllers/ui-view.controller.ts`, `src/services/ui-view.service.ts` | Reads and saves an account through `account-view` |
| Sample data | `examples/*.json` | Views, view items, controls and accounts, and one API response (`ui-view.json`). No admin tables |
| Frontend | `src/web` | One page that draws text fields from a view |
| Storage | `src/services/json-table.ts` | Reads and writes JSON files; temporary until phase 4 |
| Sign-in | None | Not started |

## Problems found

Phase 2 solved the failing checks, the missing examples, the Node.js version and the view endpoint.
Still open:

1. **Two aliases for one folder.** `@api/service` and `@api/services` both mean `src/services`.
2. **Standards disagree with the brief.** `.github/copilot-instructions.md` asks for NgRx SignalStore,
   and the brief for the classic NgRx store. It also describes folders that do not exist, such as
   `apps/api` and `model`; the API is in `src`.

## Open decisions

Questions 1 and 3 are answered: see "Generated interfaces" and "Angular application" above.

| # | Question | Proposal | Needed by |
| --- | --- | --- | --- |
| 2 | Classic NgRx store or SignalStore? | Classic store, as in the brief, and update the standards | Phase 7 |
| 4 | How do users sign in? | Not decided. Without it the system endpoints cannot be protected | Phase 6 |
