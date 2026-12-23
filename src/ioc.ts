import path from 'node:path';

import { container } from 'tsyringe';

import { DATA_FOLDERS } from '@api/services/data-folders.ts';
import { MetadataService } from '@api/services/metadata.service.ts';
import { UiViewService } from '@api/services/ui-view.service.ts';
import type { IocContainer, ServiceIdentifier } from '@tsoa/runtime';
import type { InjectionToken } from 'tsyringe';
import type { IDataFolders } from '@api/services/data-folders.ts';

const root = path.resolve(import.meta.dirname, '..');

container.register<IDataFolders>(DATA_FOLDERS, {
  useValue: { examples: path.join(root, 'examples'), data: path.join(root, 'data') },
});
container.registerSingleton(MetadataService);
container.registerSingleton(UiViewService);

class TsyringeIocContainer implements IocContainer {
  public get<T>(controller: ServiceIdentifier<T>): T;
  public get<T>(controller: ServiceIdentifier<T>): Promise<T>;
  public get<T>(controller: ServiceIdentifier<T>): T | Promise<T> {
    return container.resolve(controller as InjectionToken<T>);
  }
}

export const iocContainer: IocContainer = new TsyringeIocContainer();
