# Repository Copilot Instructions

## 1. Project Overview & Tech Stack

This is a TypeScript monorepo running on **Node.js 22 (ESM)** managed with **npm workspaces**.

- **Backend (`apps/api`):** Node.js 22, Express, Mongoose, Zod, Repository Strategy Pattern (Static JSON & MongoDB, extensible to SQL).
- **Frontend (`src/web`):** Latest Angular (Standalone Components, Signals, modern control flow `@if`/`@for`/`@switch`), the classic **NgRx store**, and **Stencil.js** UI library via `@stencil/angular-output-target`.
- **Shared Models (`model/`):** Shared TypeScript contracts, metadata schemas, and domain entities.
- **Testing:** **Jest** for unit tests, **Playwright** for integration/E2E tests.
- **Code Quality:** ESLint + Prettier with strict TypeScript rules.

---

## 2. Monorepo Folder Structure

Respect the workspace boundaries and import paths strictly:

```text
/
├── .github/
│   └── copilot-instructions.md
├── apps/
│   └── api/                 # Express REST API (Node 22 ESM)
├── src/
│   └── web/                 # Angular frontend + SDUI renderer
├── model/                   # Shared packages across api & web
│   ├── api/                 # Shared REST DTOs, request/response & SDUI UI schema contracts
│   ├── metadata/            # UI metadata definitions, component registry descriptors, validation schemas
│   └── entity/              # Core domain entities & business models
├── packages/                # (Optional/Future) Stencil.js component library & Angular output wrappers
├── tests/                   # Playwright integration & E2E test suites
└── package.json             # npm workspaces root configuration
```

- **Cross-Workspace Imports:** Both `apps/api` and `src/web` must import shared API contracts and Server-Driven UI (SDUI) types directly from `model/api`, `model/metadata`, and `model/entity`. Never duplicate DTOs or interfaces across `apps/api` and `src/web`.

---

## 3. Global TypeScript, Linting & Formatting Rules

- **Module System:** Strictly **ECMAScript Modules (ESM)** (`"type": "module"`). Always include explicit `.js` file extensions in relative imports where required by Node 22 ESM resolution.
- **No `any`:** Never use `any`. Use `unknown` with **Zod** type guards/parsers or strict generics when handling dynamic JSON payloads.
- **Explicit Return Types:** All functions, class methods, and arrow functions assigned to variables must declare explicit return types (e.g., `Promise<UserDto>`, `void`, `Signal<boolean>`).
- **Async/Await Enforced:** Always use `async` / `await` instead of raw `.then()` / `.catch()` promise chains. Never leave floating promises unhandled.
- **Formatting:** Adhere strictly to Prettier rules (single quotes, trailing commas, 2-space indentation, semicolons).

---

## 4. Backend Guidelines (`apps/api`)

### Data Access & Repository Strategy Pattern

- All persistence operations must go through an abstraction interface (`IDataRepository<T>` or domain-specific repository interfaces).
- Current concrete implementations:
  - `StaticJsonRepository`: Reads/queries structured JSON files from disk safely using Node 22 `fs/promises`.
  - `MongoRepository`: Uses **Mongoose** models and lean queries returning plain typed objects.
- **Extensibility:** Keep all database-specific logic (Mongoose schemas, query builders, file I/O) encapsulated inside concrete repository classes. Services and controllers must depend _only_ on `IDataRepository` so future adapters (e.g., `MySqlRepository`, `OracleRepository`) can be plugged in via factory/DI configuration without modifying business logic.

### Validation & Type Guards

- Use **Zod** schemas as the single source of truth for runtime validation and type narrowing.
- Validate all incoming HTTP request bodies, query params, and static JSON data sources with `.safeParse()` or `.parse()` before passing data into services or repositories.

### Express Architecture

- Follow a clean layered flow: `Routes -> Controllers -> Services -> IDataRepository`.
- Keep controllers thin: parse/validate input with Zod, call a service method, and return typed JSON responses matching contracts in `model/api`.
- Use centralized Express error-handling middleware; never swallow errors silently.

---

## 5. Frontend Guidelines (`src/web`)

### Modern Angular & State Management

- Use **latest Angular** features exclusively:
  - **Standalone components** (`standalone: true` default; do not generate `NgModule`s).
  - Built-in control flow (`@if`, `@for` with `track`, `@switch`) instead of `*ngIf` / `*ngFor`.
  - `input()` and `output()` signal functions instead of `@Input()` / `@Output()` decorators.
- Use the classic **NgRx store** (`createActionGroup`, `createReducer`, `createSelector`, `createEffect`) for feature and application state. Do not use NgRx SignalStore.
- Components use a facade, such as `UiViewFacade`, and never the store itself. State and actions hold only plain data; turn HTTP errors into messages first.

### Stencil.js UI Library Integration

- Consume Stencil components exclusively through the generated Angular proxy wrappers produced by **`@stencil/angular-output-target`**.
- Do not bypass Angular wrappers with raw DOM queries (`document.querySelector`) or `CUSTOM_ELEMENTS_SCHEMA` hacks unless integrating an unwrapped custom element.

### API-Driven UI (SDUI) Component Architecture

- Angular components that render UI schemas returned by the API must be **pure presentational components**:
  - Communicate **only via `input()` and `output()`**.
  - Do **not** inject HTTP services, repositories, or global stores directly into SDUI leaf/renderer components.
  - Smart container components fetch SDUI payloads via a facade of the NgRx store, pass immutable schema slices down via `input()`, and handle user interactions emitted via `output()`.
- Map incoming JSON UI component descriptors (typed in `model/api` and `model/metadata`) deterministically to their corresponding Angular/Stencil wrapper components.

---

## 6. Testing Standards

- **Unit Tests (Jest):**
  - Co-locate unit tests alongside source files as `*.spec.ts`.
  - Mock `IDataRepository` when testing backend services; test `StaticJsonRepository` and `MongoRepository` independently.
  - Test Angular pure UI components by asserting rendered output for given `input()` signals and verifying `output()` emissions.
- **Integration & E2E Tests (Playwright):**
  - Place end-to-end and full-stack API + UI integration tests in `tests/`.
  - Verify both data source modes (Static JSON and MongoDB) render expected SDUI trees in the Angular frontend.
