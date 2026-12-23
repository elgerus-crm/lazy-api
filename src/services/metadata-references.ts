import { BUSINESS_MODEL_OBJECT } from '@api/model/entity/business-model-object.entity.ts';
import { ENTITY_EVENT } from '@api/model/entity/entity-event.entity.ts';
import { VIEW_ITEM_CONTROL } from '@api/model/entity/view-item-control.entity.ts';
import { VIEW_ITEM } from '@api/model/entity/view-item.entity.ts';
import { VIEW_TEMPLATE_SLOT } from '@api/model/entity/view-template-slot.entity.ts';
import { VIEW } from '@api/model/entity/view.entity.ts';
import type { EntityRow } from '@api/model/metadata/general/entity-row.ts';
import { EntityMetadata } from '@api/model/metadata/model/entity.metadata.ts';
import { getRule } from '@api/rules/rules.ts';
import type { EntitySchemas } from './data/entity-schemas.ts';
import type { MetadataService } from './metadata.service.ts';

/** Lists every reference in the metadata tables that leads nowhere. */
export function findWrongReferences(metadata: EntityMetadata, schemas: EntitySchemas): string[] {
  const { objects, views, viewItems, controls, events } = metadata;
  const problems: string[] = [];
  const check = (isValid: boolean, row: string, problem: string): void => {
    if (!isValid) problems.push(`${row}: ${problem}`);
  };
  const checkField = (row: string, entityType: string, field: string): void => {
    if (!schemas.has(entityType)) problems.push(`${row}: unknown entity ${entityType}`);
    else check(schemas.hasField(entityType, field), row, `${entityType} has no field ${field}`);
  };

  for (const object of objects) {
    check(schemas.has(object.main), `object ${object.id}`, `unknown entity ${object.main}`);
    for (const { item, link } of object.items) {
      const row = `link ${link.id}`;
      check(link.source === object.main, row, `source must be ${object.main}`);
      check(link.target === item, row, `target must be ${item}`);
      checkField(row, link.source, link.sourceField);
      checkField(row, link.target, link.targetField);
      if (link.intermediateEntity === undefined) continue;
      for (const field of [link.intermediateSourceField, link.intermediateTargetField]) {
        if (field !== undefined) checkField(row, link.intermediateEntity, field);
      }
    }
  }

  const findObject = (viewId: string): (typeof objects)[number] | undefined => {
    const objectId = views.find((view) => view.id === viewId)?.object?.id;
    return objects.find((object) => object.id === objectId);
  };
  for (const { id, object } of views) {
    const isKnown = object === undefined || objects.some((candidate) => candidate.id === object.id);
    check(isKnown, `view ${id}`, `unknown business object ${object?.id}`);
  }
  for (const { id, view, objectItem, openView, itemType } of viewItems) {
    check(
      views.some((candidate) => candidate.id === view.id),
      `view item ${id}`,
      `unknown view ${view.id}`,
    );
    const isKnown =
      objectItem === undefined || findObject(view.id)?.items.some((item) => item.id === objectItem);
    check(isKnown === true, `view item ${id}`, `unknown linked item ${objectItem}`);
    if (openView === undefined) continue;
    const row = `view item ${id}`;
    const object = findObject(view.id);
    const isList = objectItem !== undefined || itemType === 'list';
    check(isList, row, 'openView needs a list');
    const shown =
      objectItem === undefined
        ? object?.main
        : object?.items.find((item) => item.id === objectItem)?.item;
    if (object === undefined || shown === undefined) continue;
    check(
      findObject(openView.id)?.main === shown,
      row,
      `view ${openView.id} does not show ${shown}`,
    );
    // The page opens the view in its own area.
    const isSameArea = schemas.isSystem(object.main) === schemas.isSystem(shown);
    check(isSameArea, row, `view ${openView.id} is in another area`);
  }
  for (const { id, viewItem, attributeName, controlType } of controls) {
    const parent = viewItems.find((candidate) => candidate.id === viewItem.id);
    check(parent !== undefined, `control ${id}`, `unknown view item ${viewItem.id}`);
    const object = parent && findObject(parent.view.id);
    const entityType =
      parent?.objectItem === undefined
        ? object?.main
        : object?.items.find((item) => item.id === parent.objectItem)?.item;
    // Without an entity, the view shows no data or its own row is already reported.
    if (entityType === undefined) continue;
    checkField(`control ${id}`, entityType, attributeName);
    if (controlType !== 'select' || !schemas.hasField(entityType, attributeName)) continue;
    const hasChoices = schemas.hasChoices(entityType, attributeName);
    check(hasChoices, `control ${id}`, `${attributeName} has no choices for a select field`);
  }
  for (const { id, targetEntity, targetField, rule } of events) {
    const row = `event ${id}`;
    check(schemas.has(targetEntity), row, `unknown entity ${targetEntity}`);
    if (!schemas.has(targetEntity)) continue;
    if (targetField !== undefined) checkField(row, targetEntity, targetField);
    check(getRule(targetEntity, rule) !== undefined, row, `unknown rule ${rule}`);
  }
  return problems;
}

const TABLES = {
  [BUSINESS_MODEL_OBJECT]: 'objects',
  [VIEW]: 'views',
  [VIEW_TEMPLATE_SLOT]: 'templateSlots',
  [VIEW_ITEM]: 'viewItems',
  [VIEW_ITEM_CONTROL]: 'controls',
  [ENTITY_EVENT]: 'events',
} as const;

/** The tables with one row added or replaced, or undefined if the row is not in a metadata table. */
export function replaceRow(metadata: EntityMetadata, row: EntityRow): EntityMetadata | undefined {
  const entityType = String(row.entityType);
  if (!Object.hasOwn(TABLES, entityType)) return undefined;
  const table = TABLES[entityType as keyof typeof TABLES];
  const rows = [...metadata[table].filter(({ id }) => id !== row.id), row];
  return new EntityMetadata({ ...metadata, [table]: rows });
}

/** The tables without one row, or undefined if the row is not in a metadata table. */
export function removeRow(
  metadata: EntityMetadata,
  entityType: string,
  id: string,
): EntityMetadata | undefined {
  if (!Object.hasOwn(TABLES, entityType)) return undefined;
  const table = TABLES[entityType as keyof typeof TABLES];
  const rows = metadata[table].filter((row) => row.id !== id);
  return new EntityMetadata({ ...metadata, [table]: rows });
}

/** Throws if the tables cannot be read or refer to something unknown. Call it before the server starts. */
export async function assertMetadata(
  metadataService: MetadataService,
  schemas: EntitySchemas,
): Promise<void> {
  const metadata = await metadataService.load();
  if (!metadata.isOk) throw new Error(metadata.error.message);
  const problems = findWrongReferences(metadata.data, schemas);
  if (problems.length > 0) {
    throw new Error(`Wrong references in the metadata tables:\n- ${problems.join('\n- ')}`);
  }
}
