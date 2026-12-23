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

/** Views of system tables. `src/app.ts` lets only administrators reach this path. */
@Route('api/v1/system/view')
@Tags('system views')
@injectable()
export class SystemViewController extends ViewController {
  protected readonly area = 'system';
  private readonly uiViewService: UiViewService;

  constructor(@inject(UiViewService) uiViewService: UiViewService) {
    super();
    this.uiViewService = uiViewService;
  }

  @Get('{viewId}')
  public getSystemView(
    @Request() request: ExpressRequest,
    @Path() viewId: string,
    @QueryParam() parentField?: string,
    @QueryParam() parentId?: string,
  ): Promise<object> {
    return this.readEmpty(
      request,
      viewId,
      { field: parentField, id: parentId },
      this.uiViewService,
    );
  }

  @Post('{viewId}')
  public createSystemViewEntity(
    @Request() request: ExpressRequest,
    @Path() viewId: string,
    @Body() entity: unknown,
  ): Promise<object> {
    return this.create(request, viewId, entity, this.uiViewService);
  }

  // This must stay before `{viewId}/{entityId}`, which would match the same address.
  @Get('{viewId}/records')
  public listSystemViewRecords(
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
  public listSystemViewChoices(
    @Request() request: ExpressRequest,
    @Path() viewId: string,
    @Path() field: string,
    @QueryParam() query?: string,
    @QueryParam() limit?: number,
  ): Promise<object> {
    return this.searchChoices(request, viewId, field, { text: query, limit }, this.uiViewService);
  }

  @Get('{viewId}/{entityId}/neighbours')
  public getSystemViewNeighbours(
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
  public getSystemViewByEntity(
    @Request() request: ExpressRequest,
    @Path() viewId: string,
    @Path() entityId: string,
  ): Promise<object> {
    return this.read(request, viewId, entityId, this.uiViewService);
  }

  @Put('{viewId}/{entityId}')
  public saveSystemViewEntity(
    @Request() request: ExpressRequest,
    @Path() viewId: string,
    @Path() entityId: string,
    @Body() entity: unknown,
  ): Promise<object> {
    return this.save(request, viewId, entityId, entity, this.uiViewService);
  }

  @Delete('{viewId}/{entityId}')
  public deleteSystemViewEntity(
    @Request() request: ExpressRequest,
    @Path() viewId: string,
    @Path() entityId: string,
  ): Promise<object> {
    return this.delete(request, viewId, entityId, this.uiViewService);
  }

  @Get('{viewId}/{entityId}/linked/{viewItemId}')
  public listSystemViewLinked(
    @Request() request: ExpressRequest,
    @Path() viewId: string,
    @Path() entityId: string,
    @Path() viewItemId: string,
    @QueryParam() offset?: number,
    @QueryParam() limit?: number,
  ): Promise<object> {
    return this.listLinked(
      request,
      { viewId, entityId, viewItemId },
      { offset, limit },
      this.uiViewService,
    );
  }

  @Get('{viewId}/{entityId}/linked/{viewItemId}/candidates')
  public listSystemViewLinkCandidates(
    @Request() request: ExpressRequest,
    @Path() viewId: string,
    @Path() entityId: string,
    @Path() viewItemId: string,
    @QueryParam() query?: string,
    @QueryParam() limit?: number,
  ): Promise<object> {
    return this.searchLinkCandidates(
      request,
      { viewId, entityId, viewItemId },
      { text: query, limit },
      this.uiViewService,
    );
  }

  @Post('{viewId}/{entityId}/linked/{viewItemId}')
  public linkSystemViewEntity(
    @Request() request: ExpressRequest,
    @Path() viewId: string,
    @Path() entityId: string,
    @Path() viewItemId: string,
    @Body() target: unknown,
  ): Promise<object> {
    return this.link(request, { viewId, entityId, viewItemId }, target, this.uiViewService);
  }

  @Delete('{viewId}/{entityId}/linked/{viewItemId}/{linkedId}')
  public unlinkSystemViewEntity(
    @Request() request: ExpressRequest,
    @Path() viewId: string,
    @Path() entityId: string,
    @Path() viewItemId: string,
    @Path() linkedId: string,
  ): Promise<object> {
    return this.unlink(request, { viewId, entityId, viewItemId }, linkedId, this.uiViewService);
  }

  @Post('{viewId}/{entityId}/events')
  public runSystemViewEvent(
    @Request() request: ExpressRequest,
    @Path() viewId: string,
    @Path() entityId: string,
    @Body() event: unknown,
  ): Promise<object> {
    return this.runEvent(request, viewId, entityId, event, this.uiViewService);
  }
}
