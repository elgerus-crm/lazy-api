import { UI_VIEW_ENTITY_ATTRIBUTES } from '@api/model/entity/ui-view-entity-attributes.entity.ts';
import { UI_VIEW_ENTITY_BUSINESS_LOGIC } from '@api/model/entity/ui-view-entity-business-logic.entity.ts';
import { UI_VIEW_ENTITY_ITEM } from '@api/model/entity/ui-view-entity-item.entity.ts';
import { UI_VIEW_ENTITY } from '@api/model/entity/ui-view-entity.entity.ts';
import { UI_VIEW_ITEM_CONTROL } from '@api/model/entity/ui-view-item-control.entity.ts';
import { UI_VIEW_ITEM } from '@api/model/entity/ui-view-item.entity.ts';
import { UI_VIEW } from '@api/model/entity/ui-view.entity.ts';
import type { IBusinessModelObject } from '@api/model/entity/business-model-object.entity.ts';
import type { IEntityEvent } from '@api/model/entity/entity-event.entity.ts';
import type { IUiViewEntityAttributes } from '@api/model/entity/ui-view-entity-attributes.entity.ts';
import type { IUiViewEntityBusinessLogic } from '@api/model/entity/ui-view-entity-business-logic.entity.ts';
import type { IUiViewEntityItem } from '@api/model/entity/ui-view-entity-item.entity.ts';
import type { IUiViewEntity } from '@api/model/entity/ui-view-entity.entity.ts';
import type { IUiViewItem } from '@api/model/entity/ui-view-item.entity.ts';
import type { IUiView } from '@api/model/entity/ui-view.entity.ts';
import type { IViewItemControl } from '@api/model/entity/view-item-control.entity.ts';
import type { IViewItem } from '@api/model/entity/view-item.entity.ts';
import type { EntityRow } from '@api/model/metadata/general/entity-row.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import type { EntityMetadata } from '@api/model/metadata/model/entity.metadata.ts';
import type { BaseEntity } from '@api/model/metadata/model/entity.entity.metadata.ts';
import type { FieldKind } from './data/rsql-filter.ts';

/** The rows of the metadata tables that belong to one view. */
export interface IViewDefinition {
  id: string;
  name: string;
  /** Business object that the view shows. */
  object: EntityData<IBusinessModelObject> | undefined;
  items: EntityData<IViewItem>[];
  controls: EntityData<IViewItemControl>[];
  /** Rules for the main entity that run on UI events. */
  events: EntityData<IEntityEvent>[];
}

export interface IViewData {
  main: EntityRow[];
  /** Linked entities by the id of the item in the business object. */
  items: Record<string, EntityRow[]>;
  /** Number of all matches, if `main` is one page of a list. */
  total?: number;
}

export type GetFieldKind = (entityType: string, path: readonly string[]) => FieldKind | undefined;

export function findDefinition(
  metadata: EntityMetadata,
  viewId: string,
): IViewDefinition | undefined {
  const { objects, views, viewItems, controls, events } = metadata;
  const view = views.find((candidate) => candidate.id === viewId);
  if (view === undefined) return undefined;
  const items = viewItems.filter((item) => item.view.id === viewId);
  const itemIds = new Set(items.map((item) => item.id));
  const object = objects.find((candidate) => candidate.id === view.object?.id);
  return {
    id: view.id,
    name: view.name,
    object,
    items,
    controls: controls.filter((control) => itemIds.has(control.viewItem.id)),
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

function toViewItems(definition: IViewDefinition): Record<string, EntityData<IUiViewItem>> {
  return Object.fromEntries(
    definition.items.map((item) => {
      const controls = definition.controls
        .filter((control) => control.viewItem.id === item.id)
        .map(({ id, name, attributeName, controlType, label, requiredLevel }) => ({
          ...toEntity(UI_VIEW_ITEM_CONTROL, { id, name }),
          label: label ?? attributeName,
          attributeName,
          controlType,
          ...(requiredLevel === undefined ? {} : { requiredLevel }),
        }));
      return [
        item.id,
        {
          ...toEntity(UI_VIEW_ITEM, item),
          controls: Object.fromEntries(controls.map((control) => [control.id, control])),
          viewItemMode: 'ENABLED',
        },
      ];
    }),
  );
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

function toAttribute(
  name: string,
  row: EntityRow,
  kind: FieldKind | undefined,
  businessLogic: EntityData<IUiViewEntityBusinessLogic>[],
): EntityData<IUiViewEntityAttributes> {
  const value = row[name];
  const hasText = ['string', 'number', 'boolean'].includes(typeof value);
  return {
    ...toEntity(UI_VIEW_ENTITY_ATTRIBUTES, { id: name, name }),
    value: hasText ? String(value) : '',
    type: kind === 'number' || kind === 'boolean' ? kind : 'string',
    businessLogic,
  };
}

export function toView(
  definition: IViewDefinition,
  data: IViewData | undefined,
  getFieldKind: GetFieldKind,
): EntityData<IUiView> {
  const { object } = definition;
  const toItem = (
    row: EntityRow,
    entityType: string,
    objectItem?: string,
  ): EntityData<IUiViewEntityItem> => ({
    ...toEntity(UI_VIEW_ENTITY_ITEM, row),
    uiAttributes: [...getAttributeNames(definition, objectItem)].map((name) =>
      toAttribute(
        name,
        row,
        getFieldKind(entityType, [name]),
        // Linked entities cannot be edited, so they need no rules.
        objectItem === undefined ? toBusinessLogic(definition, name) : [],
      ),
    ),
    // Only the main entity can be saved.
    isEditable: objectItem === undefined,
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
      entityObject[item.id] = {
        ...toEntity(UI_VIEW_ENTITY, item),
        uiEntityItems: rows.map((row) => toItem(row, item.item, item.id)),
      };
    }
  }
  return {
    ...toEntity(UI_VIEW, definition),
    viewItems: toViewItems(definition),
    entityObject,
    loading: false,
  };
}
