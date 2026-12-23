import { ORGANIZATION } from '@api/model/entity/organization.entity.ts';
import { RESPONSIBILITY_VIEW } from '@api/model/entity/responsibility-view.entity.ts';
import type { IResponsibilityView } from '@api/model/entity/responsibility-view.entity.ts';
import { RESPONSIBILITY } from '@api/model/entity/responsibility.entity.ts';
import type { IResponsibility } from '@api/model/entity/responsibility.entity.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import type { Result } from '@api/model/metadata/general/result.ts';
import type { DataAccess } from './data/data-access.ts';
import type { DataSourceError } from './data/data-source.adapter.ts';
import type { GenericDataSourceService } from './data/generic-data-source.service.ts';
import { quoteValue } from './data/rsql-filter.ts';
import { getBranch } from './organization-tree.ts';
import type { Organization } from './organization-tree.ts';

/** What a user can reach, apart from the system tables, which depend on the role. */
export interface IUserAccess {
  data: DataAccess;
  /** Keys of the views, as `toViewKey` makes them. */
  views: ReadonlySet<string> | 'all';
}

export const FULL_ACCESS: IUserAccess = { data: 'all', views: 'all' };

/** Views of another data model have its id in front, because ids are only unique in one model. */
export function toViewKey(viewId: string, modelId?: string): string {
  return modelId === undefined ? viewId : `${modelId}/${viewId}`;
}

export function canOpenView({ views }: IUserAccess, viewId: string, modelId?: string): boolean {
  return views === 'all' || views.has(toViewKey(viewId, modelId));
}

function unwrap<T>(result: Result<T, DataSourceError>): T {
  if (!result.isOk) throw new Error(result.error.message);
  return result.data;
}

/**
 * Reads the access from the tables, so a change works with the next request. Records come from the
 * organization of the user and all below it, views from the responsibility.
 */
export async function loadUserAccess(
  dataSource: GenericDataSourceService,
  user: { organizationId: string; responsibilityId: string },
): Promise<IUserAccess> {
  const { organizationId, responsibilityId } = user;
  const [organizations, responsibilities, views] = await Promise.all([
    dataSource.find<Organization>(ORGANIZATION),
    dataSource.find<EntityData<IResponsibility>>(RESPONSIBILITY, {
      filter: `id==${quoteValue(responsibilityId)}`,
    }),
    dataSource.find<EntityData<IResponsibilityView>>(RESPONSIBILITY_VIEW, {
      filter: `responsibilityId==${quoteValue(responsibilityId)}`,
    }),
  ]);
  const [responsibility] = unwrap(responsibilities);
  const viewIds = unwrap(views).map(({ viewId }) => viewId);
  return {
    data: { own: organizationId, visible: getBranch(unwrap(organizations), organizationId) },
    views:
      responsibility?.hasAllViews === true
        ? 'all'
        : new Set(responsibility === undefined ? [] : viewIds),
  };
}
