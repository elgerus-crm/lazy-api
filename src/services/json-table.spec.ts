import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';
import { z } from 'zod';

import { readTable, writeTable } from './json-table.ts';

const RowSchema = z.object({ id: z.string() });

let folder: string;

beforeEach(async () => {
  folder = await mkdtemp(path.join(tmpdir(), 'json-table-'));
});

afterEach(async () => {
  await rm(folder, { recursive: true, force: true });
});

describe('writeTable', () => {
  it('creates the folder and leaves only the complete file', async () => {
    const file = path.join(folder, 'data', 'rows.json');
    expect(await writeTable(file, [{ id: '1' }])).toEqual({ isOk: true, data: undefined });

    expect(await readTable(file, RowSchema)).toEqual({ isOk: true, data: [{ id: '1' }] });
    expect(await readdir(path.dirname(file))).toEqual(['rows.json']);
  });

  it('returns an error and keeps other files when the target cannot be replaced', async () => {
    const file = path.join(folder, 'rows.json');
    await writeFile(file, '[]');
    const result = await writeTable(path.join(file, 'nested.json'), []);

    expect(result).toMatchObject({ isOk: false, error: { code: 'storage_error' } });
    expect(await readFile(file, 'utf8')).toBe('[]');
  });
});

describe('readTable', () => {
  it('tells a missing file apart from other errors', async () => {
    const missing = await readTable(path.join(folder, 'missing.json'), RowSchema);
    expect(missing).toMatchObject({ isOk: false, error: { code: 'file_not_found' } });
  });

  it.each([
    ['is not JSON', '{'],
    ['is not an array', '{}'],
    ['has an invalid row', '[{"id":1}]'],
  ])('returns an error when the file %s', async (_case, content) => {
    const file = path.join(folder, 'rows.json');
    await writeFile(file, content);
    const result = await readTable(file, RowSchema);
    expect(result).toMatchObject({ isOk: false, error: { code: 'storage_error' } });
  });
});
