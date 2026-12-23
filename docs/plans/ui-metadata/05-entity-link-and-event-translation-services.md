# Phase 5: Links, rules and events

- **Status:** draft

## Goal and prerequisites

Load a business object with its linked items, and run the right business rules when a control changes.
Needs phase 4.

## References

- `BusinessModelObject` and the view tables from phase 3
- `openapi.yaml`: `ValidationEvents`, `UiViewEntityBusinessLogic`

## Learned in phase 2

- The rules "name is not empty" and "email is valid" are in the account schema in `UiViewService`.
- A control names only an attribute, so a view can edit one entity. `resolveField` must add the entity
  before a view can show several.

## Learned in phase 3

- Links are described and checked, but nothing loads them. The example account has no linked items yet.
- References between tables are not checked: a view that names an unknown business object behaves as if it
  had none. Check this at start-up, together with the rule names.
- Add the event table to `EntityMetadata` in both places: the class and `openapi.yaml`. A test fails if
  they differ.

## Detailed design

**Links.** `EntityLinkService` reads the main item and follows its links:

```ts
export class EntityLinkService {
  load(object: IBusinessModelObject, id: string): Promise<Result<ILoadedObject, DataSourceError>>;
  resolveField(viewId: string, viewItemId: string, controlId: string): IFieldReference | undefined;
}

export interface ILoadedObject {
  main: BaseEntity;
  items: Record<string, BaseEntity[]>; // by item name
}

export interface IFieldReference {
  entityType: string;
  field: string;
}
```

For a many-to-many link it finds the intermediate rows whose `intermediateSourceField` matches, and
then the target rows named by their `intermediateTargetField`.

The brief uses the name `EntityLink` for two things. Here, a link joins two entities, and the
`objectItem` column of a view item connects the screen to the data.

**Rules.** Rules are functions in the business service layer, registered by name:

```ts
export type EntityEventType = 'validate' | 'change' | 'submit' | 'save';

export interface IRuleResult {
  field?: string;
  message: string;
}

export type BusinessRule<T extends BaseEntity> = (entity: T, field?: string) => IRuleResult[];

export interface IEntityBusinessLogicService<T extends BaseEntity> {
  event(entity: T, type: EntityEventType, field?: string): IRuleResult[];
}
```

The brief describes two calls, for a field and for an entity. They are one method here, with an
optional field.

**Event table**

| Column | Example |
| --- | --- |
| `entityType` | `account` |
| `field` | `creditLimit`; empty for the whole entity |
| `uiEvent` | `blur` |
| `entityEvent` | `validate` |
| `rule` | `creditNeedsActiveAccount` |
| `order` | `10` |

`UiEventTranslationService` finds the rows for a UI event and runs their rules in order. At start-up,
the server stops with a clear message if a row names a rule that does not exist.

Rules use only the data they receive, so the browser and the server can run the same ones. The server
always runs `validate` again before saving.

`ValidationEvents` in `openapi.yaml` has `load`, `change` and `save`. It must be aligned with
`EntityEventType`.

## Files to create or modify

- `src/services/entity/entity-link.service.ts`, `entity-business-logic.service.ts`,
  `ui-event-translation.service.ts`, `rules/account.rules.ts`, with specs
- `openapi.yaml`, `examples/events.json`, `src/ioc.ts`

## Acceptance criteria

- [ ] One-to-many and many-to-many links load the expected rows.
- [ ] Rules run in the order of the table.
- [ ] An unknown rule name stops the server at start-up.
- [ ] A save that breaks a rule is rejected, and the response names the field.
