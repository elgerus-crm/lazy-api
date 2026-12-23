# Phase 2: Thin end-to-end example

- **Status:** done. What was built is described in `docs/plans/2026-12-23-phase-2-thin-end-to-end-example.md`
- **File names:** phase 4 renamed the files in `examples/` after their entity types

## Goal and prerequisites

Open one view of an account in the browser, change its name or email, save it, and see the change
after reloading. This tests the main ideas before the general solution is built.

Fix first, so that `npm run check` passes and the server answers:

- [x] Make the generator warn about schemas that do not match the base class. See below.
- [x] Rename the local `BusinessModelItem` in `business.model.objet.metadata.ts` to
      `BusinessModelObjectItem`.
- [x] Update the class name expected in `scripts/entity-generator.spec.ts`.
- [x] Make `UiViewController` work with `npm run dev` and `npm start`: import `UiViewService` as a value
      and name it explicitly with `@inject(UiViewService)`, because `tsx` emits no decorator metadata.
- [x] Load `reflect-metadata` in the Jest setup.
- [x] Make `scripts/inject-examples.ts` find the files in `examples`, whose names do not match today.
- [x] Install a Node.js version that Angular supports, and raise `engines.node`.

## References

- `src/controllers/ui-view.controller.ts`, `src/services/ui-view.service.ts`
- `examples/views.json`, `examples/view-item.json`, `examples/view-controls.json`
- `openapi.yaml`: `/api/v1/view/{viewId}/{entityId}`, `UiView`, `UiViewEntity`

## Detailed design

**Generator warnings.** Generated interfaces keep extending the base class, as today. The generator
compares each object schema with the fields inherited from that class: `id`, `name`, `entityType` and
`attributes`. The template leaves these out of the generated interface, so a difference is invisible
now. It warns when an inherited field:

- is missing from the schema, or optional in it although the class requires it;
- has another type in the schema.

There is one line per problem, listing the schemas it affects:

```text
Warning: openapi.yaml does not match BusinessModelItemEntityMetadata
  id is missing in: Address
  entityType is missing in: Account, Address, UiView...
```

A warning does not stop the generation. Schemas in `EXCLUDED_ENTITIES` are skipped. The check is a
function that returns the problems, so it can be tested; `scripts/generate-entities.ts` prints them.

Today it would report `id` and `name` for `Address`, and `entityType` and `attributes` for all ten
object schemas. Correct `openapi.yaml` where the API really returns the field.

**Plain data.** An interface that extends a class also requires its methods, so JSON from the API does
not fit `IUiView`. A helper type removes the methods, also in nested entities:

```ts
export type EntityData<T> = T extends (infer Item)[]
  ? EntityData<Item>[]
  : T extends object
    ? {
        [Key in keyof T as T[Key] extends (...args: never[]) => unknown ? never : Key]: EntityData<
          T[Key]
        >;
      }
    : T;
```

Use `EntityData<IUiView>` for data that was received or stored, and `IUiView` for class instances.

**API.** Keep `GET /api/v1/view/{viewId}/{entityId}` and return `404` for an unknown view or account.
Add:

```yaml
  /api/v1/view/{viewId}/{entityId}:
    put:
      operationId: saveViewEntity
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/UiViewEntity'
      # 200: UiView, 400 and 404: Error
```

Layout is in `UiView.viewItems`; values are in `UiView.entityObject`, in the attributes of each
`UiViewEntityItem`.

**Server.** `UiViewService` reads the example tables and a new `examples/accounts.json`. Saving writes to
a copy in `data/`, which must be ignored by Git, so the examples never change. This code is temporary:
phase 4 replaces it.

```ts
export class UiViewService {
  getView(viewId: string, entityId?: string): Promise<Result<EntityData<IUiView>, ViewError>>;
  save(
    viewId: string,
    entityId: string,
    entity: EntityData<IUiViewEntity>,
  ): Promise<Result<EntityData<IUiView>, ViewError>>;
}
```

`Result<T, E>` is the type required by the code standards; it does not exist yet and is created here.

**Web.** A new Angular application in `src/web` with one page, two `ion-input` controls and a Save
button. No NgRx yet. The development server forwards `/api` to port 3000.

`src/web` is inside the folder that the API tools read, so the two must be kept apart:

- `src/web` has its own TypeScript configuration. `tsconfig.json` and `tsconfig.build.json` exclude it,
  so `npm run build` does not compile Angular code into the server.
- ESLint and Jest treat it separately, because Angular tests need a browser-like environment.
- `npm run check` runs the checks of both parts.
- The web application may import types from `src/generated` and `src/model`, but no server code.

**Found out:**

- The Angular build accepts the `@api/...` aliases with the `.ts` extension.
- tsoa cannot create routes from `EntityData<IUiView>`, because the type is recursive. The controller
  declares `object`; the service keeps the exact type.
- Ionic 9 works without `zone.js`. The package stays installed because Ionic requires it.

## Files to create or modify

- `openapi.yaml`, `examples/accounts.json`, `.gitignore`
- `src/model/metadata/general/result.ts`
- `src/services/ui-view.service.ts` with a spec, `src/controllers/ui-view.controller.ts`
- `src/web/` (new)
- `scripts/entity-generator.ts` with its spec, `scripts/generate-entities.ts`
- `src/model/metadata/general/entity.data.ts`
- `tsconfig.json`, `tsconfig.build.json`, `eslint.config.js`, `jest.config.js`, `package.json`
- `.github/`: replace `apps/web` with `src/web` in the Copilot instructions, code standards and pull
  request template

## Acceptance criteria

- [x] The page shows the name and email of the example account.
- [x] A saved change is still there after reloading the page and restarting the server.
- [x] Unknown ids return `404`, and invalid data returns `400`.
- [x] `npm run generate` warns about every difference from the base class, and still succeeds.
- [x] `dist` contains no Angular code from `npm run build`.
- [x] The web application uses the generated types without copying them.
- [x] `npm run check` passes.
- [x] What was learned is added to phases 3 to 9 before continuing.
