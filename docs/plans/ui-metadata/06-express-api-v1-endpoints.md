# Phase 6: API endpoints

- **Status:** done. Decisions made while building are in
  `docs/plans/2026-12-23-phase-6-api-endpoints-and-system-administration.md`

## Goal and prerequisites

Offer metadata, views and system administration through the API. Needs phase 5 and the
sign-in with GitHub, which both exist.

## References

- `src/controllers/ui-view.controller.ts`, `src/routes/routes.ts` (generated), `tsoa.json`
- `src/ioc.ts`, `src/main.ts`, `openapi.yaml`, `redocly.yaml` (`security-defined` is off)

## Learned in phase 2

- Reading and `PUT` exist in `UiViewController`, with the status codes below.
- Controllers declare `object` as the return type, because tsoa cannot resolve `EntityData<...>`.
- Constructor parameters need `@inject(...)`, because `tsx` does not emit decorator metadata.
- `src/app.ts` turns every error into the `Error` schema and answers unknown `/api` paths with `404`.

## Learned in phase 3

- `MetadataService.load()` already returns the response of `GET /api/v1/metadata`.
- `View` is generated now, so only the other system entities are missing.

## Learned in phase 4

- `find` already offers `filter`, `offset` and `limit` for `/records`. It does not sort or return the total
  number of rows.
- Error codes: `invalid_query` and `invalid_data` are 400, `not_found` and `unknown_type` 404, `conflict`
  409, and `storage_error` 500.
- `upsert` replaces a complete entity. `PUT` with changed fields must use `update`, and `create` for a new
  id.
- Changed system tables are saved in `data/`, and from then on the file in `examples/` is ignored.

## Learned in phase 5

- `UiEventTranslationService.handle` is ready for the events endpoint. It needs the entity as the user sees
  it, so the request must contain the changes that are not saved yet.
- `getView` already returns linked entities. A broken rule is `invalid_data`, so 400.
- Errors contain one text such as `creditLimit: only an active account can have credit`. To show it next to
  the control, add a list with `field` and `message` to the `Error` schema.
- `create` and `upsert` do not run rules yet. Add this before `POST` uses them.
- Run `findWrongReferences` before a system table is saved. The server checks the tables only when it
  starts, so a wrong row would stop the next start.

## Learned from the sign-in

- Every endpoint already returns 401 without a session. System endpoints only need the check that
  `response.locals.user.role` is `administrator`, otherwise 403.
- `User` exists in `openapi.yaml` with the roles `user` and `administrator`. The list of users is itself a system
  table. An administrator must not be able to remove the last administrator.
- Nothing stops a view that names `user` as its entity yet. Refuse system entities in the normal view
  endpoints before the tables can be edited.
- Requests of the browser are protected by a `SameSite=Lax` cookie. `GET` must therefore never change data.

## Detailed design

| Method and path | Purpose |
| --- | --- |
| `GET /api/v1/metadata` | All metadata tables, as `EntityMetadata` |
| `GET /api/v1/view/{viewId}` | An empty view, to create a record |
| `GET /api/v1/view/{viewId}/{entityId}` | A view with data |
| `GET /api/v1/view/{viewId}/records` | Records of a view, with filter and paging |
| `POST /api/v1/view/{viewId}` | Create a record |
| `PUT /api/v1/view/{viewId}/{entityId}` | Change a record |
| `POST /api/v1/view/{viewId}/{entityId}/events` | Run a UI event |
| `/api/v1/system/view/...` | The same operations for system tables |

- `/records` has the same shape as `/{entityId}`, so it must be registered first and `records` cannot
  be used as an id.
- Controllers stay thin: they call a service and turn a `Result` into a status code. `not_found` is
  404, `conflict` is 409, and `invalid_query` or a broken rule is 400.
- `openapi.yaml` stays the source of truth. A test compares its paths with the tsoa routes, so the two
  cannot drift apart.

**System endpoints.** They use the same services with system entities. Two checks are needed:

1. The signed-in user is an administrator: otherwise 403.
2. The normal view endpoints refuse system entities. Otherwise a normal user could read `user` through
   `/api/v1/view`.

Passwords and other secrets are never part of the `User` schema.

## Files to create or modify

- `openapi.yaml`, `redocly.yaml`, `tsoa.json`, `src/ioc.ts`
- `src/controllers/metadata.controller.ts`, `ui-view.controller.ts`, `system-view.controller.ts`, and their
  base classes `api-controller.ts` and `view-controller.ts`
- `src/services/ui-view.service.ts`, `view-builder.ts`, `system-defaults.ts`, `src/auth/auth.routes.ts`
- Sample system tables in `examples/`

## Acceptance criteria

- [x] Every path in `openapi.yaml` has a route, and the other way round.
- [x] System endpoints return 401 when not signed in and 403 to normal users.
- [x] System entities cannot be reached through `/api/v1/view`.
- [x] Errors use the `Error` schema.
