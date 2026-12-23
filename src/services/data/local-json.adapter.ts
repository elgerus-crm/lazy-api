import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { z } from 'zod';

import type { EntityRow } from '@api/model/metadata/general/entity-row.ts';
import type { Result } from '@api/model/metadata/general/result.ts';
import type { IDataFolders } from '../data-folders.ts';
import { BaseAdapter } from './base.adapter.ts';
import type { RowChange, RowResult, RowsResult } from './base.adapter.ts';
import { DELETED_FIELD, fail } from './data-source.adapter.ts';
import { matchesFilter } from './rsql-filter.ts';
import { sortRows } from './sort-rows.ts';
import type { DataSourceError, INeighbours, IParsedQuery } from './data-source.adapter.ts';

const RowsSchema = z.array(z.looseObject({ id: z.string(), name: z.string() }));

function isMissingFile(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'ENOENT';
}

function isDeleted(row: EntityRow): boolean {
  return row[DELETED_FIELD] !== undefined;
}

/**
 * Keeps each entity type in a JSON file named after it. Rows come from the examples until the first
 * write; the examples themselves never change.
 */
export class LocalJsonAdapter extends BaseAdapter {
  private readonly folders: IDataFolders;
  private readonly lastWrites = new Map<string, Promise<unknown>>();

  constructor(folders: IDataFolders) {
    super();
    this.folders = folders;
  }

  async find(entityType: string, query: IParsedQuery): Promise<RowsResult> {
    const rows = await this.readRows(entityType);
    if (!rows.isOk) return rows;

    const { filter, sort, includesDeleted, offset = 0, limit } = query;
    const matches = rows.data.filter(
      (row) =>
        (includesDeleted === true || !isDeleted(row)) &&
        (filter === undefined || matchesFilter(row, filter)),
    );
    const sorted = sort === undefined ? matches : sortRows(matches, sort);
    const end = limit === undefined ? undefined : offset + limit;
    return { isOk: true, data: sorted.slice(offset, end) };
  }

  async count(
    entityType: string,
    { filter }: IParsedQuery,
  ): Promise<Result<number, DataSourceError>> {
    const rows = await this.find(entityType, { filter });
    return rows.isOk ? { isOk: true, data: rows.data.length } : rows;
  }

  async findNeighbours(
    entityType: string,
    id: string,
    { filter, sort }: Pick<IParsedQuery, 'filter' | 'sort'>,
  ): Promise<Result<INeighbours, DataSourceError>> {
    const rows = await this.find(entityType, { filter, sort });
    if (!rows.isOk) return rows;
    const index = rows.data.findIndex((row) => row.id === id);
    if (index === -1) return { isOk: true, data: {} };
    const previous = rows.data[index - 1];
    const next = rows.data[index + 1];
    return {
      isOk: true,
      data: {
        ...(previous === undefined ? {} : { previousId: previous.id }),
        ...(next === undefined ? {} : { nextId: next.id }),
      },
    };
  }

  async get(entityType: string, id: string): Promise<RowResult> {
    const rows = await this.readRows(entityType);
    if (!rows.isOk) return rows;
    const row = rows.data.find((candidate) => candidate.id === id && !isDeleted(candidate));
    return row === undefined ? this.notFound(entityType, id) : { isOk: true, data: row };
  }

  /** Writes to the same file wait for each other, so each one starts from the latest rows. */
  protected async write(entityType: string, id: string, change: RowChange): Promise<RowResult> {
    const previous = this.lastWrites.get(entityType);
    const current = this.writeAfter(previous, entityType, id, change);
    this.lastWrites.set(entityType, Promise.allSettled([current]));
    return current;
  }

  private async writeAfter(
    previous: Promise<unknown> | undefined,
    entityType: string,
    id: string,
    change: RowChange,
  ): Promise<RowResult> {
    await previous;
    const rows = await this.readRows(entityType);
    if (!rows.isOk) return rows;

    const index = rows.data.findIndex((row) => row.id === id);
    const current = rows.data[index];
    const changed = change(current === undefined || isDeleted(current) ? undefined : current);
    if (!changed.isOk) return changed;
    const saved = await this.saveRows(
      entityType,
      index === -1 ? [...rows.data, changed.data] : rows.data.with(index, changed.data),
    );
    return saved.isOk ? changed : saved;
  }

  private getFile(folder: keyof IDataFolders, entityType: string): string {
    return path.join(this.folders[folder], `${entityType}.json`);
  }

  private async readRows(entityType: string): Promise<RowsResult> {
    const checked = this.checkType(entityType);
    if (!checked.isOk) return checked;
    const saved = await this.readFile(this.getFile('data', entityType), entityType);
    if (saved !== undefined) return saved;
    const example = await this.readFile(this.getFile('examples', entityType), entityType);
    return example ?? { isOk: true, data: [] };
  }

  /** Returns undefined if the file does not exist. */
  private async readFile(filePath: string, entityType: string): Promise<RowsResult | undefined> {
    try {
      const rows = RowsSchema.safeParse(JSON.parse(await readFile(filePath, 'utf8')));
      if (!rows.success) {
        return fail('storage_error', `${filePath} has invalid rows: ${rows.error.message}`);
      }
      return { isOk: true, data: rows.data.map((row) => ({ entityType, ...row })) };
    } catch (error) {
      if (isMissingFile(error)) return undefined;
      return fail('storage_error', `Cannot read ${filePath}: ${String(error)}`, error);
    }
  }

  /** Replaces the whole file. It is renamed into place, so a crash cannot leave it half written. */
  private async saveRows(
    entityType: string,
    rows: readonly EntityRow[],
  ): Promise<Result<void, DataSourceError>> {
    const filePath = this.getFile('data', entityType);
    const temporaryPath = `${filePath}.${randomUUID()}.tmp`;
    try {
      await mkdir(path.dirname(filePath), { recursive: true });
      await writeFile(temporaryPath, `${JSON.stringify(rows, null, 2)}\n`);
      await rename(temporaryPath, filePath);
      return { isOk: true, data: undefined };
    } catch (error) {
      // WHY: a failed cleanup must not hide the original error.
      await Promise.allSettled([rm(temporaryPath, { force: true })]);
      return fail('storage_error', `Cannot write ${filePath}: ${String(error)}`, error);
    }
  }
}
