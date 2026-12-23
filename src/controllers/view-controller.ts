import type { Request } from 'express';

import type { User } from '@api/auth/users.ts';
import type { IQuery } from '@api/service/data/generic-data-source.service.ts';
import { fail } from '@api/service/data/data-source.adapter.ts';
import type { DataSourceError } from '@api/service/data/data-source.adapter.ts';
import type { Result } from '@api/model/metadata/general/result.ts';
import type { IPage } from '@api/service/entity/entity-link.service.ts';
import type { IParent, IViewRequest, UiViewService } from '@api/service/ui-view.service.ts';
import type { IUserAccess } from '@api/service/user-access.ts';
import type { ViewArea } from '@api/service/view-area.ts';
import { ApiController } from './api-controller.ts';

const NO_CONTENT = 204;

/** Where a list with linked records is. */
interface ILinkedAddress {
  viewId: string;
  entityId: string;
  viewItemId: string;
}

/**
 * Reads and changes entities through a view. The derived classes declare the same endpoints for their
 * area. WHY not here: tsoa does not find endpoints that a controller inherits.
 *
 * Endpoints return `object` because tsoa cannot resolve the recursive `EntityData<IUiView>`.
 * Each method receives the service of the data model, or undefined if the model does not exist.
 */
export abstract class ViewController extends ApiController {
  protected abstract readonly area: ViewArea;

  protected read(
    request: Request,
    viewId: string,
    entityId: string,
    views: UiViewService | undefined,
  ): Promise<object> {
    return this.run(request, viewId, views, (service, viewRequest) =>
      service.getView(viewRequest, entityId),
    );
  }

  protected readEmpty(
    request: Request,
    viewId: string,
    parent: IParent,
    views: UiViewService | undefined,
  ): Promise<object> {
    return this.run(request, viewId, views, (service, viewRequest) =>
      service.getEmptyView(viewRequest, parent),
    );
  }

  protected listLinked(
    request: Request,
    { viewId, entityId, viewItemId }: ILinkedAddress,
    page: IPage,
    views: UiViewService | undefined,
  ): Promise<object> {
    return this.run(request, viewId, views, (service, viewRequest) =>
      service.listLinked(viewRequest, entityId, viewItemId, page),
    );
  }

  protected searchLinkCandidates(
    request: Request,
    { viewId, entityId, viewItemId }: ILinkedAddress,
    query: { text?: string; limit?: number },
    views: UiViewService | undefined,
  ): Promise<object> {
    return this.run(request, viewId, views, (service, viewRequest) =>
      service.searchLinkCandidates(viewRequest, entityId, viewItemId, query),
    );
  }

  protected link(
    request: Request,
    { viewId, entityId, viewItemId }: ILinkedAddress,
    body: unknown,
    views: UiViewService | undefined,
  ): Promise<object> {
    return this.run(
      request,
      viewId,
      views,
      (service, viewRequest) => service.link(viewRequest, entityId, viewItemId, body),
      NO_CONTENT,
    );
  }

  protected unlink(
    request: Request,
    { viewId, entityId, viewItemId }: ILinkedAddress,
    linkedId: string,
    views: UiViewService | undefined,
  ): Promise<object> {
    return this.run(
      request,
      viewId,
      views,
      (service, viewRequest) => service.unlink(viewRequest, entityId, viewItemId, linkedId),
      NO_CONTENT,
    );
  }

  protected list(
    request: Request,
    viewId: string,
    query: IQuery,
    views: UiViewService | undefined,
  ): Promise<object> {
    return this.run(request, viewId, views, (service, viewRequest) =>
      service.list(viewRequest, query),
    );
  }

  protected findNeighbours(
    request: Request,
    viewId: string,
    entityId: string,
    query: IQuery,
    views: UiViewService | undefined,
  ): Promise<object> {
    return this.run(request, viewId, views, (service, viewRequest) =>
      service.findNeighbours(viewRequest, entityId, query),
    );
  }

  protected searchChoices(
    request: Request,
    viewId: string,
    field: string,
    query: { text?: string; limit?: number },
    views: UiViewService | undefined,
  ): Promise<object> {
    return this.run(request, viewId, views, (service, viewRequest) =>
      service.searchChoices(viewRequest, field, query),
    );
  }

  protected create(
    request: Request,
    viewId: string,
    entity: unknown,
    views: UiViewService | undefined,
  ): Promise<object> {
    const status = 201;
    return this.run(
      request,
      viewId,
      views,
      (service, viewRequest) => service.create(viewRequest, entity),
      status,
    );
  }

  protected save(
    request: Request,
    viewId: string,
    entityId: string,
    entity: unknown,
    views: UiViewService | undefined,
  ): Promise<object> {
    return this.run(request, viewId, views, (service, viewRequest) =>
      service.save(viewRequest, entityId, entity),
    );
  }

  protected delete(
    request: Request,
    viewId: string,
    entityId: string,
    views: UiViewService | undefined,
  ): Promise<object> {
    return this.run(
      request,
      viewId,
      views,
      (service, viewRequest) => service.delete(viewRequest, entityId),
      NO_CONTENT,
    );
  }

  protected runEvent(
    request: Request,
    viewId: string,
    entityId: string,
    event: unknown,
    views: UiViewService | undefined,
  ): Promise<object> {
    return this.run(request, viewId, views, async (service, viewRequest) => {
      const result = await service.runEvent(viewRequest, entityId, event);
      return result.isOk ? { isOk: true, data: { errors: result.data } } : result;
    });
  }

  protected async run(
    request: Request,
    viewId: string,
    views: UiViewService | undefined,
    action: (
      service: UiViewService,
      viewRequest: IViewRequest,
    ) => Promise<Result<object, DataSourceError>>,
    successStatus?: number,
  ): Promise<object> {
    if (views === undefined) return this.respond(fail('not_found', 'Data model not found'));
    // `requireUser` in src/auth puts the user and the access here.
    const locals = request.res?.locals as { user: User; access: IUserAccess };
    const { user, access } = locals;
    const viewRequest = { area: this.area, viewId, userId: user.id, access };
    return this.respond(await action(views, viewRequest), successStatus);
  }
}
