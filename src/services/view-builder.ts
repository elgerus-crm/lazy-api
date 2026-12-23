import { UI_VIEW_ENTITY_ATTRIBUTES } from '@api/model/entity/ui-view-entity-attributes.entity.ts';
import { UI_VIEW_ENTITY_ATTRIBUTE_CHOICES } from '@api/model/entity/ui-view-entity-attribute-choices.entity.ts';
import { UI_VIEW_ENTITY_BUSINESS_LOGIC } from '@api/model/entity/ui-view-entity-business-logic.entity.ts';
import { UI_VIEW_ENTITY_ITEM } from '@api/model/entity/ui-view-entity-item.entity.ts';
import { UI_VIEW_ENTITY } from '@api/model/entity/ui-view-entity.entity.ts';
import { UI_VIEW_ITEM_CONTROL } from '@api/model/entity/ui-view-item-control.entity.ts';
import { UI_VIEW_ITEM } from '@api/model/entity/ui-view-item.entity.ts';
import { UI_VIEW_SLOT } from '@api/model/entity/ui-view-slot.entity.ts';
import { UI_VIEW } from '@api/model/entity/ui-view.entity.ts';
import type { IBusinessModelObjectItem } from '@api/model/entity/business-model-object-item.entity.ts';
import type { IBusinessModelObject } from '@api/model/entity/business-model-object.entity.ts';
import type { IEntityEvent } from '@api/model/entity/entity-event.entity.ts';
import type { IUiViewEntityAttributeChoices } from '@api/model/entity/ui-view-entity-attribute-choices.entity.ts';
import type { IUiViewEntityAttributes } from '@api/model/entity/ui-view-entity-attributes.entity.ts';
import type { IUiViewEntityBusinessLogic } from '@api/model/entity/ui-view-entity-business-logic.entity.ts';
import type { IUiViewEntityItem } from '@api/model/entity/ui-view-entity-item.entity.ts';
import type { IUiViewEntity } from '@api/model/entity/ui-view-entity.entity.ts';
import type { IUiViewItemControl } from '@api/model/entity/ui-view-item-control.entity.ts';
import type { IUiViewItem } from '@api/model/entity/ui-view-item.entity.ts';
import type { IUiViewSlot } from '@api/model/entity/ui-view-slot.entity.ts';
import type { IUiView } from '@api/model/entity/ui-view.entity.ts';
import type { IViewItemControl } from '@api/model/entity/view-item-control.entity.ts';
import type { IViewItem } from '@api/model/entity/view-item.entity.ts';
import type { IViewTemplateSlot } from '@api/model/entity/view-template-slot.entity.ts';
import type { IView } from '@api/model/entity/view.entity.ts';
import type { EntityRow } from '@api/model/metadata/general/entity-row.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import type { EntityMetadata } from '@api/model/metadata/model/entity.metadata.ts';
import type { BaseEntity } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { METADATA_TABLES } from './data/entity-schemas.ts';
import type { EntitySchemas } from './data/entity-schemas.ts';
import { toJsonText, toNameText } from './nested-values.ts';
import type { FieldKind } from './data/rsql-filter.ts';

/** The rows of the metadata tables that belong to one view. */
export interface IViewDefinition {
  id: string;
  name: string;
  viewType: NonNullable<IView['viewType']>;
  slots: EntityData<IViewTemplateSlot>[];
  /** Business object that the view shows. */
  object: EntityData<IBusinessModelObject> | undefined;
  items: EntityData<IViewItem>[];
  controls: EntityData<IViewItemControl>[];
  /** Attributes that the user can enter for a new record, here or in the view that opens the rows. */
  formAttributes: ReadonlySet<string>;
  /** What users can do with the linked lists, by the id of the view item. */
  linkOptions?: ReadonlyMap<string, ILinkOptions>;
  /** Rules for the main entity that run on UI events. */
  events: EntityData<IEntityEvent>[];
}

export interface ILinkOptions {
  /** Field of a new linked entity that refers to the main one. */
  parentField?: string;
  /** Whether links to existing entities can be added and removed. */
  canLink?: boolean;
}

export interface IViewData {
  main: EntityRow[];
  /** Linked entities by the id of the item in the business object. */
  items: Record<string, EntityRow[]>;
  /** Number of all matches for each linked item, if `items` may leave some out. */
  itemTotals?: Record<string, number>;
  /** Options by attribute of the main entity, for fields with a fixed set of values. */
  choices?: ViewChoices;
  /** Number of all matches, if `main` is one page of a list. */
  total?: number;
  /** Whether the main entity can be deleted. */
  canDelete?: boolean;
}

export interface IFieldChoices {
  /** Labels by value. */
  labels: ReadonlyMap<string, string>;
  /** Whether some options are left out. */
  hasMore: boolean;
}

/** Options by attribute. */
export type ViewChoices = ReadonlyMap<string, IFieldChoices>;

/** Id of the view that opens the rows of the main list, if the list does not have a form of its own. */
export function getRecordView(items: readonly EntityData<IViewItem>[]): string | undefined {
  return items.find(
    ({ objectItem, openView }) => objectItem === undefined && openView !== undefined,
  )?.openView?.id;
}

function getFormAttributes(
  { viewItems, controls }: EntityMetadata,
  viewId: string,
): ReadonlySet<string> {
  const forms = viewItems.filter(
    ({ view, itemType = 'form', objectItem }) =>
      view.id === viewId && itemType === 'form' && objectItem === undefined,
  );
  const ids = new Set(forms.map(({ id }) => id));
  return new Set(
    controls.filter(({ viewItem }) => ids.has(viewItem.id)).map((control) => control.attributeName),
  );
}

/** Rows of a list do not open a view that `canOpen` refuses. */
export function findDefinition(
  metadata: EntityMetadata,
  viewId: string,
  canOpen: (viewId: string) => boolean = () => true,
): IViewDefinition | undefined {
  const { objects, views, viewItems, controls, events, templateSlots } = metadata;
  const view = views.find((candidate) => candidate.id === viewId);
  if (view === undefined) return undefined;
  const items = viewItems
    .filter((item) => item.view.id === viewId)
    .map(({ openView, ...item }) =>
      openView !== undefined && canOpen(openView.id) ? { ...item, openView } : item,
    );
  const itemIds = new Set(items.map((item) => item.id));
  const object = objects.find((candidate) => candidate.id === view.object?.id);
  return {
    id: view.id,
    name: view.name,
    viewType: view.viewType ?? 'main',
    slots: templateSlots
      .filter(({ template }) => template.id === view.viewUiTemplate.id)
      .toSorted((left, right) => left.row - right.row || left.column - right.column),
    object,
    items,
    controls: controls.filter((control) => itemIds.has(control.viewItem.id)),
    formAttributes: getFormAttributes(metadata, getRecordView(items) ?? viewId),
    events: events.filter(
      ({ targetEntity, uiEvents }) => targetEntity === object?.main && uiEvents.length > 0,
    ),
  };
}

/** Attributes with a control: those of the main entity, or of one linked item. */
export function getAttributeNames(
  { items, controls }: IViewDefinition,
  objectItem?: string,
): ReadonlySet<string> {
  const itemIds = new Set(
    items.filter((item) => item.objectItem === objectItem).map((item) => item.id),
  );
  return new Set(
    controls
      .filter((control) => itemIds.has(control.viewItem.id))
      .map((control) => control.attributeName),
  );
}

/** Attributes of the main entity with a control that matches. */
function findAttributes(
  { items, controls }: IViewDefinition,
  isMatch: (control: EntityData<IViewItemControl>) => boolean,
): ReadonlySet<string> {
  const itemIds = new Set(
    items.filter((item) => item.objectItem === undefined).map((item) => item.id),
  );
  return new Set(
    controls
      .filter((control) => itemIds.has(control.viewItem.id) && isMatch(control))
      .map((control) => control.attributeName),
  );
}

export function getSelectAttributes(definition: IViewDefinition): ReadonlySet<string> {
  return findAttributes(definition, ({ controlType }) => controlType === 'select');
}

export function getRequiredAttributes(definition: IViewDefinition): ReadonlySet<string> {
  return findAttributes(definition, ({ requiredLevel }) => requiredLevel === 'REQUIRED');
}

/** Ids of the linked items that the view shows. */
export function getShownItems({ items }: IViewDefinition): ReadonlySet<string> {
  return new Set(items.flatMap((item) => item.objectItem ?? []));
}

/** The page sends every value as text. Text that does not fit stays as it is, so the check reports it. */
export function fromText(text: string, kind: FieldKind | undefined): unknown {
  if (kind === undefined || kind === 'string') return text;
  // An empty control removes the value.
  if (text.trim() === '') return undefined;
  if (kind === 'number') return Number.isFinite(Number(text)) ? Number(text) : text;
  if (kind === 'boolean' && (text === 'true' || text === 'false')) return text === 'true';
  return text;
}

function toEntity(
  entityType: string,
  { id, name }: BaseEntity,
): BaseEntity & { entityType: string; attributes: object } {
  return { id, name, entityType, attributes: {} };
}

function toViewItems(
  definition: IViewDefinition,
  schemas: EntitySchemas,
): Record<string, EntityData<IUiViewItem>> {
  const { object } = definition;
  return Object.fromEntries(
    definition.items.map((item) => {
      const entityType =
        item.objectItem === undefined
          ? object?.main
          : object?.items.find(({ id }) => id === item.objectItem)?.item;
      const toComparison = (
        field: string,
      ): Pick<IUiViewItemControl, 'valueType' | 'isSortable'> => {
        const path = (entityType && schemas.getNamePath(entityType, field)) || [field];
        const valueType = entityType && schemas.getFieldKind(entityType, path);
        return entityType === undefined || !valueType
          ? {}
          : { valueType, isSortable: schemas.isSortable(entityType, field) };
      };
      const controls = definition.controls
        .filter((control) => control.viewItem.id === item.id)
        .map(({ id, name, attributeName, controlType, label, requiredLevel }) => ({
          ...toEntity(UI_VIEW_ITEM_CONTROL, { id, name }),
          label: label ?? attributeName,
          attributeName,
          controlType,
          ...toComparison(attributeName),
          ...(requiredLevel === undefined ? {} : { requiredLevel }),
        }));
      return [
        item.id,
        {
          ...toEntity(UI_VIEW_ITEM, item),
          controls: Object.fromEntries(controls.map((control) => [control.id, control])),
          viewItemMode: 'ENABLED',
          itemType: item.itemType ?? 'form',
          slotNumber: item.slotNumber,
          ...(item.objectItem === undefined ? {} : { objectItem: item.objectItem }),
          ...(item.openView === undefined ? {} : { openView: item.openView.id }),
          ...definition.linkOptions?.get(item.id),
        },
      ];
    }),
  );
}

function toSlots({ slots }: IViewDefinition): EntityData<IUiViewSlot>[] {
  return slots.map((slot) => ({
    ...toEntity(UI_VIEW_SLOT, slot),
    slotNumber: slot.slotNumber,
    row: slot.row,
    column: slot.column,
    columnSpan: slot.columnSpan,
  }));
}

function toChoices(
  labels: ReadonlyMap<string, string>,
): EntityData<IUiViewEntityAttributeChoices>[] {
  return [...labels].map(([id, label]) => ({
    ...toEntity(UI_VIEW_ENTITY_ATTRIBUTE_CHOICES, { id, name: label }),
    label,
    isInactive: false,
    isVisible: true,
  }));
}

function toBusinessLogic(
  { events }: IViewDefinition,
  attributeName: string,
): EntityData<IUiViewEntityBusinessLogic>[] {
  return events
    .filter(({ targetField }) => targetField === undefined || targetField === attributeName)
    .map((row) => ({
      ...toEntity(UI_VIEW_ENTITY_BUSINESS_LOGIC, row),
      events: [row.event],
      uiEvents: row.uiEvents,
    }));
}

/** Pages receive every value as text. A list or an object has none. */
export function toText(value: unknown): string {
  return typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean'
    ? String(value)
    : '';
}

/** The text that a page shows for a value. A list needs less of a nested value than a form. */
function toValueText(
  name: string,
  row: EntityRow,
  entityType: string,
  schemas: EntitySchemas,
  isList: boolean,
): string {
  if (!schemas.isNested(entityType, name)) return toText(row[name]);
  return isList ? toNameText(row[name]) : toJsonText(row[name]);
}

function toAttribute(
  name: string,
  value: string,
  kind: FieldKind | undefined,
  businessLogic: EntityData<IUiViewEntityBusinessLogic>[],
  choices: IFieldChoices | undefined,
): EntityData<IUiViewEntityAttributes> {
  return {
    ...toEntity(UI_VIEW_ENTITY_ATTRIBUTES, { id: name, name }),
    value,
    type: kind === 'number' || kind === 'boolean' ? kind : 'string',
    businessLogic,
    ...(choices === undefined ? {} : { choices: toChoices(choices.labels) }),
    ...(choices?.hasMore === true ? { hasMoreChoices: true } : {}),
  };
}

/** A list of linked entities. Nobody can edit them here, so they need no rules and no choices. */
export function toLinkedEntity(
  definition: IViewDefinition,
  item: EntityData<IBusinessModelObjectItem>,
  { rows, total }: { rows: readonly EntityRow[]; total: number },
  schemas: EntitySchemas,
): EntityData<IUiViewEntity> {
  const names = [...getAttributeNames(definition, item.id)];
  return {
    ...toEntity(UI_VIEW_ENTITY, item),
    uiEntityItems: rows.map((row) => ({
      ...toEntity(UI_VIEW_ENTITY_ITEM, row),
      uiAttributes: names.map((name) =>
        toAttribute(
          name,
          toValueText(name, row, item.item, schemas, true),
          schemas.getFieldKind(item.item, [name]),
          [],
          undefined,
        ),
      ),
      isEditable: false,
      isInactive: false,
    })),
    total,
  };
}

export function toView(
  definition: IViewDefinition,
  data: IViewData | undefined,
  canCreate: boolean,
  schemas: EntitySchemas,
): EntityData<IUiView> {
  const { object } = definition;
  /** A row of a list only needs the label of its own value. */
  const getChoices = (name: string, row: EntityRow): IFieldChoices | undefined => {
    const choices = data?.choices?.get(name);
    if (choices === undefined || data?.total === undefined) return choices;
    const value = toText(row[name]);
    const label = choices.labels.get(value);
    return { labels: new Map(label === undefined ? [] : [[value, label]]), hasMore: false };
  };
  const toItem = (row: EntityRow, entityType: string): EntityData<IUiViewEntityItem> => ({
    ...toEntity(UI_VIEW_ENTITY_ITEM, row),
    uiAttributes: [...getAttributeNames(definition)].map((name) =>
      toAttribute(
        name,
        toValueText(name, row, entityType, schemas, data?.total !== undefined),
        schemas.isNested(entityType, name) ? undefined : schemas.getFieldKind(entityType, [name]),
        toBusinessLogic(definition, name),
        getChoices(name, row),
      ),
    ),
    isEditable: true,
    isInactive: false,
  });

  const entityObject: Record<string, EntityData<IUiViewEntity>> = {};
  if (data !== undefined && object !== undefined) {
    const [first] = data.main;
    const isList = data.total !== undefined;
    entityObject[object.main] = {
      ...toEntity(UI_VIEW_ENTITY, isList || first === undefined ? object : first),
      uiEntityItems: data.main.map((row) => toItem(row, object.main)),
      ...(isList ? { total: data.total } : {}),
    };
    for (const item of object.items) {
      const rows = data.items[item.id];
      if (rows === undefined) continue;
      const total = data.itemTotals?.[item.id] ?? rows.length;
      entityObject[item.id] = toLinkedEntity(definition, item, { rows, total }, schemas);
    }
  }
  return {
    ...toEntity(UI_VIEW, definition),
    viewType: definition.viewType,
    canCreate,
    canDelete: data?.canDelete === true,
    ...(object !== undefined && METADATA_TABLES.has(object.main) ? { isMetadata: true } : {}),
    slots: toSlots(definition),
    viewItems: toViewItems(definition, schemas),
    entityObject,
    loading: false,
  };
}
