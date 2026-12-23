import type { IOrganization } from '@api/model/entity/organization.entity.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';

export type Organization = EntityData<IOrganization>;

/** Ids of an organization and of all below it, or none if it does not exist. */
export function getBranch(
  organizations: readonly Organization[],
  rootId: string,
): ReadonlySet<string> {
  const branch = new Set<string>();
  const open = organizations.filter(({ id }) => id === rootId);
  for (let next = open.pop(); next !== undefined; next = open.pop()) {
    const { id } = next;
    // WHY: a loop in the table must not keep the server busy forever.
    if (branch.has(id)) continue;
    branch.add(id);
    open.push(...organizations.filter(({ parentOrganizationId }) => parentOrganizationId === id));
  }
  return branch;
}
