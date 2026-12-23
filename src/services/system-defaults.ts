import { ORGANIZATION } from '@api/model/entity/organization.entity.ts';
import { POSITION } from '@api/model/entity/position.entity.ts';
import { RESPONSIBILITY } from '@api/model/entity/responsibility.entity.ts';
import { ROLE } from '@api/model/entity/role.entity.ts';
import type { GenericDataSourceService } from './data/generic-data-source.service.ts';

/** The only role that gives rights. It is an id in the role table. */
export const ADMINISTRATOR_ROLE = 'administrator';

/** The ids are the default values of the user's fields in `openapi.yaml`; a test compares them. */
export const DEFAULT_ROWS = [
  [ROLE, { id: 'user', name: 'User', description: 'Uses the application' }],
  [
    ROLE,
    { id: ADMINISTRATOR_ROLE, name: 'Administrator', description: 'Manages the system tables' },
  ],
  [ORGANIZATION, { id: 'default-organization', name: 'Default organization' }],
  [POSITION, { id: 'default-position', name: 'Default position' }],
  [RESPONSIBILITY, { id: 'default-responsibility', name: 'Default responsibility' }],
] as const;

/** Creates the rows that every user needs. Rows that exist stay as they are. */
export async function ensureSystemDefaults(dataSource: GenericDataSourceService): Promise<void> {
  for (const [entityType, row] of DEFAULT_ROWS) {
    const created = await dataSource.create(entityType, row);
    if (!created.isOk && created.error.code !== 'conflict') throw new Error(created.error.message);
  }
}
