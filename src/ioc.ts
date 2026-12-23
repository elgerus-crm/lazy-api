import path from 'node:path';

import { container } from 'tsyringe';

import { DATA_FOLDERS } from '@api/services/data-folders.ts';
import { DATA_SOURCE_ADAPTER } from '@api/services/data/data-source.adapter.ts';
import { EntitySchemas } from '@api/services/data/entity-schemas.ts';
import { GenericDataSourceService } from '@api/services/data/generic-data-source.service.ts';
import { LocalJsonAdapter } from '@api/services/data/local-json.adapter.ts';
import { EntityLinkService } from '@api/services/entity/entity-link.service.ts';
import { UiEventTranslationService } from '@api/services/entity/ui-event-translation.service.ts';
import { ModelRegistry, MODEL_SOURCES } from '@api/services/model-registry.ts';
import type { IModelSource } from '@api/services/model-registry.ts';
import { MetadataService } from '@api/services/metadata.service.ts';
import { UiViewService } from '@api/services/ui-view.service.ts';
import type { IocContainer, ServiceIdentifier } from '@tsoa/runtime';
import type { InjectionToken } from 'tsyringe';
import type { IDataFolders } from '@api/services/data-folders.ts';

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
// Replace this adapter to keep the entities in a database.
container.registerSingleton(DATA_SOURCE_ADAPTER, LocalJsonAdapter);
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
