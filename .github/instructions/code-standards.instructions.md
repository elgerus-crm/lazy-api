---
applyTo: '**/*.{ts,html,css}'
---

# Repository Coding Standards

Detailed conventions for `src/`, `src/web/`, and `scripts/`. For repository overview, generated
files, invariants, and commands, see [AGENTS.md](../../AGENTS.md).

---

## 1. Naming Conventions

### Files & Directories

- **Filenames:** Use `kebab-case` (existing dot-separated names such as `ui.label.service.ts` and
  `business.model.item.metadata.ts` may remain as-is).
  - Backend: `ui-view.controller.ts`, `ui-view.service.ts`, `local-json.adapter.ts`
  - Frontend: `view.page.ts`, `ui-control.component.ts`, `view.reducer.ts`, `ui-view.facade.ts`
  - Unit tests: co-located next to the source as `<filename>.spec.ts`
- **Generated files:** Never rename or edit files under `src/generated/`, `docs/entities/`, or
  `src/routes/routes.ts`. Edit their source (`openapi.yaml`, `models/*/openapi.yaml`, `templates/`,
  or `src/controllers/*.ts`) and regenerate.

### Code Symbols

- **Interfaces:** `PascalCase` prefixed with `I` (for example `IDataSourceAdapter`, `IAppError`,
  `IProblem`, `IAccount`).
- **Types, Classes & Enums:** `PascalCase` without prefix (for example `Result`,
  `LocalJsonAdapter`, `UiViewService`).
- **Variables, Properties & Functions:** `camelCase`.
- **Constants:** `UPPER_SNAKE_CASE` for module-level primitive constants and DI symbols (for
  example `DATA_SOURCE_ADAPTER`, `DATA_FOLDERS`, `MAX_SLUG_LENGTH`).

---

## 2. TypeScript & Type Safety

- **Strict typing:** `any` is forbidden (`@typescript-eslint/no-explicit-any`). Use `unknown` with
  Zod schemas or type guards for untrusted payloads.
- **Explicit return types:** Declare explicit return types on functions and class methods
  (`@typescript-eslint/explicit-function-return-type`, expressions allowed).
- **Type-only imports:** Always use `import type` for type-only symbols (`verbatimModuleSyntax` and
  `@typescript-eslint/consistent-type-imports`).
- **Runtime-erasable syntax:** Keep server/scripts code compatible with `erasableSyntaxOnly` and
  `noUncheckedIndexedAccess` (no parameter properties or runtime `enum` declarations in `src/`
  outside `src/web/`).
- **Immutability by default:** Prefer `const` over `let`; never use `var`.
- **JSON vs class instances:** Generated interfaces extend base classes with methods. Use
  `EntityData<T>` for stored or transferred JSON data.

---

## 3. Module System, Path Aliases & Import Ordering

### ESM & Path Aliases

- The package uses `"type": "module"`.
- **Server (`src/`, excluding `src/web/`):** Include explicit `.ts` extensions on relative imports
  and `@api/*` alias imports (`rewriteRelativeImportExtensions: true`). Use `./` within the same
  folder.
- **Web (`src/web/`):** Uses bundler resolution. Local relative imports omit extensions (for example
  `./controls/text.control`), while `@api/model/metadata/*.ts` and `@api/model/entity/*.ts`
  imports include `.ts`.
- **Scripts (`scripts/`):** Run directly in Node.js; use relative imports with `.ts` extensions.
  `scripts/` cannot use `@api/*` aliases.
- **Configured aliases** (`tsconfig.json` and `jest.config.js`):
  - `@api/model/metadata/*` -> `src/model/metadata/*`
  - `@api/service/*` (and legacy `@api/services/*`) -> `src/services/*`
  - `@api/model/entity/*` -> `src/generated/*`
  - `@api/auth/*` -> `src/auth/*`
  - `@api/rules/*` -> `src/rules/*`
  - `@api/routes/*` -> `src/routes/*`
  - `src/web/` may import only `@api/model/metadata/*.ts` and `@api/model/entity/*.ts` (types only)
    and must never import server code.

### Import Grouping Order

Group imports in this order, separated by a blank line:

1. **Node.js / framework built-ins** (`node:fs/promises`, `@angular/core`, etc.)
2. **Third-party packages** (`express`, `zod`, `@ionic/angular`, `@ngrx/store`, `tsyringe`)
3. **Repository aliases** (`@api/model/metadata/*`, `@api/model/entity/*`, `@api/service/*`, etc.)
4. **Relative imports** (`./...`, `../...`)

Within each group, place value imports first, followed by `import type` statements.

```typescript
import { readFile } from 'node:fs/promises';

import { z } from 'zod';

import type { IProblem } from '@api/model/metadata/general/problem.ts';
import type { IAppError, Result } from '@api/model/metadata/general/result.ts';

import { fail } from './data-source.adapter.ts';
import type { DataSourceError } from './data-source.adapter.ts';
```

---

## 4. Error Handling & Result Pattern

Do not throw exceptions for expected domain, validation, or storage failures. Return `Result<T, E>`
from `@api/model/metadata/general/result.ts`:

```typescript
export interface IAppError<Code extends string = string> {
  code: Code;
  message: string;
  details?: unknown;
}

export type Result<T, E = IAppError> = { isOk: true; data: T } | { isOk: false; error: E };
```

- **Adapters & services:** Catch expected I/O, query, or validation errors and return
  `{ isOk: false, error }` (for example `DataSourceError` with `problems?: readonly IProblem[]` in
  `IDataSourceAdapter`).
- **Controllers (`src/controllers/`):** Unwrap `result.isOk` and map failure codes to appropriate
  HTTP status responses. Never swallow errors.
- **Unexpected failures:** Reserve thrown errors for startup invariants (`assertMetadata`),
  programmer bugs, and Express's error handler in `src/app.ts`.
- **Async/await:** Prefer `async` / `await` over raw `.then()` / `.catch()` chains and never leave
  floating promises unhandled (`@typescript-eslint/no-floating-promises`).

---

## 5. Backend Architecture (`src/`)

- **Layered flow:** `tsoa` controllers (`src/controllers/`) -> services (`src/services/`) ->
  `GenericDataSourceService` -> `IDataSourceAdapter` (`LocalJsonAdapter` registered in
  `src/ioc.ts`).
- **DI registration:** Register services, factories, and adapters in `src/ioc.ts` (`tsyringe`).
  Keep controllers and services dependent on `IDataSourceAdapter` / `GenericDataSourceService`,
  never on file I/O directly.
- **Schema validation:** Validate data against `openapi.yaml` (and `models/*/openapi.yaml`) via
  `EntitySchemas`, and validate untrusted HTTP payloads / env config with Zod at boundaries.
- **Auth & system isolation:** `createApp` (`src/app.ts`) requires a signed-in user for `/api`
  (except sign-in routes) and `administrator` for `/api/v1/system`. Never expose `x-system: true`
  tables or system select choices in normal business views.
- **Business rules:** Put pure rule functions in `src/rules/`, register them in `src/rules/rules.ts`,
  and wire events via `examples/entity_event.json`. Keep `src/rules/` free of server-only imports.
- **Guard clauses & single responsibility:** Use early returns to handle invalid states and errors
  first. Keep CLI entry points in `scripts/` thin and move testable logic into importable modules.

---

## 6. Angular, Ionic & NgRx Conventions (`src/web/`)

- **Standalone & `OnPush`:** Components are standalone (default in Angular 22) and set
  `changeDetection: ChangeDetectionStrategy.OnPush`.
- **Signal inputs & outputs:** Use `input()`, `input.required()`, and `output()` instead of
  `@Input()` and `@Output()` decorators.
- **Template control flow:** Use `@if`, `@for` (with a unique `track`), and `@switch` rather than
  `*ngIf`, `*ngFor`, or `*ngSwitch`.
- **UI library:** Use **Ionic 9** (`@ionic/angular`) components; there is no Stencil.js library in
  this repository.
- **Dependency injection:** Prefer `inject()` or constructor injection with `private readonly`
  fields.
- **NgRx store & facades:** Keep shared state in the classic NgRx 22 store
  (`src/web/app/app.state.ts`) using plain serializable data (strict immutability and
  serializability runtime checks are enabled). Components read state as signals through facades
  (`UiViewFacade`, `SessionFacade`, `MenuFacade`), never the store directly. Component-local state
  uses signals.
- **Pure UI components (`src/web/app/ui/`):** Communicate strictly via `input()` and `output()`.
  ESLint forbids `@ngrx/*`, `@angular/common/http`, `@angular/router`, `view/`, and `auth/` imports
  in non-spec files there.

---

## 7. Testing

- **Jest 30 unit tests:** Co-locate `*.spec.ts` files next to the source.
  - Server and scripts: `npm test` (`jest.config.js`).
  - Angular app: `npm run test:web` (`jest.web.config.js`).
- **Storage contracts:** Any new `IDataSourceAdapter` must pass the contract suite in
  `src/services/data/testing/data-source.contract.ts`.
- **Pure UI tests:** Assert rendered output for given `input()` signals and emitted `output()`
  events.
- **Full verification:** Run `npm run check` (`format:check`, `lint`, `typecheck`, `typecheck:web`,
  `test`, `test:web`) before finishing changes.

---

## 8. Comments & Formatting

- **Minimalist comments:** Write self-documenting code and remove commented-out code.
- **TSDoc:** Document exported classes, interfaces, and services briefly by purpose without
  repeating names or types.
- **Inline comments:** Use only for non-obvious constraints, invariants, or workarounds
  (`// WHY: ...`).
- **Prettier (`.prettierrc.json`):**
  - Single quotes (`'`)
  - Trailing commas (`all`)
  - 2-space indentation
  - Semicolons required (`;`)
  - Print width: `100`
  - Line endings: `lf`
