# Phase 0: Overview and audit

- **Date:** 2026-12-23
- **Status:** phases 1 to 10 are done; 11 and 12 are drafts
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
| Sign-in | With GitHub, for people on a list in the application. See `docs/plans/2026-12-23-sign-in-with-github.md` |
| State in the browser | Classic NgRx store, as in the brief. The standards are updated |
| Rules while editing | Run on the server through the events endpoint, because a rule can need fields that the page does not have |
| Choices | The server sends them, from `x-references` or `enum`. Business views never offer rows of system tables |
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
| `10-administration-pages.md` | Pages for users, roles and the other system tables | 08 |
| `11-linked-records.md` | Contacts and addresses on the page of an account | 08 |
| `12-navigation.md` | A way to reach every view without typing its address | 08 |

## What exists

| Area | Reference | State |
| --- | --- | --- |
| API description | `openapi.yaml`, `redocly.yaml` | Valid. A test compares its paths with the server |
| Generator | `scripts/entity-generator.ts`, `templates/entity.ejs` | `Ui...` classes extend `UiEntity`, all others `BusinessModelItemEntityMetadata`. Each has its own `entityType` |
| Base model | `src/model/metadata/model/entity.entity.metadata.ts` | `BaseEntity` is an interface; `EntityEntityMetadata` is the root class |
| Base classes | `src/model/metadata/model/business.model.item.metadata.ts`, `ui.entity.ts` | Abstract; `UiEntity` adds UI events and UI logic |
| Business object | `BusinessModelObject` in `openapi.yaml`, `examples/business_model_object.json` | Loads linked items; the example links accounts to addresses |
| Metadata tables | `src/services/metadata.service.ts`, `examples/*.json` | Read through the data source and combined in `EntityMetadata` |
| Rules and events | `src/rules`, `src/services/entity`, `examples/entity_event.json` | Run when saving, and while editing if the table lists a UI event |
| Table check | `src/services/metadata-references.ts` | Stops the server at start-up if a table refers to something unknown |
| Server | `src/main.ts`, `src/app.ts`, `src/ioc.ts`, `src/server`, `tsoa.json` | Express 5, tsoa routes, tsyringe. In development, it also serves the web application |
| View endpoints | `src/controllers`, `src/services/ui-view.service.ts`, `src/services/view-builder.ts` | List, create, read, change and run events; separate areas for normal and system tables |
| System tables | `src/services/system-defaults.ts`, `x-system` in `openapi.yaml` | Users, roles, organizations, positions, responsibilities and views; managed on pages below `/system/view` |
| Sample data | `examples/*.json` | Metadata tables, accounts, and one API response (`ui-view.json`) |
| Frontend | `src/web` | Draws any view from its tables: layout, lists, forms, all control types, new records. Its state is in an NgRx store |
| Storage | `src/services/data` | One service for all entities, with checks from `openapi.yaml`, filters, and an adapter for JSON files. No database adapter |
| Sign-in | `src/auth`, `src/web/app/auth` | GitHub accounts on the list in `data/user.json`; protects every endpoint |

## Problems found

Phase 2 solved the failing checks, the missing examples, the Node.js version and the view endpoint.
Still open:

1. **Two aliases for one folder.** `@api/service` and `@api/services` both mean `src/services`.
2. **Standards describe other folders.** `.github/copilot-instructions.md` mentions `apps/api` and `model`,
   which do not exist; the API is in `src`.

## Open decisions

None. The four questions of the audit are answered in the table of decisions.
