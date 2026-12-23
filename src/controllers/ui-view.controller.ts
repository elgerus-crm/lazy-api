import { inject, injectable } from 'tsyringe';

import { Body, Controller, Get, Path, Put, Route, Tags } from '@tsoa/runtime';

import { UiViewService } from '@api/services/ui-view.service.ts';
import type { IUiView } from '@api/model/entity/ui-view.entity.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import type { Result } from '@api/model/metadata/general/result.ts';
import type { ViewError } from '@api/services/ui-view.service.ts';

/** Error response, as described by the `Error` schema in `openapi.yaml`. */
export interface IErrorResponse {
  code: number;
  message: string;
}

const HTTP_STATUS: Record<ViewError['code'], number> = {
  not_found: 404,
  invalid_data: 400,
  storage_error: 500,
};

/**
 * Reads and saves entities through a view.
 * WHY: methods return `object` because tsoa cannot resolve the recursive `EntityData<IUiView>`.
 */
@Route('api/v1/view')
@Tags('views')
@injectable()
export class UiViewController extends Controller {
  private readonly uiViewService: UiViewService;

  constructor(@inject(UiViewService) uiViewService: UiViewService) {
    super();
    this.uiViewService = uiViewService;
  }

  @Get('{viewId}')
  public async getView(@Path() viewId: string): Promise<object> {
    return this.respond(await this.uiViewService.getView(viewId));
  }

  @Get('{viewId}/{entityId}')
  public async getViewByEntity(@Path() viewId: string, @Path() entityId: string): Promise<object> {
    return this.respond(await this.uiViewService.getView(viewId, entityId));
  }

  @Put('{viewId}/{entityId}')
  public async saveViewEntity(
    @Path() viewId: string,
    @Path() entityId: string,
    @Body() entity: unknown,
  ): Promise<object> {
    return this.respond(await this.uiViewService.save(viewId, entityId, entity));
  }

  private respond(
    result: Result<EntityData<IUiView>, ViewError>,
  ): EntityData<IUiView> | IErrorResponse {
    if (result.isOk) return result.data;

    const code = HTTP_STATUS[result.error.code];
    this.setStatus(code);
    if (code < 500) return { code, message: result.error.message };
    // WHY: storage messages contain file paths, which clients must not see.
    console.error(result.error.message);
    return { code, message: 'Internal server error' };
  }
}
