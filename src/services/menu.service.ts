import { inject, injectable } from 'tsyringe';

import { UI_MENU_ITEM } from '@api/model/entity/ui-menu-item.entity.ts';
import type { IUiMenuItem } from '@api/model/entity/ui-menu-item.entity.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import type { Result } from '@api/model/metadata/general/result.ts';
import { EntitySchemas } from './data/entity-schemas.ts';
import { MetadataService } from './metadata.service.ts';
import { isInArea } from './view-area.ts';
import { findDefinition } from './view-builder.ts';
import type { DataSourceError } from './data/data-source.adapter.ts';
import type { ViewArea } from './view-area.ts';

type MenuItem = EntityData<IUiMenuItem>;

/** Lists the views that a user can open. */
@injectable()
export class MenuService {
  private readonly metadataService: MetadataService;
  private readonly schemas: EntitySchemas;

  constructor(
    @inject(MetadataService) metadataService: MetadataService,
    @inject(EntitySchemas) schemas: EntitySchemas,
  ) {
    this.metadataService = metadataService;
    this.schemas = schemas;
  }

  public async list(isAdministrator: boolean): Promise<Result<MenuItem[], DataSourceError>> {
    const metadata = await this.metadataService.load();
    if (!metadata.isOk) return metadata;
    const definitions = metadata.data.views
      .filter(({ isInMenu }) => isInMenu !== false)
      .flatMap(({ id }) => findDefinition(metadata.data, id) ?? [])
      // Without an entity or a part, the page would be empty.
      .filter(({ object, items }) => object !== undefined && items.length > 0);
    const groups = new Map(metadata.data.views.map(({ id, menuGroup }) => [id, menuGroup]));
    const areas: ViewArea[] = isAdministrator ? ['business', 'system'] : ['business'];
    const data = areas.flatMap((area) =>
      definitions
        .filter((definition) => isInArea(definition, area, this.schemas))
        .map(({ id, name }) => {
          const group = groups.get(id);
          return {
            id,
            name,
            entityType: UI_MENU_ITEM,
            attributes: {},
            area,
            ...(group === undefined ? {} : { group }),
          };
        }),
    );
    return { isOk: true, data };
  }
}
