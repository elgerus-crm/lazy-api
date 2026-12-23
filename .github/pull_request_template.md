## Summary

**Description:**
Describe what this PR changes and why.

**Related Issue(s):**
Closes #

---

## Workspaces Affected

- [ ] `apps/api` (Express REST API)
- [ ] `src/web` (Angular Frontend & SDUI Renderer)
- [ ] `model/` (`model/api`, `model/metadata`, `model/entity`)
- [ ] `packages/` (Stencil.js UI Library & Angular Output Wrappers)
- [ ] `tests/` (Playwright Integration & E2E)

---

## Global Standards (Required for All PRs)

- [ ] **ESM Imports:** Relative imports include explicit `.js` extensions where required by Node 22 ESM.
- [ ] **Strict Typing:** Zero `any` usage; dynamic payloads use `unknown` + Zod type guards or strict generics.
- [ ] **Explicit Return Types:** All functions, methods, and assigned arrow functions declare explicit return types.
- [ ] **Async Handling:** All promises use `async` / `await` with no unhandled floating promises.
- [ ] **Formatting & Linting:** ESLint and Prettier pass without warnings or errors.

---

## Workspace-Specific Guardrails

### Shared Models (`model/`)

- [ ] Contracts are defined once in `model/api`, `model/metadata`, or `model/entity` (no duplicate DTOs in `apps/api` or `src/web`).

### Backend (`apps/api`)

- [ ] **Layered Flow:** Changes strictly follow `Routes -> Controllers -> Services -> IDataRepository`.
- [ ] **Repository Pattern:** Database/file I/O logic is encapsulated inside concrete repositories (`StaticJsonRepository`, `MongoRepository`); services depend only on `IDataRepository`.
- [ ] **Zod Validation:** Incoming HTTP requests, query params, and static JSON sources are validated via `.safeParse()` or `.parse()`.
- [ ] **Error Handling:** Errors propagate cleanly to the centralized Express error middleware.

### Frontend (`src/web`)

- [ ] **Modern Angular:** Uses standalone components, `@if`/`@for` (with `track`)/`@switch`, and signal `input()`/`output()`.
- [ ] **State Management:** Feature/app state is in the classic NgRx store (actions, reducers, selectors, effects), and components use it only through a facade.
- [ ] **Stencil Integration:** Stencil components are consumed via `@stencil/angular-output-target` wrappers (no raw DOM queries or `CUSTOM_ELEMENTS_SCHEMA` workarounds).
- [ ] **SDUI Purity:** SDUI leaf/renderer components are pure presentational components using only `input()` and `output()` (no injected HTTP services or global stores).

---

## Testing Checklist

- [ ] **Unit Tests (Jest):** Co-located `*.spec.ts` files added/updated and passing.
- [ ] **Integration & E2E (Playwright):** End-to-end suites in `tests/` added/updated and passing.
