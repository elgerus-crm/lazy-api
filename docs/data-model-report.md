# Data model report

This report is generated from the current TypeScript model and service files. It is refreshed daily
and whenever model-related files change.

## Relationships

```mermaid
classDiagram
    direction LR

    class IUiView {
        <<interface>>
        entityObject: Record<string, IUiViewEntity>
        viewType: 'list' | 'main'
        canCreate: boolean
        canDelete: boolean
        isMetadata?: boolean
        slots: IUiViewSlot[]
        viewItems: Record<string, IUiViewItem>
        loading: boolean
    }

    class IUiViewEntity {
        <<interface>>
        uiEntityItems: IUiViewEntityItem[]
        total?: number
        loading?: boolean
    }

    class IUiViewEntityItem {
        <<interface>>
        uiAttributes: IUiViewEntityAttributes[]
        isEditable: boolean
        isInactive: boolean
    }

    class IUiViewEntityAttributes {
        <<interface>>
        value: string
        type: UiViewEntityAttributesTypes
        choices?: IUiViewEntityAttributeChoices[]
        hasMoreChoices?: boolean
        businessLogic: IUiViewEntityBusinessLogic[]
    }

    class IUiViewItem {
        <<interface>>
        itemType: ViewItemType
        slotNumber: number
        objectItem?: string
        openView?: string
        parentField?: string
        canLink?: boolean
        controls: Record<string, IUiViewItemControl>
        isLoading?: boolean
        isVisible?: boolean
        isValid?: boolean
        viewItemMode: 'ENABLED' | 'DISABLED'
    }

    class IUiViewItemControl {
        <<interface>>
        label: string
        attributeName: string
        controlType: ControlType
        valueType?: 'string' | 'number' | 'boolean' | 'date'
        isSortable?: boolean
        isVisible?: boolean
        isDisabled?: boolean
        isDirty?: boolean
        requiredLevel?: UiViewItemControlRequired
    }

    class EntityData {
        <<type>>
        Converts classes to plain JSON data
    }

    class View {
        <<type>>
        EntityData~IUiView~
    }

    class ViewEntity {
        <<type>>
        EntityData~IUiViewEntity~
    }

    class ViewPage {
        Loads and edits one view
    }

    class ViewApiService {
        HTTP load/save
    }

    class UiViewService {
        Builds views and saves entities
    }

    class GenericDataSourceService {
        Validates and coordinates storage
    }

    class IDataSourceAdapter {
        <<interface>>
        find/get/create/update/upsert
    }

    class LocalJsonAdapter {
        Stores entities in JSON files
    }

    class MongoAdapter {
        Stores entities in MongoDB
    }

    class EntitySchemas {
        Builds validation from OpenAPI
    }

    IUiView "1" *-- "0..*" IUiViewEntity : entityObject
    IUiView "1" *-- "0..*" IUiViewItem : viewItems
    IUiViewEntity "1" *-- "0..*" IUiViewEntityItem : uiEntityItems
    IUiViewEntityItem "1" *-- "0..*" IUiViewEntityAttributes : uiAttributes
    IUiViewItem "1" *-- "0..*" IUiViewItemControl : controls
    IUiViewItemControl --> IUiViewEntityAttributes : attributeName equals id

    EntityData ..> IUiView
    EntityData ..> IUiViewEntity
    View ..> EntityData
    ViewEntity ..> EntityData
    ViewPage --> View
    ViewPage --> ViewEntity
    ViewPage --> ViewApiService
    ViewApiService --> View
    ViewApiService --> ViewEntity

    UiViewService --> IUiView
    UiViewService --> GenericDataSourceService
    GenericDataSourceService --> EntitySchemas
    GenericDataSourceService --> IDataSourceAdapter
    LocalJsonAdapter ..|> IDataSourceAdapter
    MongoAdapter ..|> IDataSourceAdapter
```

## Resume

The model separates **what is displayed** from **what is stored**.

- `IUiView` is the root display model. Its `entityObject` holds the entity being edited, while
  `viewItems` holds the layout and controls.
- `IUiViewEntity` contains editable entity items. Each item contains attributes identified by
  `id`; the attribute `value` is the current field value.
- `IUiViewItem` contains controls. An `IUiViewItemControl` points to an entity attribute through
  `attributeName`, linking UI metadata to editable data.
- `EntityData<T>` recursively converts generated classes into plain JSON-compatible objects.
  `View` and `ViewEntity` are the plain-data types used by Angular.
- `ViewPage` loads a view and sends only changed attributes, avoiding unrelated simultaneous edits.
- `UiViewService` builds views from metadata and entity rows, validates saves, and delegates
  persistence to `GenericDataSourceService`.
- `GenericDataSourceService` validates entity types and fields through `EntitySchemas`, then
  delegates storage to `IDataSourceAdapter`. `LocalJsonAdapter` and
  `MongoAdapter` implement it.

The adapter boundary keeps storage replaceable: MongoDB was added without
changing the UI model, `ViewPage`, `UiViewService`, or validation rules.

## Sources

- [Generated UI entities](../src/generated/)
- [Entity data type](../src/model/metadata/general/entity.data.ts)
- [View API service](../src/web/app/view/view-api.service.ts)
- [View page](../src/web/app/view/view.page.ts)
- [View service](../src/services/ui-view.service.ts)
- [Generic data source](../src/services/data/generic-data-source.service.ts)
- [Data source adapter](../src/services/data/data-source.adapter.ts)
- [Local JSON adapter](../src/services/data/local-json.adapter.ts)
