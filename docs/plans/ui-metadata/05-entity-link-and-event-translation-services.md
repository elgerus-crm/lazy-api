# Phase 5: Links, rules and events

- **Status:** done. Decisions made while building are in
  `docs/plans/2026-12-23-phase-5-links-rules-and-events.md`

## Goal and prerequisites

Load a business object with its linked items, and run the right business rules when a control changes.
Needs phase 4.

## References

- `BusinessModelObject` and the view tables from phase 3
- `openapi.yaml`: `ValidationEvents`, `UiViewEntityBusinessLogic`

## Learned in phase 2

- The checks "name is not blank" and "email is valid" come from `openapi.yaml` since phase 4. Only rules
  that it cannot express, such as those that compare fields, need a function.
- A control names only an attribute, so a view can edit one entity. `resolveField` must add the entity
  before a view can show several.

## Learned in phase 3

- Links are described and checked, but nothing loads them. The example account has no linked items yet.
- References between tables are not checked: a view that names an unknown business object behaves as if it
  had none. Check this at start-up, together with the rule names.
- Add the event table to `EntityMetadata` in both places: the class and `openapi.yaml`. A test fails if
  they differ.

## Learned in phase 4

- Load linked rows with `GenericDataSourceService.find` and a filter such as `accountId==acc_67890`. It has
  no function that quotes values, so add one before putting an id in a filter.
- `find` stops at the first invalid row in a file and returns `storage_error`.
- `update` receives only the changed fields. A rule that compares fields needs the stored entity merged
  with those changes, and another save can happen between that check and the write.
- A new table is a schema in `openapi.yaml` and a file in `examples/` named after its entity type, so the
  event table's file name follows from the name of its schema.

## Detailed design

**Links.** `EntityLinkService` in `src/services/entity`:

- `load(object, id, itemIds?)` returns the main entity and its linked entities by item id.
- For a many-to-many link it finds the intermediate rows whose `intermediateSourceField` matches, and then
  the target rows named by their `intermediateTargetField`. The link's `filter` limits the targets.
- `resolveField(metadata, address)` returns the entity type and field behind a control.

The brief uses the name `EntityLink` for two things. Here, a link joins two entities, and the
`objectItem` column of a view item connects the screen to the data.

**Rules.** Functions in `src/rules`, registered by entity type and name. They use no server code:

```ts
export interface IRuleResult {
  field?: string;
  message: string;
}

export type BusinessRule<T> = (entity: T) => IRuleResult[];

export interface IEntityBusinessLogicService {
  event(entity: EntityRow, type: EntityEventType, fields?: readonly string[]): IRuleResult[];
}
```

The brief describes two calls, for a field and for an entity. They are one method here, with optional
fields.

**Event table** (`EntityEvent` in `openapi.yaml`, `examples/entity_event.json`)

| Column | Example |
| --- | --- |
| `targetEntity` | `account` |
| `targetField` | `creditLimit`; left out for the whole entity |
| `uiEvents` | `["blur"]`; empty if the rule runs only when saving |
| `event` | `validate` |
| `rule` | `creditNeedsActiveAccount` |
| `order` | `10` |

`UiEventTranslationService` finds the rows for a UI event and runs their rules in order, each rule once.

**Saving.** `update` in the data source accepts a check. It receives the entity with the changes merged,
while no other save can change it. `UiViewService` runs the `validate` and `save` rules there.

**Start-up.** `src/services/metadata-references.ts` lists every reference that leads nowhere, and the server
stops if there are any.

## Files to create or modify

- `src/rules/`, `src/services/entity/`, `src/services/metadata-references.ts`, with specs
- `src/services/data/`, `src/services/ui-view.service.ts`, `src/ioc.ts`, `src/main.ts`
- `openapi.yaml`, `examples/*.json`, and the alias `@api/rules/` in `tsconfig.json` and `jest.config.js`

## Acceptance criteria

- [x] One-to-many and many-to-many links load the expected rows.
- [x] Rules run in the order of the table.
- [x] An unknown rule name stops the server at start-up.
- [x] A save that breaks a rule is rejected, and the response names the field.
