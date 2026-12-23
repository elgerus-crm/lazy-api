# Import aliases (`@api/...`)

- **Date:** 2026-12-22
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

Imports between folders use short, stable names instead of long relative paths. For example,
`'../model/metadata/general/ui.label.metadata.ts'` becomes
`'@api/model/metadata/general/ui.label.metadata.ts'`.

| Folder | Alias |
| --- | --- |
| `src/model/metadata/` | `@api/model/metadata/` |
| `src/services/` | `@api/service/` |
| `src/generated/` | `@api/model/entity/` |

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Definition | `paths` in `tsconfig.json` | TypeScript and VS Code both read it |
| Two entries per alias | One ends in `.ts`, one does not | The first allows the `.ts` extension in imports; the second covers JSON |
| Compiled code | Our own script turns aliases into relative paths after `tsc` | TypeScript does not do it, and Node.js cannot load the aliases |
| `tsc-alias` | Not used | It does not handle imports that end in `.ts` |
| Same folder | Imports stay as `./file` | They are already short |

## What will be done

1. Define the aliases in `tsconfig.json` and `jest.config.js`.
2. Add `scripts/resolve-aliases.ts` and run it as part of `npm run build`.
3. Replace the `../` imports in `src` and in `templates/entity.ejs`, then run `npm run generate`.
4. Update the 4 generator tests that still expected the class names from before the rename to
   `BusinessModelItemEntityMetadata`.
5. Document the aliases in `README.md` and the code standards.

## How it is verified

- `npm run generate` and `npm run check` pass.
- After `npm run build`, `dist` contains no aliases and Node.js can load it.

## Out of scope

- Files in `scripts/`: Node.js runs them directly, without the build, so they cannot use aliases.
- A lint rule that forbids `../` imports.
