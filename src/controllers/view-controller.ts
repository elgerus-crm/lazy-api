import type { Request } from 'express';

import type { User } from '@api/auth/users.ts';
import type { IViewRequest, UiViewService } from '@api/services/ui-view.service.ts';
import type { ViewArea } from '@api/services/view-area.ts';
import { ApiController } from './api-controller.ts';

/**
 * Reads and changes entities through a view. The derived classes declare the same endpoints for their
 * area. WHY not here: tsoa does not find endpoints that a controller inherits.
 *
 * Endpoints return `object` because tsoa cannot resolve the recursive `EntityData<IUiView>`.
 */
export abstract class ViewController extends ApiController {
  protected abstract readonly area: ViewArea;
  protected abstract readonly uiViewService: UiViewService;

  protected async read(request: Request, viewId: string, entityId?: string): Promise<object> {
    const viewRequest = this.toRequest(request, viewId);
    return this.respond(
      entityId === undefined
        ? await this.uiViewService.getEmptyView(viewRequest)
        : await this.uiViewService.getView(viewRequest, entityId),
    );
  }

  protected async list(
    request: Request,
    viewId: string,
    filter?: string,
    offset?: number,
    limit?: number,
  ): Promise<object> {
    const viewRequest = this.toRequest(request, viewId);
    return this.respond(await this.uiViewService.list(viewRequest, { filter, offset, limit }));
  }

  protected async create(request: Request, viewId: string, entity: unknown): Promise<object> {
    const viewRequest = this.toRequest(request, viewId);
    return this.respond(await this.uiViewService.create(viewRequest, entity), 201);
  }

  protected async save(
    request: Request,
    viewId: string,
    entityId: string,
    entity: unknown,
  ): Promise<object> {
    const viewRequest = this.toRequest(request, viewId);
    return this.respond(await this.uiViewService.save(viewRequest, entityId, entity));
  }

  protected async runEvent(
    request: Request,
    viewId: string,
    entityId: string,
    event: unknown,
  ): Promise<object> {
    const viewRequest = this.toRequest(request, viewId);
    const result = await this.uiViewService.runEvent(viewRequest, entityId, event);
    return this.respond(result.isOk ? { isOk: true, data: { errors: result.data } } : result);
  }

  private toRequest(request: Request, viewId: string): IViewRequest {
    // `requireUser` in src/auth puts the user here.
    const user = request.res?.locals.user as User;
    return { area: this.area, viewId, userId: user.id };
  }
}
