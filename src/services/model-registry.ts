import { inject, injectable } from 'tsyringe';

import { DATA_FOLDERS } from './data-folders.ts';
import type { IDataFolders } from './data-folders.ts';
import { DATA_STORAGE } from './data/data-storage.ts';
import type { DataStorage } from './data/data-storage.ts';
import type { EntitySchemas } from './data/entity-schemas.ts';
import { GenericDataSourceService } from './data/generic-data-source.service.ts';
import { EntityLinkService } from './entity/entity-link.service.ts';
import { UiEventTranslationService } from './entity/ui-event-translation.service.ts';
import { assertMetadata } from './metadata-references.ts';
import { MetadataService } from './metadata.service.ts';
import { UiViewService } from './ui-view.service.ts';
import { ViewChoicesService } from './view-choices.service.ts';

/** Describes a data model that the application shows next to its own one. */
export interface IModelSource {
  /** Part of the address of its views, and the folder of its saved rows. */
  id: string;
  /** Title in the menu. */
  name: string;
  schemas: EntitySchemas;
  /** Folder with its example rows and views. */
  examples: string;
}

export const MODEL_SOURCES = Symbol('MODEL_SOURCES');

export interface IModel {
  id: string;
  name: string;
  schemas: EntitySchemas;
  dataSource: GenericDataSourceService;
  metadata: MetadataService;
  views: UiViewService;
}

/**
 * The additional data models. Each has services of its own.
 * WHY: they only know their own schemas and folders, so no model can reach the rows of another.
 */
@injectable()
export class ModelRegistry {
  private readonly models: readonly IModel[];

  constructor(
    @inject(MODEL_SOURCES) sources: readonly IModelSource[],
    @inject(DATA_FOLDERS) folders: IDataFolders,
    @inject(DATA_STORAGE) storage: DataStorage,
  ) {
    this.models = sources.map(({ id, name, schemas, examples }) => {
      const adapter = storage.createAdapter({ examples, data: folders.data }, id);
      const dataSource = new GenericDataSourceService(adapter, schemas);
      const metadata = new MetadataService(dataSource);
      const links = new EntityLinkService(dataSource);
      const views = new UiViewService(
        dataSource,
        metadata,
        links,
        new UiEventTranslationService(metadata, links),
        new ViewChoicesService(dataSource, schemas),
        schemas,
        id,
      );
      return { id, name, schemas, dataSource, metadata, views };
    });
  }

  list(): readonly IModel[] {
    return this.models;
  }

  find(id: string): IModel | undefined {
    return this.models.find((model) => model.id === id);
  }

  /** Throws if the tables of a model cannot be read or refer to something unknown. */
  async assertMetadata(): Promise<void> {
    for (const { metadata, schemas } of this.models) await assertMetadata(metadata, schemas);
  }
}
