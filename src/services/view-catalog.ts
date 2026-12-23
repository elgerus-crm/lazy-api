import { inject, injectable } from 'tsyringe';

import type { EntityMetadata } from '@api/model/metadata/model/entity.metadata.ts';
import type { Result } from '@api/model/metadata/general/result.ts';
import type { DataSourceError } from './data/data-source.adapter.ts';
import { EntitySchemas } from './data/entity-schemas.ts';
import { MetadataService } from './metadata.service.ts';
import { ModelRegistry } from './model-registry.ts';
import { toViewKey } from './user-access.ts';
import { isInArea } from './view-area.ts';
import { findDefinition } from './view-builder.ts';

/** Lists the views of business data in all data models, to choose those of a responsibility. */
@injectable()
export class ViewCatalog {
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

  /** Names by the key of the view. */
  async load(): Promise<Result<ReadonlyMap<string, string>, DataSourceError>> {
    const names = new Map<string, string>();
    const add = (metadata: EntityMetadata, schemas: EntitySchemas, model?: IModelName): void => {
      for (const { id, name } of metadata.views) {
        const definition = findDefinition(metadata, id);
        if (definition?.object === undefined || !isInArea(definition, 'business', schemas))
          continue;
        // Lists and records often have similar names, so the id tells them apart.
        const label = `${name} (${id})`;
        names.set(toViewKey(id, model?.id), model ? `${model.name}: ${label}` : label);
      }
    };
    const metadata = await this.metadataService.load();
    if (!metadata.isOk) return metadata;
    add(metadata.data, this.schemas);
    for (const model of this.models.list()) {
      const loaded = await model.metadata.load();
      if (!loaded.isOk) return loaded;
      add(loaded.data, model.schemas, model);
    }
    return { isOk: true, data: names };
  }
}

interface IModelName {
  id: string;
  name: string;
}
