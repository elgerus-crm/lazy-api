import { inject, injectable } from 'tsyringe';

import type { EntityRow } from '@api/model/metadata/general/entity-row.ts';
import type { Result } from '@api/model/metadata/general/result.ts';
import type { DataSourceError } from './data/data-source.adapter.ts';
import { EntitySchemas } from './data/entity-schemas.ts';
import { GenericDataSourceService } from './data/generic-data-source.service.ts';
import { quoteValue } from './data/rsql-filter.ts';
import { getSelectAttributes } from './view-builder.ts';
import type { IViewDefinition, ViewChoices } from './view-builder.ts';

const MAXIMUM_CHOICES = 200;

/** Finds the options of the select fields in a view. */
@injectable()
export class ViewChoicesService {
  private readonly dataSource: GenericDataSourceService;
  private readonly schemas: EntitySchemas;

  constructor(
    @inject(GenericDataSourceService) dataSource: GenericDataSourceService,
    @inject(EntitySchemas) schemas: EntitySchemas,
  ) {
    this.dataSource = dataSource;
    this.schemas = schemas;
  }

  /** The labels of the values in `rows` and, for a form, of all other options. */
  async load(
    definition: IViewDefinition,
    rows: readonly EntityRow[],
    isForm: boolean,
  ): Promise<Result<ViewChoices, DataSourceError>> {
    const entityType = definition.object?.main ?? '';
    const references = new Map(this.schemas.getReferences(entityType));
    const choices = new Map<string, ReadonlyMap<string, string>>();
    for (const name of getSelectAttributes(definition)) {
      const target = references.get(name);
      const values = this.schemas.getEnum(entityType, name);
      if (target !== undefined && this.isOffered(entityType, target)) {
        const used = rows.flatMap((row) => (typeof row[name] === 'string' ? [row[name]] : []));
        const labels = await this.loadLabels(target, new Set(used), isForm);
        if (!labels.isOk) return labels;
        choices.set(name, labels.data);
      } else if (values !== undefined) {
        choices.set(name, new Map(values.map((value) => [value, value])));
      }
    }
    return { isOk: true, data: choices };
  }

  /** WHY: choices from a system table would show users and roles to everyone. */
  private isOffered(entityType: string, target: string): boolean {
    return this.schemas.isSystem(entityType) || !this.schemas.isSystem(target);
  }

  private async loadLabels(
    target: string,
    used: ReadonlySet<string>,
    isForm: boolean,
  ): Promise<Result<ReadonlyMap<string, string>, DataSourceError>> {
    const labels = new Map<string, string>();
    if (isForm) {
      const rows = await this.dataSource.find(target, { limit: MAXIMUM_CHOICES });
      if (!rows.isOk) return rows;
      for (const { id, name } of rows.data) labels.set(id, name);
    }
    const missing = [...used].filter((id) => !labels.has(id));
    if (missing.length > 0) {
      const filter = `id=in=(${missing.map(quoteValue).join(',')})`;
      const rows = await this.dataSource.find(target, { filter });
      if (!rows.isOk) return rows;
      for (const { id, name } of rows.data) labels.set(id, name);
    }
    return { isOk: true, data: labels };
  }
}
