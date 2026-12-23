import { ORGANIZATION } from '@api/model/entity/organization.entity.ts';
import { POSITION } from '@api/model/entity/position.entity.ts';
import { RESPONSIBILITY } from '@api/model/entity/responsibility.entity.ts';
import type { IResponsibility } from '@api/model/entity/responsibility.entity.ts';
import { ROLE } from '@api/model/entity/role.entity.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import { DEFAULT_ORGANIZATION } from './data/data-access.ts';
import type { GenericDataSourceService } from './data/generic-data-source.service.ts';

/** The only role that gives rights. It is an id in the role table. */
export const ADMINISTRATOR_ROLE = 'administrator';

const DEFAULT_RESPONSIBILITY = 'default-responsibility';

/** The ids are the default values of the user's fields in `openapi.yaml`; a test compares them. */
export const DEFAULT_ROWS = [
  [ROLE, { id: 'user', name: 'User', description: 'Uses the application' }],
  [
    ROLE,
    { id: ADMINISTRATOR_ROLE, name: 'Administrator', description: 'Manages the system tables' },
  ],
  [ORGANIZATION, { id: DEFAULT_ORGANIZATION, name: 'Default organization' }],
  [POSITION, { id: 'default-position', name: 'Default position' }],
  [
    RESPONSIBILITY,
    { id: DEFAULT_RESPONSIBILITY, name: 'Default responsibility', hasAllViews: true },
  ],
] as const;

export function isDefaultRow(entityType: string, id: string): boolean {
  return DEFAULT_ROWS.some(([type, row]) => type === entityType && row.id === id);
}

/** Creates the rows that every user needs. Rows that exist stay as they are. */
export async function ensureSystemDefaults(dataSource: GenericDataSourceService): Promise<void> {
  for (const [entityType, row] of DEFAULT_ROWS) {
    const created = await dataSource.create(entityType, row);
    if (!created.isOk && created.error.code !== 'conflict') throw new Error(created.error.message);
  }
  // WHY: the row can be older than this field, and its users must not lose their views.
  const responsibility = await dataSource.get<EntityData<IResponsibility>>(
    RESPONSIBILITY,
    DEFAULT_RESPONSIBILITY,
  );
  if (!responsibility.isOk) throw new Error(responsibility.error.message);
  if (responsibility.data.hasAllViews === undefined) {
    const updated = await dataSource.update(RESPONSIBILITY, DEFAULT_RESPONSIBILITY, {
      hasAllViews: true,
    });
    if (!updated.isOk) throw new Error(updated.error.message);
  }
}
