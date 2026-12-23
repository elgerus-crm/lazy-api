import path from 'node:path';

import { container, instanceCachingFactory } from 'tsyringe';

import { DATA_FOLDERS } from '@api/service/data-folders.ts';
import { DATA_SOURCE_ADAPTER } from '@api/service/data/data-source.adapter.ts';
import { DATA_STORAGE, DataStorage, readStorageSettings } from '@api/service/data/data-storage.ts';
import { EntitySchemas } from '@api/service/data/entity-schemas.ts';
import { GenericDataSourceService } from '@api/service/data/generic-data-source.service.ts';
import { EntityLinkService } from '@api/service/entity/entity-link.service.ts';
import { UiEventTranslationService } from '@api/service/entity/ui-event-translation.service.ts';
import { ModelRegistry, MODEL_SOURCES } from '@api/service/model-registry.ts';
import type { IModelSource } from '@api/service/model-registry.ts';
import { MetadataService } from '@api/service/metadata.service.ts';
import { FIND_USE, findUse } from '@api/service/row-usage.ts';
import type { FindUse } from '@api/service/row-usage.ts';
import { UiViewService } from '@api/service/ui-view.service.ts';
import { ViewCatalog } from '@api/service/view-catalog.ts';
import { VIEW_CATALOG } from '@api/service/view-choices.service.ts';
import type { LoadViews } from '@api/service/view-choices.service.ts';
import type { IocContainer, ServiceIdentifier } from '@tsoa/runtime';
import type { InjectionToken } from 'tsyringe';
import type { IDataFolders } from '@api/service/data-folders.ts';

const root = path.resolve(import.meta.dirname, '..');
const entitySchemas = EntitySchemas.fromFile(path.join(root, 'openapi.yaml'));
const modelSources: IModelSource[] = [
  {
    id: 'siebel',
    name: 'Siebel',
    schemas: EntitySchemas.fromFile(
      path.join(root, 'models/siebel/openapi.yaml'),
      path.join(root, 'openapi.yaml'),
    ),
    examples: path.join(root, 'models/siebel/examples'),
  },
];

container.register<IDataFolders>(DATA_FOLDERS, {
  useValue: { examples: path.join(root, 'examples'), data: path.join(root, 'data') },
});
// WHY: factories, because container.clearInstances() in the tests removes registered values.
container.register(EntitySchemas, { useFactory: () => entitySchemas });
container.register<IModelSource[]>(MODEL_SOURCES, { useFactory: () => modelSources });
container.registerSingleton(ModelRegistry);
container.register<LoadViews>(VIEW_CATALOG, {
  useFactory: (services) => () => services.resolve(ViewCatalog).load(),
});
container.register<FindUse>(FIND_USE, {
  useFactory: (services) => (entityType, id) =>
    findUse(
      [
        { dataSource: services.resolve(GenericDataSourceService), schemas: entitySchemas },
        ...services.resolve(ModelRegistry).list(),
      ],
      entityType,
      id,
    ),
});
// WHY not at once: `main.ts` reads `.env` after this file.
container.register<DataStorage>(DATA_STORAGE, {
  useFactory: instanceCachingFactory(() => new DataStorage(readStorageSettings(process.env))),
});
container.register(DATA_SOURCE_ADAPTER, {
  useFactory: (services) =>
    services
      .resolve<DataStorage>(DATA_STORAGE)
      .createAdapter(services.resolve<IDataFolders>(DATA_FOLDERS)),
});
container.registerSingleton(GenericDataSourceService);
container.registerSingleton(MetadataService);
container.registerSingleton(EntityLinkService);
container.registerSingleton(UiEventTranslationService);
container.registerSingleton(UiViewService);

class TsyringeIocContainer implements IocContainer {
  public get<T>(controller: ServiceIdentifier<T>): T;
  public get<T>(controller: ServiceIdentifier<T>): Promise<T>;
  public get<T>(controller: ServiceIdentifier<T>): T | Promise<T> {
    return container.resolve(controller as InjectionToken<T>);
  }
}

export const iocContainer: IocContainer = new TsyringeIocContainer();
