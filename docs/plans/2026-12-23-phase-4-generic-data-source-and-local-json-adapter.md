# Phase 4: Generic data source and local JSON adapter

- **Date:** 2026-12-23
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

Read and write every entity through one service, so that a database can replace the JSON files later
without changing the code that uses it. Simultaneous saves must no longer overwrite each other.

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Data checks | Built from `openapi.yaml` when the server starts | Entities were described twice, in `openapi.yaml` and in code, and could drift apart |
| Updates | Send only the changed fields; the data source merges them | Complete entities would undo changes that someone else made in the meantime |
| Same field changed twice | The last save wins | Warning the user needs a version number, which is not planned yet |
| Filters | All operators that `openapi.yaml` describes, with the `@rsql/parser` package | The API description already promises them |
| Table files | Named after their entity type, such as `view_item.json` | No list has to link files to entities |
| Storage | One adapter, registered in `src/ioc.ts` | A database adapter only has to be replaced there |

## What was done

1. Build the checks from `openapi.yaml` in `src/services/data/entity-schemas.ts`.
2. Add `GenericDataSourceService`, the adapter for JSON files and the filters in `src/services/data`.
3. Rename the tables in `examples/` after their entity types.
4. Let `UiViewService` and `MetadataService` use the data source, and remove their own file access.
5. Let the web page send only the fields that the user changed.
6. Update the README and the plans of the later phases.

## How it was verified

- `npm run check` and both builds pass.
- One set of tests describes how every adapter must behave; a database adapter can use it too.
- 20 simultaneous updates are all kept, and two requests that change different fields do not undo each
  other.
- An account can be read, saved and read again through the running application, also when compiled.

## Out of scope

- A database adapter, deleting entities, and sorting.
- Warning a user that someone else changed the same field.
- Endpoints for lists and filters, which come in phase 6, and linked items, which come in phase 5.
