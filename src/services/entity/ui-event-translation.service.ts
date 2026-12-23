import { inject, injectable } from 'tsyringe';

import type { UiEventType } from '@api/model/entity/ui-event-type.type.ts';
import type { EntityRow } from '@api/model/metadata/general/entity-row.ts';
import type { Result } from '@api/model/metadata/general/result.ts';
import type { IProblem } from '@api/model/metadata/general/problem.ts';
import { runRules } from '@api/rules/entity-business-logic.service.ts';
import { fail } from '../data/data-source.adapter.ts';
import type { DataSourceError } from '../data/data-source.adapter.ts';
import { MetadataService } from '../metadata.service.ts';
import { EntityLinkService } from './entity-link.service.ts';
import type { IControlAddress } from './entity-link.service.ts';

/** Runs the rules that the event table links to what a user does with a control. */
@injectable()
export class UiEventTranslationService {
  private readonly metadataService: MetadataService;
  private readonly linkService: EntityLinkService;

  constructor(
    @inject(MetadataService) metadataService: MetadataService,
    @inject(EntityLinkService) linkService: EntityLinkService,
  ) {
    this.metadataService = metadataService;
    this.linkService = linkService;
  }

  /** `entity` is the entity as the user currently sees it, including changes that are not saved. */
  async handle(
    address: IControlAddress,
    uiEvent: UiEventType,
    entity: EntityRow,
  ): Promise<Result<IProblem[], DataSourceError>> {
    const metadata = await this.metadataService.load();
    if (!metadata.isOk) return metadata;
    const reference = this.linkService.resolveField(metadata.data, address);
    if (reference === undefined) {
      return fail('not_found', `Control ${address.controlId} not found in view ${address.viewId}`);
    }
    const { entityType, field } = reference;
    if (entity.entityType !== entityType) {
      return fail('invalid_data', `Control ${address.controlId} edits ${entityType}`);
    }
    const rows = metadata.data.events.filter(
      ({ uiEvents, targetField }) =>
        uiEvents.includes(uiEvent) && (targetField === undefined || targetField === field),
    );
    return { isOk: true, data: runRules(rows, entity) };
  }
}
