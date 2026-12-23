import type { Request as ExpressRequest } from 'express';
import { inject, injectable } from 'tsyringe';

import {
  Body,
  Delete,
  Get,
  Path,
  Post,
  Put,
  QueryParam,
  Request,
  Route,
  Tags,
} from '@tsoa/runtime';

import { UiViewService } from '@api/service/ui-view.service.ts';
import { ViewController } from './view-controller.ts';

/** Views of business data; they never show a system table. */
@Route('api/v1/view')
@Tags('views')
@injectable()
export class UiViewController extends ViewController {
  protected readonly area = 'business';
  private readonly uiViewService: UiViewService;

  constructor(@inject(UiViewService) uiViewService: UiViewService) {
    super();
    this.uiViewService = uiViewService;
  }

  @Get('{viewId}')
  public getView(@Request() request: ExpressRequest, @Path() viewId: string): Promise<object> {
    return this.read(request, viewId, undefined, this.uiViewService);
  }

  @Post('{viewId}')
  public createViewEntity(
    @Request() request: ExpressRequest,
    @Path() viewId: string,
    @Body() entity: unknown,
  ): Promise<object> {
    return this.create(request, viewId, entity, this.uiViewService);
  }

  // This must stay before `{viewId}/{entityId}`, which would match the same address.
  @Get('{viewId}/records')
  public listViewRecords(
    @Request() request: ExpressRequest,
    @Path() viewId: string,
    @QueryParam() query?: string,
    @QueryParam() sort?: string,
    @QueryParam() offset?: number,
    @QueryParam() limit?: number,
  ): Promise<object> {
    return this.list(request, viewId, { filter: query, sort, offset, limit }, this.uiViewService);
  }

  // This must stay before `{viewId}/{entityId}/neighbours`, for a field with that name.
  @Get('{viewId}/choices/{field}')
  public listViewChoices(
    @Request() request: ExpressRequest,
    @Path() viewId: string,
    @Path() field: string,
    @QueryParam() query?: string,
    @QueryParam() limit?: number,
  ): Promise<object> {
    return this.searchChoices(request, viewId, field, { text: query, limit }, this.uiViewService);
  }

  @Get('{viewId}/{entityId}/neighbours')
  public getViewNeighbours(
    @Request() request: ExpressRequest,
    @Path() viewId: string,
    @Path() entityId: string,
    @QueryParam() query?: string,
    @QueryParam() sort?: string,
  ): Promise<object> {
    return this.findNeighbours(
      request,
      viewId,
      entityId,
      { filter: query, sort },
      this.uiViewService,
    );
  }

  @Get('{viewId}/{entityId}')
  public getViewByEntity(
    @Request() request: ExpressRequest,
    @Path() viewId: string,
    @Path() entityId: string,
  ): Promise<object> {
    return this.read(request, viewId, entityId, this.uiViewService);
  }

  @Put('{viewId}/{entityId}')
  public saveViewEntity(
    @Request() request: ExpressRequest,
    @Path() viewId: string,
    @Path() entityId: string,
    @Body() entity: unknown,
  ): Promise<object> {
    return this.save(request, viewId, entityId, entity, this.uiViewService);
  }

  @Delete('{viewId}/{entityId}')
  public deleteViewEntity(
    @Request() request: ExpressRequest,
    @Path() viewId: string,
    @Path() entityId: string,
  ): Promise<object> {
    return this.delete(request, viewId, entityId, this.uiViewService);
  }

  @Post('{viewId}/{entityId}/events')
  public runViewEvent(
    @Request() request: ExpressRequest,
    @Path() viewId: string,
    @Path() entityId: string,
    @Body() event: unknown,
  ): Promise<object> {
    return this.runEvent(request, viewId, entityId, event, this.uiViewService);
  }
}
