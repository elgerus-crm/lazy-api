import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { z } from 'zod';

import type { IAppError, Result } from '@api/model/metadata/general/result.ts';

export type TableError = IAppError<'file_not_found' | 'storage_error'>;

function isMissingFile(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'ENOENT';
}

/** Reads a JSON file that contains an array of rows, and checks every row. */
export async function readTable<Row>(
  filePath: string,
  rowSchema: z.ZodType<Row>,
): Promise<Result<Row[], TableError>> {
  try {
    const content: unknown = JSON.parse(await readFile(filePath, 'utf8'));
    const rows = z.array(rowSchema).safeParse(content);
    if (rows.success) return { isOk: true, data: rows.data };
    const message = `${filePath} has invalid rows: ${z.prettifyError(rows.error)}`;
    return { isOk: false, error: { code: 'storage_error', message } };
  } catch (error) {
    const code = isMissingFile(error) ? 'file_not_found' : 'storage_error';
    return {
      isOk: false,
      error: { code, message: `Cannot read ${filePath}: ${String(error)}`, details: error },
    };
  }
}

/** Replaces the whole file. It is renamed into place, so a crash cannot leave it half written. */
export async function writeTable(
  filePath: string,
  rows: readonly object[],
): Promise<Result<void, TableError>> {
  const temporaryPath = `${filePath}.${randomUUID()}.tmp`;
  try {
    await mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(temporaryPath, `${JSON.stringify(rows, null, 2)}\n`);
    await rename(temporaryPath, filePath);
    return { isOk: true, data: undefined };
  } catch (error) {
    // WHY: a failed cleanup must not hide the original error.
    await Promise.allSettled([rm(temporaryPath, { force: true })]);
    return {
      isOk: false,
      error: {
        code: 'storage_error',
        message: `Cannot write ${filePath}: ${String(error)}`,
        details: error,
      },
    };
  }
}
