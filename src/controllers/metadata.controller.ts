import { inject, injectable } from 'tsyringe';

import { Get, Route, Tags } from '@tsoa/runtime';

import { MetadataService } from '@api/services/metadata.service.ts';
import { ApiController } from './api-controller.ts';

/** All metadata tables. They describe the screens and contain no business data. */
@Route('api/v1/metadata')
@Tags('metadata')
@injectable()
export class MetadataController extends ApiController {
  private readonly metadataService: MetadataService;

  constructor(@inject(MetadataService) metadataService: MetadataService) {
    super();
    this.metadataService = metadataService;
  }

  @Get()
  public async getMetadata(): Promise<object> {
    return this.respond(await this.metadataService.load());
  }
}
