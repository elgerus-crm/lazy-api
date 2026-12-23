import { inject, injectable } from 'tsyringe';

import type { IUiView } from '@api/model/entity/ui-view.entity.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import type { IProblem } from '@api/model/metadata/general/problem.ts';
import type { Result } from '@api/model/metadata/general/result.ts';
import { failWithProblems } from './data/data-source.adapter.ts';
import type { DataSourceError } from './data/data-source.adapter.ts';
import { UiViewService } from './ui-view.service.ts';
import type { IViewRequest } from './ui-view.service.ts';

/** Moves the place inside a nested value from the field to the message, so that the page finds the field. */
function toFieldProblem({ field, message }: IProblem): IProblem {
  const [name, ...path] = field?.split('.') ?? [];
  return name === undefined || path.length === 0
    ? { ...(field === undefined ? {} : { field }), message }
    : { field: name, message: `${path.join('.')} ${message}` };
}

/**
 * What the button "Save metadata" does. It checks that the changed tables refer only to things that exist, and
 * saves the row.
 * WHY a service of its own: a later plan adds a full validation and the generation of the code here.
 */
@injectable()
export class MetadataSaveService {
  private readonly views: UiViewService;

  constructor(@inject(UiViewService) views: UiViewService) {
    this.views = views;
  }

  /** Without an id, it creates a row. */
  async save(
    request: IViewRequest,
    entityId: string | undefined,
    body: unknown,
  ): Promise<Result<EntityData<IUiView>, DataSourceError>> {
    const metadataRequest = { ...request, savesMetadata: true } as const;
    const saved = await (entityId === undefined
      ? this.views.create(metadataRequest, body)
      : this.views.save(metadataRequest, entityId, body));
    return saved.isOk || saved.error.problems === undefined
      ? saved
      : failWithProblems(saved.error.problems.map(toFieldProblem));
  }
}
