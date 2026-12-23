import type { UiEventType } from '@api/model/entity/ui-event-type.type.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import type { IUiViewEntityAttributes } from '@api/model/entity/ui-view-entity-attributes.entity.ts';
import type { IUiViewItem } from '@api/model/entity/ui-view-item.entity.ts';
import type { IUiViewItemControl } from '@api/model/entity/ui-view-item-control.entity.ts';

import type { View, ViewEntity } from './view-api.service';

export type ViewControl = EntityData<IUiViewItemControl>;
export type ViewItem = EntityData<IUiViewItem>;
export type ViewAttribute = EntityData<IUiViewEntityAttributes>;

/** Values by attribute name. */
export type ViewValues = Readonly<Record<string, string>>;

export function getEntity(view: View): ViewEntity | undefined {
  return Object.values(view.entityObject)[0];
}

export function getVisibleControls(item: ViewItem): ViewControl[] {
  return Object.values(item.controls).filter((control) => control.isVisible !== false);
}

/** Items in which the user edits the main record. */
export function getFormItems(view: View): ViewItem[] {
  return Object.values(view.viewItems).filter(
    ({ itemType, objectItem }) => itemType === 'form' && objectItem === undefined,
  );
}

/** The value of an attribute as the user reads it in a list. */
export function toCellText(attribute: ViewAttribute | undefined): string {
  if (attribute === undefined) return '';
  const { value, type, choices } = attribute;
  if (type === 'boolean') return value === 'true' ? 'Yes' : 'No';
  return choices?.find(({ id }) => id === value)?.label ?? value;
}

/** Whether a rule of this attribute runs on the event. */
export function hasRule(view: View, attributeName: string, event: UiEventType): boolean {
  return (getEntity(view)?.uiEntityItems ?? [])
    .flatMap((item) => item.uiAttributes)
    .filter((attribute) => attribute.id === attributeName)
    .some(({ businessLogic }) => businessLogic.some(({ uiEvents }) => uiEvents.includes(event)));
}

export function getValues(view: View): ViewValues {
  const attributes = getEntity(view)?.uiEntityItems.flatMap((item) => item.uiAttributes) ?? [];
  return Object.fromEntries(attributes.map(({ id, value }) => [id, value]));
}

/**
 * Returns a copy with every value of a new record. WHY not only the changed ones: the record can start
 * with values, such as its parent, which the server does not add when it creates the record.
 */
export function withAllValues(entity: ViewEntity, values: ViewValues): ViewEntity {
  return {
    ...entity,
    uiEntityItems: entity.uiEntityItems.map((item) => ({
      ...item,
      uiAttributes: item.uiAttributes.flatMap((attribute) => {
        const value = values[attribute.id] ?? attribute.value;
        return value === '' && attribute.value === '' ? [] : [{ ...attribute, value }];
      }),
    })),
  };
}

/**
 * Returns a copy with only the attributes that the user changed. Sending the others too would undo
 * changes that someone else made in the meantime.
 */
export function withChanges(entity: ViewEntity, values: ViewValues): ViewEntity {
  return {
    ...entity,
    uiEntityItems: entity.uiEntityItems.map((item) => ({
      ...item,
      uiAttributes: item.uiAttributes.flatMap((attribute) => {
        const value = values[attribute.id] ?? attribute.value;
        return value === attribute.value ? [] : [{ ...attribute, value }];
      }),
    })),
  };
}
