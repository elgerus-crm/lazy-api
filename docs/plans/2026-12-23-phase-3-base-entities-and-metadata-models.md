# Phase 3: Base entities and metadata models

- **Date:** 2026-12-23
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

Give the model its final structure. Every entity gets its own type, the UI entities get their own base
class, and the metadata tables are described in one place. The later phases build on this. The page in
the browser keeps working as before.

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Entity type | The generator gives each entity its own `entityType`, such as `ui_view_item` | Until now, every entity called itself `business_component` |
| UI entities | Schemas whose name starts with `Ui` extend `UiEntity`; all others do not | Only UI entities have UI events and UI logic |
| Metadata tables | Described in `openapi.yaml` and generated, including `View` | The hand-written types no longer matched the tables |
| `EntityMetadata` | Written by hand; a test compares it with its description in `openapi.yaml` | It combines all tables and is not an entity of its own table |
| Table rows | Do not repeat `entityType` and `attributes`; the server adds them | Both would be the same in every row |
| Control table | Rows have `id` and `name`; `name` replaces `controlName` | Every entity needs both, and `controlName` held the same thing |

## What will be done

1. Make the base class abstract and add `UiEntity` in `src/model/metadata/model`.
2. Extend the generator in `scripts/entity-generator.ts` with entity types and base classes.
3. Describe the tables, business objects and their links in `openapi.yaml`, and correct `Account` and
   `Address`.
4. Add `MetadataService`, which reads the tables, and let `UiViewService` use it.
5. Remove the hand-written types that the generated ones replace.
6. Update the README and the plans of the later phases.

## How it is verified

- `npm run check` and both builds pass, and `npm run generate` prints no warning.
- Tests check the base class and type of each entity, and that UI logic never appears in the JSON.
- TypeScript compares `EntityMetadata` with the class that would be generated from `openapi.yaml`.
- An account can still be read, saved and read again through the running application.

## Out of scope

- Loading linked items, the event table and checks for broken references, which come in phase 5.
- The metadata endpoint and the system entities, which come in phase 6.
- Using template slots and control types in the page, which comes in phase 8.
