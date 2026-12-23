import type { Request as ExpressRequest } from 'express';
import { inject, injectable } from 'tsyringe';

import { Body, Get, Path, Post, Put, Request, Route, Tags } from '@tsoa/runtime';

import { MetadataSaveService } from '@api/service/metadata-save.service.ts';
import { MetadataService } from '@api/service/metadata.service.ts';
import { UiViewService } from '@api/service/ui-view.service.ts';
import { ViewController } from './view-controller.ts';

/** The tables that describe the screens. `src/app.ts` lets only administrators reach this path. */
@Route('api/v1/metadata')
@Tags('metadata')
@injectable()
export class MetadataController extends ViewController {
  protected readonly area = 'system';
  private readonly metadataService: MetadataService;
  private readonly saveService: MetadataSaveService;
  private readonly views: UiViewService;

  constructor(
    @inject(MetadataService) metadataService: MetadataService,
    @inject(MetadataSaveService) saveService: MetadataSaveService,
    @inject(UiViewService) views: UiViewService,
  ) {
    super();
    this.metadataService = metadataService;
    this.saveService = saveService;
    this.views = views;
  }

  @Get()
  public async getMetadata(): Promise<object> {
    return this.respond(await this.metadataService.load());
  }

  @Post('{viewId}')
  public createMetadataRow(
    @Request() request: ExpressRequest,
    @Path() viewId: string,
    @Body() entity: unknown,
  ): Promise<object> {
    const status = 201;
    return this.run(
      request,
      viewId,
      this.views,
      (_views, viewRequest) => this.saveService.save(viewRequest, undefined, entity),
      status,
    );
  }

  @Put('{viewId}/{entityId}')
  public saveMetadataRow(
    @Request() request: ExpressRequest,
    @Path() viewId: string,
    @Path() entityId: string,
    @Body() entity: unknown,
  ): Promise<object> {
    return this.run(request, viewId, this.views, (_views, viewRequest) =>
      this.saveService.save(viewRequest, entityId, entity),
    );
  }
}
