import type { UiEventType } from '@api/model/entity/ui-event-type.type.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import type { IUiViewItemControl } from '@api/model/entity/ui-view-item-control.entity.ts';

import type { View, ViewEntity } from './view-api.service';

export type ViewControl = EntityData<IUiViewItemControl>;

/** Values by attribute name. */
export type ViewValues = Readonly<Record<string, string>>;

export function getEntity(view: View): ViewEntity | undefined {
  return Object.values(view.entityObject)[0];
}

/** The visible controls with the id of their view item. */
export function getVisibleControls(view: View): { viewItemId: string; control: ViewControl }[] {
  return Object.values(view.viewItems).flatMap(({ id, controls }) =>
    Object.values(controls)
      .filter((control) => control.isVisible !== false)
      .map((control) => ({ viewItemId: id, control })),
  );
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
