# Architectural Context & Core Principles
Before inspecting or planning, align everything with these foundational principles for this repository (which will also be appended to `README.md`):

1. **"Everything Is a Table" (Table-Driven Metadata):**
   - All metadata, relationships, web template slot layouts, control mappings, RBAC/admin tables, and event bindings across the entire MVC architecture (Models, Views, Controllers) are modeled as structured **tables**—never hardcoded in imperative `if/switch` logic.
   - Specifically, `UiView` references its target `Model` by entity name string, and each `UiViewItem` maps to a `Model` child entity item (`ModelItem`) through the intermediate **`EntityLink`** table.
2. **Entity Inheritance Hierarchy (`BaseEntity` $\rightarrow$ `UiEntity` / `UiEntityItem` $\rightarrow$ `UiView` / `UiViewItem`) & OpenAPI Components Boundary:**
   - **Root `BaseEntity` & Metadata Derivation:** Every entity item is derived from the metadata definitions served by `api/v1/metadata`, **except the root `BaseEntity` class**, which is the single foundational ancestor not derived from metadata.
   - **UI Entity Layer (`UiEntity` & `UiEntityItem`):**
     - New classes **`UiEntity`** and **`UiEntityItem`** are derived from **`BaseEntity`**.
     - Unlike raw data entities, `UiEntity` and `UiEntityItem` embed a **UI Business Logic Service** (`IUiBusinessLogicService`) and define **fine-grained UI control-related events** (e.g., `onMouseOver`, `onKeyChange`, `onFocus`, `onBlur`, `onClick`, etc.) alongside entity-level events.
   - **View Layer (`UiView` & `UiViewItem`):**
     - **`UiView`** and **`UiViewItem`** are derived directly from **`UiEntity`** and **`UiEntityItem`** (rather than deriving directly from raw data entities), inheriting the UI business logic service and UI control events while adding web template layout, numbered slot ordering, and Ionic control metadata.
   - **OpenAPI YAML Generation vs. Manual Boundary:**
     - All standard domain entities and components (including system admin entities such as `User`, `Role`, `Organization`, `Position`, `Responsibility`, `View`) are generated from **`openapi.yaml` components** via the repository's OpenAPI generator command.
     - **`EntityMetadata`** (along with the foundational `BaseEntity` / UI meta-classes excluded from codegen) is the **ONLY API entity NOT defined in `openapi.yaml` and NOT created/overwritten by the OpenAPI generator command**.
3. **Pure Angular Components + Stencil / Ionic Angular UI Rendering + Main `<body>` Web Template Shell (`UiView` Layout):**
   - **Frontend Stack:** Angular paired with **Stencil / Ionic Angular compatible components** (`@ionic/angular` / Stencil web components).
   - **Strict Pure Component Rule:** **ALL Angular components must be 100% pure (presentational) components**:
     - Use `ChangeDetectionStrategy.OnPush` across all components.
     - Receive data strictly via `@Input()` (or Angular signal `input()`) receiving `UiView` / `UiViewItem` state objects, and emit user interactions/control events strictly via `@Output()` (or `output()`).
     - **Zero business logic, zero direct HTTP calls, and zero direct NgRx `Store` injection inside Angular components**—all state selection, action dispatching, and reactive orchestration are handled externally by container/facade services (`UiViewService` / `UiViewItemService`) and NgRx Effects.
   - **Main App `<body>` Web Template Shell (`UiView` Layout):**
     - The web template linked to `UiView` is an HTML/Ionic Angular pure shell component acting as the **main `<body>` container of the entire application** (`ion-app` / root body shell).
     - Its structure always consists of three vertical zones:
       1. **Header element** (`<header>` / `ion-header`)
       2. **Central Flexbox container** (`display: flex`) in between
       3. **Footer element** (`<footer>` / `ion-footer`)
     - **Numbered Web Template Slots & Ordered `UiViewItem` Array Placement:**
       - The web template linked to `UiView` defines a **set of numbered slot items** (`1..N`) that determine the available **rows and columns** (flex basis / row breaks / column spans) inside the central Flexbox container.
       - The Angular template iterates through the ordered `UiViewItem` array sequentially and places each `UiViewItem` in order into its corresponding numbered Flexbox slot (`slotNumber` $\rightarrow$ row & column coordinates/dimensions), rendering each item's mapped **Ionic Angular component** (`ion-input`, `ion-select`, `ion-checkbox`, `ion-toggle`, `ion-datetime`, `ion-button`, `ion-textarea`, etc.) from tabular control metadata.
4. **Development Unified Web Controller (Full-Stack In-Browser Testing):**
   - When running in **development mode** (`NODE_ENV=development` or dev flag), the **same Express web controller/server** serves the compiled/bundled Angular + Ionic/Stencil web application alongside the `/api/v1/*` endpoints (with SPA fallback routing for non-`/api/*` paths and CORS-free same-origin `/api/v1` calls).
   - This allows testing both frontend (`UiView` rendering, NgRx reactive flows, Ionic controls) and backend (`EntityLink`, `GenericDataSourceService`, `LocalJsonAdapter`) seamlessly in a single browser window during development.
5. **NgRx Reactive Store & Reactive `UiView` / `UiViewItem` Services:**
   - **NgRx State Store:** `UiView` and all child entities (`UiViewItem` collections/hierarchies) are stored as normalized/structured state objects in **NgRx** (Store, Actions, Reducers, Selectors, Effects).
   - **Reactive Change Loop:** Pure Angular components emit `@Output()` UI events, which dispatch NgRx actions updating the `UiView` / `UiViewItem` store slice. Reactive streams (NgRx Selectors / Effects / RxJS pipelines) detect any UI change and **automatically trigger the reactive logic implemented inside `UiViewService` and `UiViewItemService`**, pushing updated `UiView` / `UiViewItem` snapshots back down into the pure Angular components via `@Input()`.
   - **Shared Frontend & Backend Logic:** Because both the Angular/NgRx/Ionic client and Express server consume the exact same `EntityMetadata`, `UiView` / `UiViewItem` classes, `EntityLink` tables, and `IEntityBusinessLogicService` contracts, **frontend and backend share identical entity-level logic, validation rules, field definitions, and event triggers**.
6. **Two-Tier Event Architecture (UI Control Events + Entity Business Logic Dispatch):**
   - **UI Control Events (on `UiEntity` / `UiEntityItem` / `UiView`):** Fine-grained interaction triggers (`onMouseOver`, `onKeyChange`, `onFocus`, `onBlur`, `onClick`, etc.) emitted by pure Ionic/Stencil Angular components into NgRx, triggering reactive logic in `UiViewService` / `UiViewItemService` and/or bridging to entity lifecycle events.
   - **Entity Business Logic Events (`IEntityBusinessLogicService<T>`):** Standardized entity-level service using **`EntityEventType = 'validate' | 'change' | 'submit' | 'save'`** with two entry points:
     - **Field-level action:** `event(field, eventTypeField)`
     - **Entity-level action:** `event(eventTypeEntity)`
   - **Event Translation Service (`UiEventTranslationService`):** Receives UI events, resolves target `Model` / `ModelItem` mappings via `EntityLink`, and dispatches the ordered set of field-level and/or entity-level business logic calls.
7. **API Surface Overview (Versioned `v1` Core Endpoint Groups):**
   - All API routes are versioned under **`/api/v1`**:
   - **`api/v1/metadata`:** Retrieves the manually maintained **`EntityMetadata`** payload—combining entity definitions, `UiEntity` / `UiView` web template slot tables & Ionic control mappings, UI control & entity event mapping tables, and `EntityLink` table records.
   - **`api/v1/view`:** Exposes view-driven data operations (querying, single-record lookup, create, update, upsert) and UI event execution operating on `UiView` / `UiViewItem` structures and delegating through `EntityLink` and `UiEventTranslationService` to `GenericDataSourceService`.
   - **`api/v1/system/view` (Protected — System Admin Only):** A protected view endpoint restricted strictly to authenticated users with **system administrator rights** (`SystemAdminGuard` / authorization middleware). Exposes view-driven administration over core system tables—specifically **`users`**, **`roles`**, **`organizations`**, **`positions`**, **`responsibilities`**, and **`views`**—using the exact same `UiView` / `EntityLink` / `GenericDataSourceService` pipeline.
8. **Strict Documentation Standard:**
   - Everything is a table and **all structures must be thoroughly documented** (clear TSDoc/JSDoc on every class, inheritance relationship, pure component `@Input()`/`@Output()` contract, web template numbered slot table schema, NgRx state/action/selector/effect, table column/field, interface, event schema, RBAC guard, API versioning convention, dev web hosting setup, and service method, plus append-only architectural documentation in `README.md`).

---

# Step 1: Codebase Discovery & Reference Mapping (Read-Only on Source Code)
Inspect the repository thoroughly to gather exact file paths, class names, decorators, and symbol references (`#file` / `@file` style references) for:
1. `openapi.yaml` (`components` and `servers` / versioned paths) and the OpenAPI generator script in `package.json`.
2. Existing `BaseEntity`, `UiView`, `UiViewItem`, `Model`, `ModelItem`, `EntityLink`, `EntityMetadata`, web template definitions, UI events, or business logic classes/tables.
3. DI container setup, Express server bootstrap/web controller (`app.ts` / `server.ts` / web controllers), authentication/authorization middleware, Express routes (`api/v1/metadata`, `api/v1/view`, `api/v1/system/view`), repositories, services, and any existing Angular / Ionic / Stencil / NgRx workspace files.

4. example/ (or examples/) JSON files (including any sample admin table data for users, roles, organizations, positions, responsibilities, views), README.md (existing sections—must only be appended to, never deleted or altered), and package.json dependencies/build scripts.

Step 2: Generate Sequential Numbered Phase Plan Files (plans/01-*.md, plans/02-*.md, ...)

Instead of producing a single giant plan or editing application code now, split the entire implementation into sequential, self-contained phases and create a dedicated Markdown plan file for each phase inside a plans/ directory (plus a plans/00-overview-and-audit.md index):
• plans/00-overview-and-audit.md:
	• Full Codebase Audit Summary with exact #file references (#openapi.yaml, #package.json, #README.md, #BaseEntity, DI container, Express server/web controller, auth/middleware, routes, example/ files).
	• Master dependency order across all numbered phase files and how each phase builds on the previous one.
• plans/01-readme-and-architecture-docs.md:
	• Exact append-only markdown addition for #README.md (preserving 100% of existing lines) documenting "Everything Is a Table", openapi.yaml vs. manual EntityMetadata boundary, BaseEntity $\rightarrow$ UiEntity $\rightarrow$ UiView hierarchy, the main <body> Header/Flexbox/Footer web template shell with numbered Flexbox slot rows/columns placing ordered UiViewItem elements sequentially, pure Angular + Ionic/Stencil + NgRx architecture, development-mode single-controller web app serving for in-browser full-stack testing, two-tier event contracts, the v1-versioned API endpoint groups (api/v1/metadata, api/v1/view, and protected system-admin api/v1/system/view for users, roles, organizations, positions, responsibilities, views), and TSDoc rules.
• plans/02-base-entities-and-metadata-models.md:
	• Exact #references and TypeScript contracts for BaseEntity, UiEntity & UiEntityItem, UiView & UiViewItem (including tabular WebTemplate numbered slots), tabular EntityLink, system admin entity definitions, and manual EntityMetadata.
• plans/03-generic-datasource-and-local-json-adapter.md:
	• Exact #references and TypeScript contracts for IDataSourceAdapter<T>, GenericDataSourceService<T>, and LocalJsonAdapter.
• plans/04-entity-link-and-event-translation-services.md:
	• Exact #references and TypeScript contracts for EntityLink translation, IEntityBusinessLogicService<T>, and UiEventTranslationService.
• plans/05-express-api-v1-metadata-and-view-endpoints.md:
	• Exact #references, DI registrations, controllers, middleware, and v1-versioned routes:
		• GET /api/v1/metadata
		• /api/v1/view/*
		• Protected /api/v1/system/view/* (with SystemAdminGuard / middleware for users, roles, organizations, positions, responsibilities, views).
• plans/06-ngrx-store-and-reactive-view-services.md:
	• Exact #references and TypeScript contracts for NgRx state slices, Actions, Reducers, Selectors, Effects (configured to call same-origin /api/v1/...), and reactive UiViewService & UiViewItemService.
• plans/07-pure-angular-ionic-stencil-components.md:
	• Exact #references and TypeScript contracts for 100% pure (ChangeDetectionStrategy.OnPush, @Input()/@Output() only, zero Store/HTTP/business logic) Angular components, UiViewShellComponent main <body> container, and Ionic/Stencil control wrappers.
• plans/08-dev-web-controller-spa-hosting.md:
	• Exact #references to the Express server / web controller and build scripts to serve the Angular + Ionic/Stencil web app from the same Express web controller in development mode (static bundle serving, SPA catch-all fallback for non-/api/* routes, and unified dev npm script for testing frontend + backend together in the browser).

Strict Rules for Generating the .md Plan Files

1. Only create the .md plan files in plans/ right now. Do NOT install npm packages, modify README.md, or create/edit any .ts / .yaml source files yet.
2. Every .md phase file must follow a consistent template so we can iteratively refine each phase before executing it:
	• Goal & Prerequisites
	• Codebase #references
	• Detailed Design & Exact TypeScript Signatures / Schemas
	• Files to Create / Modify
	• Acceptance Criteria & Verification Checklist
3. After generating the numbered .md files in plans/, summarize them in chat and wait for my review/refinement of plans/01-readme-and-architecture-docs.md before executing Phase 1.