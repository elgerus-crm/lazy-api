# Express, tsoa, DI and Swagger UI

- **Date:** 2026-12-22
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

Add a runnable Express entrypoint that uses tsoa-generated routes and tsyringe dependency injection.
The development server serves Swagger UI from a dynamically generated example OpenAPI document,
while production keeps Swagger UI disabled.

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Runtime framework | Express 5 with tsoa 7 prerelease | The approved tsoa release declares Express 5 and TypeScript 6 support |
| Dependency injection | tsyringe with `reflect-metadata` | Keeps controller dependencies injectable and uses the requested IoC container |
| Example generation | Existing `js-yaml` plus a TypeScript script | Reuses the installed parser and keeps the script importable |
| Swagger UI | Mounted only when `NODE_ENV !== 'production'` | Keeps development documentation out of production |
| Browser opening | `concurrently`, `wait-on`, and `open-cli` | Starts the server and opens `/docs` only after it responds |

## What will be done

1. Add the approved runtime and development packages to `package.json`.
2. Add `src/main.ts`, `src/ioc.ts`, a sample service, and a tsoa controller for the existing view
   endpoints.
3. Add `tsoa.json` and generate its Express routes.
4. Add `scripts/inject-examples.ts` to copy or enrich `openapi.yaml` into
   `example.open.api.yaml`.
5. Add the decorator flags and npm scripts for preprocessing, build, start, and development.

## How it is verified

- `npm run inject-examples` produces `example.open.api.yaml`.
- `npm run tsoa:routes` generates valid Express routes.
- `npm run build`, `npm run format:check`, `npm run typecheck`, and the preprocessor tests pass.
- `npm run dev` starts the server and opens `/docs` after it becomes responsive.
- Full `npm run lint` remains blocked by the pre-existing unused import in
  `src/model/metadata/model/view.response.ts`.
- Full Jest remains blocked by the pre-existing `AccountEntity` naming expectation in
  `scripts/entity-generator.spec.ts`.

## Out of scope

- Changing the existing OpenAPI endpoint contracts or generated entity files.
- Adding database persistence or authentication.
