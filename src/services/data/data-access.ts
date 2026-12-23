import type { Filter } from './rsql-filter.ts';

/** Field of every business record with the id of the organization that owns it. */
export const OWNER_FIELD = 'ownerOrganizationId';

/** Owner of records that were stored without one, as the `default` in `openapi.yaml` says. */
export const DEFAULT_ORGANIZATION = 'default-organization';

/** Which business records someone can read and change. */
export interface IOrganizationAccess {
  /** Id of the organization that owns the new records. */
  own: string;
  /** Ids of the organizations whose records are visible. */
  visible: ReadonlySet<string>;
}

/** `all` is for work without a user, such as scripts and tests. */
export type DataAccess = IOrganizationAccess | 'all';

export function getOwner(row: Readonly<Record<string, unknown>>): string {
  const owner = row[OWNER_FIELD];
  return typeof owner === 'string' ? owner : DEFAULT_ORGANIZATION;
}

/** Adds the condition that the records belong to a visible organization. */
export function limitToOwners(visible: ReadonlySet<string>, filter?: Filter): Filter {
  const path = [OWNER_FIELD];
  const owned: Filter = {
    type: 'condition',
    path,
    kind: 'string',
    operator: '=in=',
    values: [...visible],
  };
  const allowed: Filter = visible.has(DEFAULT_ORGANIZATION)
    ? { type: 'or', left: owned, right: { type: 'missing', path } }
    : owned;
  return filter === undefined ? allowed : { type: 'and', left: allowed, right: filter };
}
