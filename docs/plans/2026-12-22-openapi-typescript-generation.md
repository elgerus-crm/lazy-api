# OpenAPI to TypeScript generation

- **Date:** 2026-12-22
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

One command, `npm run generate`, turns `openapi.yaml` into a complete set of TypeScript interfaces
and classes. The repository also gets the usual TypeScript tooling, unit tests, and an automatic
readable summary for every Claude plan.

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Generator | `swagger-typescript-api` with our own templates | Maintained, already installed and template-based |
| Source of truth | `openapi.yaml`; generated files are never edited | Hand edits are lost on the next run |
| Naming | `error.entity.ts` with `IError` and `ErrorEntity` | Follows the repository standards |
| Loose values | `unknown`, never `any` | Follows the repository standards |
| TypeScript | 6.0, not 7 | `typescript-eslint` and `ts-jest` do not support 7 yet |
| Tests | Jest, next to the source | Requested during implementation; matches the standards |
| Plan summaries | One Markdown file per plan in `docs/plans` | Readable in the repository without the chat |

## What will be done

1. Generate one file per schema plus an `index.ts` in `src/generated`, using `templates/`.
2. Add npm scripts for build, type check, lint, format and tests; `npm run check` runs all checks.
3. Add a Claude hook in `.claude/settings.json` that requests a summary when a plan is approved.
4. Document the workflow in `README.md` and `CLAUDE.md`.

## How it is verified

- `npm run generate` twice gives identical files that compile in strict mode.
- `npm run check` and `npm run build:api` pass.
- Unit tests cover references, enums, optional fields, compositions and invalid specs.

## Out of scope

- Playwright, the `apps/*` structure, CI, and the other files deleted from the working tree.
- Schemas built with `allOf` or `oneOf`, and enums, get a type but no class.
