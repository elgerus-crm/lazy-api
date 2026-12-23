# Repository Coding Standards

This document defines the mandatory coding standards, naming conventions, and architectural patterns for all workspaces (`apps/api`, `src/web`, `model/*`, `packages/*`, and `tests/`).

---

## 1. Naming Conventions

### Files & Directories

- **All Filenames:** Strictly `kebab-case` across all workspaces.
  - Backend: `view.controller.ts`, `view.service.ts`, `mongo-view.repository.ts`, `static-json.repository.ts`
  - Frontend: `view-profile.component.ts`, `view-renderer.component.ts`, `view.reducer.ts`
  - Shared Models: `view.dto.ts`, `sdui-schema.metadata.ts`, `viewnpm.entity.ts`
  - Unit Tests: Co-located as `<filename>.spec.ts`
  - E2E Tests: Located in `tests/` as `<feature>.e2e.spec.ts`

### Code Symbols

- **Interfaces:** `PascalCase` prefixed with `I` (e.g., `IUserDto`, `IDataRepository`, `ISduiNodeMetadata`, `IResult`).
- **Types, Classes & Enums:** `PascalCase` without prefix (e.g., `UserEntity`, `MongoRepository`, `Result`, `ComponentType`).
- **Variables, Properties & Functions:** `camelCase` (e.g., `fetchUserById`, `isLoading`, `userList`).
- **Constants:** `UPPER_SNAKE_CASE` for module-level primitive constants and configuration keys (e.g., `MAX_RETRY_ATTEMPTS`, `DEFAULT_PAGE_SIZE`).

---

## 2. TypeScript & Type Safety

- **Strict Typing:** `any` is strictly forbidden. Use `unknown` paired with **Zod** schemas or type guards for dynamic payloads.
- **Explicit Return Types:** Every function, class method, and arrow function assigned to a variable must declare an explicit return type (e.g., `Promise<Result<IUserDto, IAppError>>`, `void`, `Signal<boolean>`).
- **Type-Only Imports:** Always use `import type` when importing interfaces, types, or type-only symbols so bundlers and Node 22 ESM cleanly erase types at runtime.
- **Immutability by Default:** Prefer `const` over `let`. Never use `var`.

---

## 3. Module System, Path Aliases & Import Ordering

### ESM & Path Aliases

- **Node 22 ESM:** All workspaces use `"type": "module"`. Include explicit `.js` extensions on relative imports in `apps/api` and `model/*` where required by Node ESM resolution.
- **Import aliases:** In `src`, import from other folders with `@api/model/metadata/`, `@api/service/` or `@api/model/entity/` (`src/generated`), including the `.ts` extension. Use `./` within the same folder. Files in `scripts/` cannot use the aliases.
- **Workspace Aliases:** Never use deep relative paths (`../../../model/...`) across workspace boundaries. Always use configured TypeScript path aliases:
  - `@model/api`
  - `@model/entity`
  - `@model/metadata`

### Import Grouping Order

Group imports in the following strict order, separated by a single blank line:

1. **Node.js / Framework Built-ins** (`node:fs/promises`, `@angular/core`, etc.)
2. **Third-Party External Packages** (`express`, `mongoose`, `zod`, `@ngrx/store`)
3. **Shared Workspace Packages** (`@model/api`, `@model/entity`, `@model/metadata`)
4. **Internal Relative Imports** (`./user.service.js`, `../components/card.component`)

_Within each group, place value imports first, followed by `import type` statements._

```typescript
import { readFile } from "node:fs/promises";

import { z } from "zod";

import type { IUserDto } from "@model/api";
import type { IUserEntity } from "@model/entity";

import { BaseRepository } from "./base.repository.js";
import type { IDataRepository } from "./data-repository.interface.js";
```

---

## 4. Error Handling & Result Pattern

### Discriminated Union `Result<T, E>`

Do not throw exceptions for expected domain, validation, or persistence failures. Services and repositories must return a standardized `Result<T, E>` type defined in `@model/api`:

```typescript
export interface IAppError {
  code: string;
  message: string;
  details?: unknown;
}

export type Result<T, E = IAppError> =
  | { isOk: true; data: T }
  | { isOk: false; error: E };
```

### Usage Rules

- **Repositories & Services:** Catch low-level database, filesystem, or Zod validation errors internally and return `{ isOk: false, error: { code, message, details } }`.
- **Controllers (`apps/api`):** Unwrap `result.isOk`:
  - If `true`, respond with the appropriate HTTP status (`200`, `201`) and `result.data`.
  - If `false`, map `result.error.code` to the corresponding HTTP error status (`400`, `404`, `422`, `500`) and return the standardized error payload.
- **Unexpected Crashes:** Reserve `throw` and Express global error-handling middleware strictly for unhandled programmer bugs or fatal infrastructure failures.
- **Async/Await:** Always use `async` / `await`. Never use raw `.then()` / `.catch()` chains or leave floating promises unhandled.

---

## 5. Function Design & Control Flow

- **Guard Clauses:** Use early returns to handle invalid states and error results first. Avoid deeply nested `if / else` blocks.
- **Single Responsibility:** Keep functions focused on one clear task. Extract complex transformations or predicates into named helper functions.
- **Zod at Boundaries:** Validate all untrusted inputs (HTTP requests, query parameters, JSON files) using `schema.safeParse(input)` at system boundaries before passing typed data inward.

---

## 6. Angular & NgRx Conventions (`src/web`)

- **Standalone & OnPush:** Every component must be `standalone: true` and set `changeDetection: ChangeDetectionStrategy.OnPush`.
- **Signal Inputs & Outputs:** Use `input()`, `input.required()`, and `output()` instead of `@Input()` and `@Output()` decorators.
- **Template Control Flow:** Exclusively use `@if`, `@for` (always with a unique `track` expression), and `@switch`. Do not use `*ngIf`, `*ngFor`, or `*ngSwitch`.
- **Dependency Injection:** Constructor injection and `inject()` are both permitted; keep injected dependencies `private readonly`.
- **RxJS & Signals:** Shared state is in the classic NgRx store. Components read it as signals from a facade, never from the store itself. State that only one component needs is a signal in that component. Where RxJS streams are used, prefer the `async` pipe or `toSignal()` over manual `.subscribe()` calls.
- **SDUI Purity:** Presentational SDUI components must have zero service or store dependencies—communicate strictly through `input()` and `output()`.

---

## 7. Comments & Formatting

- **Minimalist Comments:** Write self-documenting code with clear variable and function names. Do not leave commented-out code in files.
- **TSDoc:** Exported classes, interfaces and services have a TSDoc comment that explains their purpose. Do not repeat what the name or type already says, and do not document obvious methods.
- **When to Comment:** Add brief inline comments _only_ to explain non-obvious business constraints, regex patterns, or external API workarounds (`// WHY: ...`).
- **Prettier Baseline:**
  - Single quotes (`'`)
  - Trailing commas (`all`)
  - 2-space indentation
  - Semicolons required (`;`)
  - Print width: `100` characters
