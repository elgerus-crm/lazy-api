## Summary

**Description:**
Describe what this PR changes and why.

**Related Issue(s):**
Closes #

---

## Areas Affected

- [ ] `src/` (Express 5 + `tsoa` API, auth, rules, services, metadata)
- [ ] `src/web/` (Angular 22 + Ionic 9 + NgRx 22 frontend)
- [ ] `openapi.yaml` / `models/` / `examples/` (schemas, secondary models, metadata tables)
- [ ] `scripts/` / `templates/` (generators, reports, hooks, utilities)
- [ ] `docs/` (plans, reports, README)

---

## Global Standards

- [ ] **Generated files:** Did not hand-edit `src/generated/`, `docs/entities/`,
  `src/routes/routes.ts`, `example.open.api.yaml`, or `docs/repository/`. Re-ran `npm run generate`
  / `npm run tsoa:routes` if their sources changed.
- [ ] **Secrets & runtime state:** No `.env` or `data/` files committed.
- [ ] **Imports & types:** Zero `any`; explicit return types; `import type`; `.ts` extensions on
  server/script imports and `@api/*` imports; no `@api/*` imports in `scripts/`.
- [ ] **Formatting & linting:** `npm run check` passes (`format:check`, `lint`, `typecheck`,
  `typecheck:web`, `test`, `test:web`).

---

## Area-Specific Guardrails

### Backend & Rules (`src/`)

- [ ] **Layered flow:** Follows `tsoa` controllers -> services -> `GenericDataSourceService` ->
  `IDataSourceAdapter` (`LocalJsonAdapter`).
- [ ] **Error handling:** Expected failures return `Result<T, E>` (no swallowed errors).
- [ ] **Auth & system isolation:** `/api` stays authenticated, `/api/v1/system` stays admin-only,
  and `x-system: true` tables/choices do not leak into normal business views.
- [ ] **Browser-safe rules:** Changes in `src/rules/` do not import server-only code.
- [ ] **Metadata integrity:** Table rows in `examples/` reference valid entities, fields, views,
  and rules (`assertMetadata` passes).

### Frontend (`src/web/`)

- [ ] **Modern Angular & Ionic:** Standalone components, `OnPush`, signal `input()`/`output()`,
  `@if`/`@for` (with `track`)/`@switch`, Ionic 9 components.
- [ ] **NgRx & facades:** Shared state is plain serializable data in the classic NgRx store;
  components use facades (`UiViewFacade`, `SessionFacade`, `MenuFacade`), never the store directly.
- [ ] **Pure UI (`src/web/app/ui/`):** Components only use `input()` and `output()` (no store,
  HTTP, router, `view/`, or `auth/` imports).
- [ ] **Web imports:** Imports from server paths use only `@api/model/metadata/*.ts` and
  `@api/model/entity/*.ts` for types.

---

## Testing Checklist

- [ ] **Server & scripts tests:** Co-located `*.spec.ts` files updated (`npm test`).
- [ ] **Web tests:** Co-located `*.spec.ts` files updated (`npm run test:web`).
