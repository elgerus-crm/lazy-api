# lazy-api

A small CRUD API and a Angular Ngrx UI built on top with Node.js and TypeScript. It stores records in a local
JSON file or a mongo db with the HTTP layer depending on a repository interface so storage can be replaced without changing the API contract.

## Generate the TypeScript model

Requires Node.js 22.18 or later.

```bash
npm install
npm run generate
```

This reads `openapi.yaml` and writes one file per schema to `src/generated`, plus an `index.ts`.
Each object schema becomes an interface and a class, for example `IAccount` and `AccountEntity`.
Both extend `BusinessModelItemEntityMetadata`. The interfaces add their own typed fields; the classes
keep values other than `id` and `name` in `attributes`. Enums and
combined schemas (`allOf`, `oneOf`) become types. Do not edit these files: change `openapi.yaml` or
`templates/` and run the command again.

The same command documents each object schema and its class in `docs/entities`, for example
`account.entity.md`, using `templates/entity.md`. Do not edit those files either.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run generate` | Generate the model and its documentation, and type-check it |
| `npm run check` | Format check, lint, type check and tests |
| `npm test` | Jest unit tests (`test:watch`, `test:coverage`) |
| `npm run lint` | Report lint problems without changing files |
| `npm run lint:fix` / `npm run format` | Fix lint and formatting problems |
| `npm run build` | Compile `src` to `dist` |
| `npm run docs:html` | Build the API documentation in `docs/api.html` |
| `npm run build:api` | Generate, document and build |

## Import aliases

Use an alias to import from another folder in `src`, and `./` for files in the same folder. Include the
file extension:

```ts
import { UiLabelsService } from '@api/service/ui.label.service.ts';
```

| Alias | Folder |
| --- | --- |
| `@api/model/metadata/` | `src/model/metadata/` |
| `@api/service/` | `src/services/` |
| `@api/model/entity/` | `src/generated/` |

To add one, define it in `tsconfig.json` (two entries, like the existing ones) and in
`jest.config.js`. `npm run build` replaces the aliases with relative paths in `dist`. Files in
`scripts/` cannot use them, because Node.js runs those files directly.

## Formatting and commits

VS Code formats TypeScript, JavaScript, JSON and YAML files with Prettier when you save them. Install
the extensions it recommends for this workspace.

`npm install` also sets up a Git pre-commit hook. It fixes lint and formatting problems in the staged
files and adds the fixes to the commit. If a lint problem cannot be fixed automatically, the commit is
rejected. The hook does not run the type check or the tests: use `npm run check` for those.

## Plan summaries

Each approved Claude plan is summarised in `docs/plans`, using `docs/plans/TEMPLATE.md`. The hook
that requests it is in `.claude/settings.json`.
