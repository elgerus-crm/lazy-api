import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import type { IUiViewItemControl } from '@api/model/entity/ui-view-item-control.entity.ts';

import type { View, ViewEntity } from './view-api.service';

export type ViewControl = EntityData<IUiViewItemControl>;

/** Values by attribute name. */
export type ViewValues = Readonly<Record<string, string>>;

export function getEntity(view: View): ViewEntity | undefined {
  return Object.values(view.entityObject)[0];
}

export function getVisibleControls(view: View): ViewControl[] {
  return Object.values(view.viewItems)
    .flatMap((item) => Object.values(item.controls))
    .filter((control) => control.isVisible !== false);
}

export function getValues(view: View): ViewValues {
  const attributes = getEntity(view)?.uiEntityItems.flatMap((item) => item.uiAttributes) ?? [];
  return Object.fromEntries(attributes.map(({ id, value }) => [id, value]));
}

/** Returns a copy, so the loaded entity stays unchanged if saving fails. */
export function withValues(entity: ViewEntity, values: ViewValues): ViewEntity {
  return {
    ...entity,
    uiEntityItems: entity.uiEntityItems.map((item) => ({
      ...item,
      uiAttributes: item.uiAttributes.map((attribute) => ({
        ...attribute,
        value: values[attribute.id] ?? attribute.value,
      })),
    })),
  };
}
