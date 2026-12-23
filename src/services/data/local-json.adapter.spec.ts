import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';

import { LocalJsonAdapter } from './local-json.adapter.ts';
import { describeDataSource } from './testing/data-source.contract.ts';

const EXAMPLE = [{ id: '1', name: 'Example' }];

let folder: string;
let examples: string;
let data: string;

function createAdapter(): LocalJsonAdapter {
  return new LocalJsonAdapter({ examples, data });
}

beforeEach(async () => {
  folder = await mkdtemp(path.join(tmpdir(), 'local-json-'));
  examples = path.join(folder, 'examples');
  data = path.join(folder, 'data');
  await mkdir(examples);
});

afterEach(async () => {
  await rm(folder, { recursive: true, force: true });
});

describeDataSource('LocalJsonAdapter', () => Promise.resolve(createAdapter()));

describe('LocalJsonAdapter', () => {
  it('starts from the examples and never changes them', async () => {
    const file = path.join(examples, 'account.json');
    await writeFile(file, JSON.stringify(EXAMPLE));
    await createAdapter().update('account', '1', { name: 'Changed' });

    expect(JSON.parse(await readFile(file, 'utf8'))).toEqual(EXAMPLE);
    expect(await createAdapter().get('account', '1')).toMatchObject({
      data: { name: 'Changed' },
    });
    // No temporary files are left.
    expect(await readdir(data)).toEqual(['account.json']);
  });

  it.each(['../account', 'Account', '', 'a/b'])('does not open a file for "%s"', async (type) => {
    await writeFile(path.join(folder, 'account.json'), '[]');
    expect(await createAdapter().find(type, {})).toMatchObject({
      isOk: false,
      error: { code: 'unknown_type' },
    });
  });

  it.each([
    ['is not JSON', '{'],
    ['is not an array', '{}'],
    ['has a row without id', '[{"name":"A"}]'],
  ])('keeps a file that %s', async (_case, content) => {
    await mkdir(data);
    const file = path.join(data, 'account.json');
    await writeFile(file, content);
    const adapter = createAdapter();
    const error = { isOk: false, error: { code: 'storage_error' } };
    expect(await adapter.find('account', {})).toMatchObject(error);
    expect(await adapter.upsert('account', { id: '1', name: 'A' })).toMatchObject(error);
    expect(await readFile(file, 'utf8')).toBe(content);
  });

  it('reports a failed write and accepts the next one', async () => {
    await writeFile(path.join(examples, 'account.json'), JSON.stringify(EXAMPLE));
    await writeFile(data, 'not a folder');
    const adapter = createAdapter();
    expect(await adapter.update('account', '1', { name: 'A' })).toMatchObject({
      isOk: false,
      error: { code: 'storage_error' },
    });

    await rm(data);
    expect(await adapter.update('account', '1', { name: 'B' })).toMatchObject({ isOk: true });
  });
});
