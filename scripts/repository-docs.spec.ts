import { mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';

import {
  findRepositoryDocs,
  renderRepositoryDocs,
  REPOSITORY_DOCS,
  writeRepositoryDocs,
} from './repository-docs.ts';

describe('repository documents', () => {
  let root: string;

  beforeEach(async () => {
    root = await mkdtemp(path.join(tmpdir(), 'lazy-api-repository-docs-'));
    await mkdir(path.join(root, '.github'));
    await writeFile(
      path.join(root, 'README.md'),
      '[a](docs/a.md#top) [b](.github/b.md) [c](src/c.ts) [d](https://example.com/d.md) [e](#e)\n',
    );
    await writeFile(path.join(root, '.github/b.md'), '[readme](../README.md)\n');
  });

  afterEach(async () => {
    await rm(root, { recursive: true, force: true });
  });

  it('keep working links, and are not in a hidden folder', async () => {
    const [readme, nested] = await renderRepositoryDocs(root, ['README.md', '.github/b.md']);
    expect(readme?.content.split('\n')[0]).toBe(
      '[a](../a.md#top) [b](github/b.md) [c](../../src/c.ts) [d](https://example.com/d.md) [e](#e)',
    );
    expect(nested?.target).toBe('docs/repository/github/b.md');
    expect(nested?.content).toContain('[readme](../README.md)');
    expect(nested?.content).toContain('Copy of .github/b.md');
  });

  it('replace copies of files that no longer exist', async () => {
    const both = await renderRepositoryDocs(root, ['README.md', '.github/b.md']);
    await writeRepositoryDocs(root, both);
    await writeRepositoryDocs(root, both.slice(0, 1));
    expect(await readdir(path.join(root, REPOSITORY_DOCS))).toEqual(['README.md']);
  });
});

describe('findRepositoryDocs', () => {
  it('finds the readmes, but no documentation or templates', () => {
    const sources = findRepositoryDocs('.');
    expect(sources).toEqual(expect.arrayContaining(['README.md', 'CLAUDE.md']));
    expect(sources.filter((file) => /^(docs|templates)\//.test(file))).toEqual([]);
  });
});
