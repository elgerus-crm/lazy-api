import { inject, injectable } from 'tsyringe';

import type { EntityRow } from '@api/model/metadata/general/entity-row.ts';
import type { Result } from '@api/model/metadata/general/result.ts';
import type { DataAccess } from './data/data-access.ts';
import type { DataSourceError } from './data/data-source.adapter.ts';
import { EntitySchemas } from './data/entity-schemas.ts';
import { GenericDataSourceService } from './data/generic-data-source.service.ts';
import { quoteValue } from './data/rsql-filter.ts';
import { getSelectAttributes } from './view-builder.ts';
import type { IViewDefinition, ViewChoices } from './view-builder.ts';

const MAXIMUM_CHOICES = 200;

/** Label of a value that leads to a record which the user cannot see. */
const UNAVAILABLE = 'Not available';

export const VIEW_CATALOG = Symbol('VIEW_CATALOG');

/** Finds the views that a responsibility can contain. Only the application itself has one. */
export type LoadViews = () => Promise<Result<ReadonlyMap<string, string>, DataSourceError>>;

/** Finds the options of the select fields in a view. */
@injectable()
export class ViewChoicesService {
  private readonly dataSource: GenericDataSourceService;
  private readonly schemas: EntitySchemas;
  private readonly loadViews?: LoadViews;

  constructor(
    @inject(GenericDataSourceService) dataSource: GenericDataSourceService,
    @inject(EntitySchemas) schemas: EntitySchemas,
    @inject(VIEW_CATALOG, { isOptional: true }) loadViews?: LoadViews,
  ) {
    this.dataSource = dataSource;
    this.schemas = schemas;
    this.loadViews = loadViews;
  }

  /** The labels of the values in `rows` and, for a form, of all other options. */
  async load(
    definition: IViewDefinition,
    rows: readonly EntityRow[],
    isForm: boolean,
    access: DataAccess,
  ): Promise<Result<ViewChoices, DataSourceError>> {
    const entityType = definition.object?.main ?? '';
    const references = new Map(this.schemas.getReferences(entityType));
    const choices = new Map<string, ReadonlyMap<string, string>>();
    for (const name of getSelectAttributes(definition)) {
      const target = references.get(name);
      const values = this.schemas.getEnum(entityType, name);
      if (target !== undefined && this.isOffered(entityType, target)) {
        const used = rows.flatMap((row) => (typeof row[name] === 'string' ? [row[name]] : []));
        const labels = await this.loadLabels(target, new Set(used), isForm, access);
        if (!labels.isOk) return labels;
        choices.set(name, labels.data);
      } else if (this.loadViews !== undefined && this.schemas.hasViewChoices(entityType, name)) {
        const views = await this.loadViews();
        if (!views.isOk) return views;
        choices.set(name, views.data);
      } else if (values !== undefined) {
        choices.set(name, new Map(values.map((value) => [value, value])));
      }
    }
    return { isOk: true, data: choices };
  }

  /** Whether a responsibility can contain the view. */
  async isKnownView(key: string): Promise<Result<boolean, DataSourceError>> {
    const views = await this.loadViews?.();
    if (views?.isOk === false) return views;
    return { isOk: true, data: views?.data.has(key) === true };
  }

  /** WHY: choices from a system table would show users and roles to everyone. */
  private isOffered(entityType: string, target: string): boolean {
    return this.schemas.isSystem(entityType) || !this.schemas.isSystem(target);
  }

  private async loadLabels(
    target: string,
    used: ReadonlySet<string>,
    isForm: boolean,
    access: DataAccess,
  ): Promise<Result<ReadonlyMap<string, string>, DataSourceError>> {
    const dataSource = this.dataSource.withAccess(access);
    const labels = new Map<string, string>();
    if (isForm) {
      const rows = await dataSource.find(target, { limit: MAXIMUM_CHOICES });
      if (!rows.isOk) return rows;
      for (const { id, name } of rows.data) labels.set(id, name);
    }
    const missing = [...used].filter((id) => !labels.has(id));
    if (missing.length > 0) {
      const filter = `id=in=(${missing.map(quoteValue).join(',')})`;
      const rows = await dataSource.find(target, { filter });
      if (!rows.isOk) return rows;
      for (const { id, name } of rows.data) labels.set(id, name);
      for (const id of missing) if (!labels.has(id)) labels.set(id, UNAVAILABLE);
    }
    return { isOk: true, data: labels };
  }
}
