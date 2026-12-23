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

import { ModelRegistry } from '@api/service/model-registry.ts';
import type { UiViewService } from '@api/service/ui-view.service.ts';
import { ViewController } from './view-controller.ts';

/** Views of an additional data model, such as Siebel. */
@Route('api/v1/model/{modelId}/view')
@Tags('models')
@injectable()
export class ModelViewController extends ViewController {
  protected readonly area = 'business';
  private readonly models: ModelRegistry;

  constructor(@inject(ModelRegistry) models: ModelRegistry) {
    super();
    this.models = models;
  }

  @Get('{viewId}')
  public getModelView(
    @Request() request: ExpressRequest,
    @Path() modelId: string,
    @Path() viewId: string,
    @QueryParam() parentField?: string,
    @QueryParam() parentId?: string,
  ): Promise<object> {
    return this.readEmpty(
      request,
      viewId,
      { field: parentField, id: parentId },
      this.findViews(modelId),
    );
  }

  @Post('{viewId}')
  public createModelViewEntity(
    @Request() request: ExpressRequest,
    @Path() modelId: string,
    @Path() viewId: string,
    @Body() entity: unknown,
  ): Promise<object> {
    return this.create(request, viewId, entity, this.findViews(modelId));
  }

  // This must stay before `{viewId}/{entityId}`, which would match the same address.
  @Get('{viewId}/records')
  public listModelViewRecords(
    @Request() request: ExpressRequest,
    @Path() modelId: string,
    @Path() viewId: string,
    @QueryParam() query?: string,
    @QueryParam() sort?: string,
    @QueryParam() offset?: number,
    @QueryParam() limit?: number,
  ): Promise<object> {
    return this.list(
      request,
      viewId,
      { filter: query, sort, offset, limit },
      this.findViews(modelId),
    );
  }

  // This must stay before `{viewId}/{entityId}/neighbours`, for a field with that name.
  @Get('{viewId}/choices/{field}')
  public listModelViewChoices(
    @Request() request: ExpressRequest,
    @Path() modelId: string,
    @Path() viewId: string,
    @Path() field: string,
    @QueryParam() query?: string,
    @QueryParam() limit?: number,
  ): Promise<object> {
    return this.searchChoices(
      request,
      viewId,
      field,
      { text: query, limit },
      this.findViews(modelId),
    );
  }

  @Get('{viewId}/{entityId}/neighbours')
  public getModelViewNeighbours(
    @Request() request: ExpressRequest,
    @Path() modelId: string,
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
      this.findViews(modelId),
    );
  }

  @Get('{viewId}/{entityId}')
  public getModelViewByEntity(
    @Request() request: ExpressRequest,
    @Path() modelId: string,
    @Path() viewId: string,
    @Path() entityId: string,
  ): Promise<object> {
    return this.read(request, viewId, entityId, this.findViews(modelId));
  }

  @Put('{viewId}/{entityId}')
  public saveModelViewEntity(
    @Request() request: ExpressRequest,
    @Path() modelId: string,
    @Path() viewId: string,
    @Path() entityId: string,
    @Body() entity: unknown,
  ): Promise<object> {
    return this.save(request, viewId, entityId, entity, this.findViews(modelId));
  }

  @Delete('{viewId}/{entityId}')
  public deleteModelViewEntity(
    @Request() request: ExpressRequest,
    @Path() modelId: string,
    @Path() viewId: string,
    @Path() entityId: string,
  ): Promise<object> {
    return this.delete(request, viewId, entityId, this.findViews(modelId));
  }

  @Get('{viewId}/{entityId}/linked/{viewItemId}')
  public listModelViewLinked(
    @Request() request: ExpressRequest,
    @Path() modelId: string,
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
      this.findViews(modelId),
    );
  }

  @Get('{viewId}/{entityId}/linked/{viewItemId}/candidates')
  public listModelViewLinkCandidates(
    @Request() request: ExpressRequest,
    @Path() modelId: string,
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
      this.findViews(modelId),
    );
  }

  @Post('{viewId}/{entityId}/linked/{viewItemId}')
  public linkModelViewEntity(
    @Request() request: ExpressRequest,
    @Path() modelId: string,
    @Path() viewId: string,
    @Path() entityId: string,
    @Path() viewItemId: string,
    @Body() target: unknown,
  ): Promise<object> {
    return this.link(request, { viewId, entityId, viewItemId }, target, this.findViews(modelId));
  }

  @Delete('{viewId}/{entityId}/linked/{viewItemId}/{linkedId}')
  public unlinkModelViewEntity(
    @Request() request: ExpressRequest,
    @Path() modelId: string,
    @Path() viewId: string,
    @Path() entityId: string,
    @Path() viewItemId: string,
    @Path() linkedId: string,
  ): Promise<object> {
    return this.unlink(
      request,
      { viewId, entityId, viewItemId },
      linkedId,
      this.findViews(modelId),
    );
  }

  @Post('{viewId}/{entityId}/events')
  public runModelViewEvent(
    @Request() request: ExpressRequest,
    @Path() modelId: string,
    @Path() viewId: string,
    @Path() entityId: string,
    @Body() event: unknown,
  ): Promise<object> {
    return this.runEvent(request, viewId, entityId, event, this.findViews(modelId));
  }

  private findViews(modelId: string): UiViewService | undefined {
    return this.models.find(modelId)?.views;
  }
}
