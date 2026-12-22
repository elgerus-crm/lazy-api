# Format on save, lint script and pre-commit hooks

- **Date:** 2026-12-22
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

Code should be formatted and linted without anyone having to remember it. VS Code formats files when
they are saved, and Git formats and lints the staged files before each commit.

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Format on save | Prettier, set per language in `.vscode/settings.json` | Takes priority over other installed formatters |
| Lint script | Keep the existing `npm run lint` and `npm run lint:fix` | They already do what is needed |
| Git hook | `husky` and `lint-staged` | `npm install` activates the hook, and only staged files are processed |
| `lint-staged` version | 16, not 17 | 17 needs Node.js 22.22.1; the repository supports 22.18 |
| Ignored folders | `templates/` and `docs/` are not formatted | Prettier breaks the `{{placeholders}}` in the templates |

## What will be done

1. Configure format on save and recommend the Prettier and ESLint extensions in `.vscode`.
2. Add `.prettierignore`.
3. Install `husky` and `lint-staged`, and add `.husky/pre-commit`. Problems are fixed automatically
   when possible; otherwise the commit is rejected.
4. Document the behaviour in `README.md`.

## How it is verified

- `npm run lint` and `npm run format:check` pass.
- In a temporary copy, a badly formatted file is committed formatted, a file with a lint error that
  cannot be fixed is rejected, and `templates/entity.md` is committed unchanged.

## Out of scope

- Tests and type checking in the hook; run `npm run check` for those.
- Secret scanning, linting on save, and formatting Markdown.
