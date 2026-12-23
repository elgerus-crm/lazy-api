import { inject, injectable } from 'tsyringe';

import type { EntityRow } from '@api/model/metadata/general/entity-row.ts';
import type { Result } from '@api/model/metadata/general/result.ts';
import type { DataAccess } from './data/data-access.ts';
import type { DataSourceError } from './data/data-source.adapter.ts';
import { EntitySchemas } from './data/entity-schemas.ts';
import { quoteValue } from './data/rsql-filter.ts';
import { GenericDataSourceService } from './data/generic-data-source.service.ts';
import { getSelectAttributes } from './view-builder.ts';
import type { IFieldChoices, IViewDefinition, ViewChoices } from './view-builder.ts';

const MAXIMUM_CHOICES = 50;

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

  /** The labels of the values in `rows` and, for a form, of the first other options. */
  async load(
    definition: IViewDefinition,
    rows: readonly EntityRow[],
    isForm: boolean,
    access: DataAccess,
  ): Promise<Result<ViewChoices, DataSourceError>> {
    const entityType = definition.object?.main ?? '';
    const choices = new Map<string, IFieldChoices>();
    for (const name of getSelectAttributes(definition)) {
      // WHY not for a list: each row only needs the label of its own value.
      const offered = isForm ? await this.search(entityType, name, {}, access) : undefined;
      if (offered?.isOk === false) return offered;
      const labels = new Map(offered?.data?.labels);
      const used = rows.flatMap((row) => (typeof row[name] === 'string' ? [row[name]] : []));
      const missing = [...new Set(used)].filter((id) => !labels.has(id));
      const others = await this.loadLabels(entityType, name, missing, access);
      if (!others.isOk) return others;
      if (others.data === undefined) continue;
      for (const [id, label] of others.data) labels.set(id, label);
      choices.set(name, { labels, hasMore: offered?.data?.hasMore === true });
    }
    return { isOk: true, data: choices };
  }

  /** The first options whose label contains the text; undefined if the field has no options. */
  async search(
    entityType: string,
    field: string,
    { text = '', limit = MAXIMUM_CHOICES }: { text?: string; limit?: number },
    access: DataAccess,
  ): Promise<Result<IFieldChoices | undefined, DataSourceError>> {
    const target = this.schemas.getOfferedReference(entityType, field);
    if (target !== undefined) {
      const rows = await this.dataSource.withAccess(access).find(target, {
        filter: text === '' ? undefined : `name=contains=${quoteValue(text)}`,
        sort: 'name',
        // One more shows whether there are others.
        limit: limit + 1,
      });
      if (!rows.isOk) return rows;
      const labels = rows.data.slice(0, limit).map(({ id, name }) => [id, name] as const);
      return {
        isOk: true,
        data: { labels: new Map(labels), hasMore: rows.data.length > limit },
      };
    }
    const all = await this.loadFixed(entityType, field);
    if (!all.isOk) return all;
    if (all.data === undefined) return { isOk: true, data: undefined };
    const matches = [...all.data].filter(([, label]) =>
      label.toLowerCase().includes(text.toLowerCase()),
    );
    return {
      isOk: true,
      data: { labels: new Map(matches.slice(0, limit)), hasMore: matches.length > limit },
    };
  }

  /** Whether a responsibility can contain the view. */
  async isKnownView(key: string): Promise<Result<boolean, DataSourceError>> {
    const views = await this.loadViews?.();
    if (views?.isOk === false) return views;
    return { isOk: true, data: views?.data.has(key) === true };
  }

  /** Options that do not come from a table; undefined if the field has none. */
  private async loadFixed(
    entityType: string,
    field: string,
  ): Promise<Result<ReadonlyMap<string, string> | undefined, DataSourceError>> {
    if (this.loadViews !== undefined && this.schemas.hasViewChoices(entityType, field)) {
      return this.loadViews();
    }
    const values = this.schemas.getEnum(entityType, field);
    return { isOk: true, data: values && new Map(values.map((value) => [value, value])) };
  }

  /** The labels of values that a record has; undefined if the field has no options. */
  private async loadLabels(
    entityType: string,
    field: string,
    ids: readonly string[],
    access: DataAccess,
  ): Promise<Result<ReadonlyMap<string, string> | undefined, DataSourceError>> {
    const target = this.schemas.getOfferedReference(entityType, field);
    if (target === undefined) {
      const all = await this.loadFixed(entityType, field);
      if (!all.isOk || all.data === undefined) return all;
      const known = ids.flatMap((id) => {
        const label = all.data?.get(id);
        return label === undefined ? [] : [[id, label] as const];
      });
      return { isOk: true, data: new Map(known) };
    }
    const names = await this.dataSource.withAccess(access).findNames(target, ids);
    if (!names.isOk) return names;
    const labels = new Map(ids.map((id) => [id, UNAVAILABLE]));
    for (const { id, name, isDeleted } of names.data) {
      labels.set(id, isDeleted ? `${name} (deleted)` : name);
    }
    return { isOk: true, data: labels };
  }
}
