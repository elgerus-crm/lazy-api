import path from 'node:path';

import { describe, expect, it } from '@jest/globals';

import { readResolveOptions, resolveAliases } from './resolve-aliases.ts';

const options = {
  sourceDir: '/repo/src',
  outDir: '/repo/dist',
  paths: {
    '@api/service/*.ts': ['/repo/src/services/*.ts'],
    '@api/service/*': ['/repo/src/services/*'],
    '@api/model/metadata/*.ts': ['/repo/src/model/metadata/*.ts'],
    '@api/model/metadata/*': ['/repo/src/model/metadata/*'],
  },
};

describe('resolveAliases', () => {
  it.each([
    [
      'an import',
      'services/a.js',
      "import { x } from '@api/model/metadata/general/x.ts';",
      "import { x } from '../model/metadata/general/x.js';",
    ],
    [
      'a re-export',
      'index.js',
      "export * from '@api/service/a.ts';",
      "export * from './services/a.js';",
    ],
    [
      'a JSON import',
      'model/metadata/general/x.js',
      "import l from '@api/model/metadata/constants/l.json' with { type: 'json' };",
      "import l from '../constants/l.json' with { type: 'json' };",
    ],
    [
      'a type import in a declaration file',
      'services/a.d.ts',
      "import type { B } from '@api/service/b.ts';",
      "import type { B } from './b.js';",
    ],
    [
      'a dynamic import',
      'services/a.js',
      "const b = await import('@api/service/b.ts');",
      "const b = await import('./b.js');",
    ],
    [
      'several imports',
      'services/a.js',
      "import '@api/service/b.ts';\nimport '@api/service/c.ts';",
      "import './b.js';\nimport './c.js';",
    ],
  ])('resolves %s', (_case, file, content, expected) => {
    expect(resolveAliases(content, path.join('/repo/dist', file), options)).toBe(expected);
  });

  it('leaves other imports, comments and strings unchanged', () => {
    const content = [
      "import path from 'node:path';",
      "import { a } from './a.js';",
      "// import '@api/service/b.ts';",
      'const text = "@api/service/b.ts";',
    ].join('\n');
    expect(resolveAliases(content, '/repo/dist/services/x.js', options)).toBe(content);
  });
});

describe('readResolveOptions', () => {
  it('reads the aliases of this repository as absolute paths', () => {
    const root = process.cwd();
    const { sourceDir, outDir, paths } = readResolveOptions(path.join(root, 'tsconfig.build.json'));
    expect(path.relative(root, sourceDir)).toBe('src');
    expect(path.relative(root, outDir)).toBe('dist');
    expect(paths['@api/service/*.ts']).toEqual([path.join(root, 'src/services/*.ts')]);
  });
});
