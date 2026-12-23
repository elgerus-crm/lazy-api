import { inject, injectable } from 'tsyringe';

import { UI_MENU_ITEM } from '@api/model/entity/ui-menu-item.entity.ts';
import type { IUiMenuItem } from '@api/model/entity/ui-menu-item.entity.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import type { EntityMetadata } from '@api/model/metadata/model/entity.metadata.ts';
import type { Result } from '@api/model/metadata/general/result.ts';
import { EntitySchemas } from './data/entity-schemas.ts';
import { canOpenView } from './user-access.ts';
import type { IUserAccess } from './user-access.ts';
import { MetadataService } from './metadata.service.ts';
import { ModelRegistry } from './model-registry.ts';
import { isInArea } from './view-area.ts';
import { findDefinition, getRecordView } from './view-builder.ts';
import type { DataSourceError } from './data/data-source.adapter.ts';
import type { ViewArea } from './view-area.ts';

type MenuItem = EntityData<IUiMenuItem>;

/** Lists the views that a user can open. */
@injectable()
export class MenuService {
  private readonly metadataService: MetadataService;
  private readonly schemas: EntitySchemas;
  private readonly models: ModelRegistry;

  constructor(
    @inject(MetadataService) metadataService: MetadataService,
    @inject(EntitySchemas) schemas: EntitySchemas,
    @inject(ModelRegistry) models: ModelRegistry,
  ) {
    this.metadataService = metadataService;
    this.schemas = schemas;
    this.models = models;
  }

  /** Views of the application, then those of the other data models, then those of system tables. */
  public async list(
    access: IUserAccess,
    isAdministrator: boolean,
  ): Promise<Result<MenuItem[], DataSourceError>> {
    const metadata = await this.metadataService.load();
    if (!metadata.isOk) return metadata;
    const items = this.toItems(metadata.data, 'business', this.schemas, (id) =>
      canOpenView(access, id),
    );
    for (const model of this.models.list()) {
      const loaded = await model.metadata.load();
      if (!loaded.isOk) return loaded;
      const { id, name } = model;
      const views = this.toItems(loaded.data, 'business', model.schemas, (viewId) =>
        canOpenView(access, viewId, id),
      );
      items.push(...views.map((item) => ({ ...item, model: { id, name } })));
    }
    if (isAdministrator) items.push(...this.toItems(metadata.data, 'system', this.schemas));
    return { isOk: true, data: items };
  }

  private toItems(
    metadata: EntityMetadata,
    area: ViewArea,
    schemas: EntitySchemas,
    canOpen: (viewId: string) => boolean = () => true,
  ): MenuItem[] {
    return metadata.views
      .filter(({ id, isInMenu }) => isInMenu !== false && canOpen(id))
      .flatMap(({ id, name, menuGroup }) => {
        const definition = findDefinition(metadata, id, canOpen);
        // Without an entity or a part, the page would be empty.
        if (definition?.object === undefined || definition.items.length === 0) return [];
        if (!isInArea(definition, area, schemas)) return [];
        const group = menuGroup === undefined ? {} : { group: menuGroup };
        const recordViewId = getRecordView(definition.items);
        const recordView = recordViewId === undefined ? {} : { recordViewId };
        return [
          { id, name, entityType: UI_MENU_ITEM, attributes: {}, area, ...group, ...recordView },
        ];
      });
  }
}
