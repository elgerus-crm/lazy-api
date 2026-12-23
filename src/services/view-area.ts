import type { EntitySchemas } from './data/entity-schemas.ts';
import { getShownItems } from './view-builder.ts';
import type { IViewDefinition } from './view-builder.ts';

/** Which views a request may use: those of business data, or those of system tables. */
export type ViewArea = 'business' | 'system';

/** A business view must not show a system table, also not as a linked item. */
export function isInArea(
  definition: IViewDefinition,
  area: ViewArea,
  schemas: EntitySchemas,
): boolean {
  const { object } = definition;
  const isSystem = object !== undefined && schemas.isSystem(object.main);
  if (area === 'system') return isSystem;
  const shown = getShownItems(definition);
  return (
    !isSystem && !object?.items.some(({ id, item }) => shown.has(id) && schemas.isSystem(item))
  );
}
