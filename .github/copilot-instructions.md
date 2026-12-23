# GitHub Copilot Instructions

Follow [AGENTS.md](../AGENTS.md) as the single source of truth for repository architecture,
generated and protected files, core invariants, TypeScript/ESM rules, import aliases, testing, and
commands.

For detailed coding conventions (naming, import ordering, `Result<T, E>`, Angular/Ionic/NgRx, and
comments), follow [code-standards.instructions.md](./instructions/code-standards.instructions.md).

Do not assume a monorepo layout: there is no `apps/api`, `model/`, `packages/`, `tests/`, Mongoose,
or Stencil.js in this repository. Browser tests use Playwright and are in `e2e/`.

## Reviewing pull requests

Comment on the changed line, say what goes wrong and when, and suggest a fix. Look for these
problems first:

1. **Access:** business records read or written without `withAccess(...)`, `'all'` used outside
   scripts and tests, views opened without `findView`, or `x-system` tables visible in business views.
2. **Secrets:** content of `.env` or `data/`, tokens, or passwords in code, logs, or error messages.
3. **Wrong results:** swallowed errors, expected failures thrown instead of returned as
   `Result<T, E>`, and changes that work in only one of `LocalJsonAdapter` and `MongoAdapter`.
4. **Generated files edited by hand:** the source must change too (see AGENTS.md).
5. **Missing tests** for new behaviour.

Do not comment on formatting or import style: Prettier and ESLint check them. Do not review the
content of generated files (`src/generated/`, `docs/entities/`, `src/routes/routes.ts`,
`example.open.api.yaml`).
