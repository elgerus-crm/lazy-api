# Phase 3: Base entities and metadata models

- **Status:** done. Decisions made while building are in
  `docs/plans/2026-12-23-phase-3-base-entities-and-metadata-models.md`

## Goal and prerequisites

Establish the class hierarchy and the metadata tables. Needs phase 2.

## References

- `src/model/metadata/model/`: `entity.entity.metadata.ts`, `business.model.item.metadata.ts`,
  `business.model.objet.metadata.ts`
- `src/model/metadata/view/*.ts` (to be removed), `src/model/metadata/constants/entity.names.ts`
- `scripts/entity-generator.ts` (`EXCLUDED_ENTITIES`, `toKebabCase`), `templates/entity.ejs`

## Learned in phase 2

- `openapi.yaml` already has `entityType` and `attributes` in the `UiView...` schemas. The generator still
  warns about `Account` and `Address`; correct them here.
- The view tables got the columns `object`, `label` and `requiredLevel`. `object` holds an entity name
  until `BusinessModelObject` exists.
- `choices` in `UiViewEntityAttributes` is now a list, because a selection has several options. The
  select control in phase 8 uses it.
- `examples/ui-view.json` must equal the real response; a test fails when it does not.

## Detailed design

```text
BaseEntity (interface: id, name)
└─ EntityEntityMetadata
   └─ BusinessModelItemEntityMetadata   entityType
      ├─ Account, Address...            generated
      └─ UiEntity                       by hand: UI events and logic
         └─ UiView, UiViewItem...       generated
```

**`entityType`.** Subclasses set it, so callers no longer pass it:

```ts
export abstract class BusinessModelItemEntityMetadata<ExtraName extends string = never>
  extends EntityEntityMetadata<BusinessModelItemAttributeName | ExtraName> {
  abstract readonly entityType: string;
}
```

**Generated output**, for example from `UiViewItem`:

```ts
export const UI_VIEW_ITEM = 'ui_view_item';

export interface IUiViewItem extends UiEntity<UiViewItemAttributeName> {
  controls: Record<string, IUiViewItemControl>;
  // ...the other properties that the base class does not have
}

export class BusinessModelUiViewItemEntity extends UiEntity<UiViewItemAttributeName> {
  override readonly entityType = UI_VIEW_ITEM;
}
```

- The generator adds `toSnakeCase`, next to `toKebabCase`. A schema extends `UiEntity` when its name
  starts with `Ui`.
- The warnings from phase 2 compare each schema with its own base class, so `Ui...` schemas are compared
  with `UiEntity`.
- Two schemas with the same `entityType` would also have the same file name, which already fails.
- The constants for `Account` and `Address` in `entity.names.ts` are removed; the generated ones
  replace them.

**`UiEntity`.** The service is a private `#` field, so it never appears in the JSON. Because of that
field, only class instances fit `IUiView` and the other `Ui...` interfaces. Plain data uses
`EntityData<IUiView>` from phase 2, which removes the field from the type too:

```ts
export type UiEventType = 'click' | 'focus' | 'blur' | 'mouseOver' | 'keyChange' | 'change';

export interface IUiBusinessLogicService {
  handle(entity: BaseEntity, event: UiEventType, field?: string): Promise<void>;
}

export abstract class UiEntity<Name extends string = never>
  extends BusinessModelItemEntityMetadata<Name> {
  readonly #logic: IUiBusinessLogicService | undefined;

  constructor(data: IEntity<BusinessModelItemAttributeName | Name>, logic?: IUiBusinessLogicService);
  emit(event: UiEventType, field?: string): Promise<void>;
}
```

`UiEntityItem` from the brief is left out until it needs behaviour that `UiEntity` does not have.

**`BusinessModelObject`**, a new component in `openapi.yaml`. It replaces the hand-written interfaces in
`business.model.objet.metadata.ts`:

```yaml
    BusinessModelObjectLink:
      type: object
      description: Joins two entities by field name
      required: [id, name, source, sourceField, target, targetField]
      properties:
        id: { type: string }
        name: { type: string }
        source: { type: string, example: account }
        sourceField: { type: string, example: id }
        target: { type: string, example: address }
        targetField: { type: string, example: id }
        intermediateEntity: { type: string, example: account_address }
        intermediateSourceField: { type: string, example: accountId }
        intermediateTargetField: { type: string, example: addressId }
        filter: { type: string, example: 'country==ES' }
```

`sourceField` and `targetField` rename `sourceId` and `targetId`, because they hold field names. The
three `intermediate...` fields are given together or not at all.

`BusinessModelObject` has `id`, `name`, `main` (an entity type) and `items`; each item has `id`,
`name`, `item` (an entity type) and `link`.

**View tables**

| Table | Columns |
| --- | --- |
| View | `id`, `name`, `description`, `object` (a `BusinessModelObject`), `viewUiTemplate` |
| Template slot | `id`, `name`, `template`, `slotNumber`, `row`, `column`, `columnSpan` |
| View item | `id`, `name`, `view`, `uiElement`, `objectItem`, `slotNumber` |
| Control | `id`, `name`, `viewItem`, `attributeName`, `controlType`, `label`, `requiredLevel` |

**`EntityMetadata`** is written by hand, described in `openapi.yaml`, and added to `EXCLUDED_ENTITIES`.
It contains the tables above and the objects; phase 5 adds the event rows. `MetadataService` builds it.

System entities (`User`, `Role`, `Organization`, `Position`, `Responsibility`) are added to
`openapi.yaml` in phase 6, when they are first used.

## Files to create or modify

- `openapi.yaml`, `templates/entity.ejs`, `scripts/entity-generator.ts` and their specs
- `src/model/metadata/model/ui.entity.ts` and `entity.metadata.ts`, with specs
- `src/services/metadata.service.ts` with a spec, `src/services/ui-view.service.ts`, `examples/`
- Remove `src/model/metadata/view/`, `business.model.objet.metadata.ts` and the other types that the
  generated ones replace

## Acceptance criteria

- [x] `Ui...` classes extend `UiEntity`; `Account` and `Address` do not.
- [x] Every generated class has its own `entityType`.
- [x] `IUiViewEntityItem` has all the properties in the specification.
- [x] JSON output does not contain the UI logic service.
- [x] A test compares `EntityMetadata` with its description in `openapi.yaml`.
