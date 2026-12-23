import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { readResolveOptions, resolveAliases } from './resolve-aliases.ts';

const options = readResolveOptions(path.resolve(import.meta.dirname, '../tsconfig.build.json'));
const files = await readdir(options.outDir, { recursive: true });
await Promise.all(
  files
    .filter((file) => /\.(js|d\.ts)$/.test(file))
    .map(async (file) => {
      const filePath = path.join(options.outDir, file);
      const content = await readFile(filePath, 'utf8');
      const resolved = resolveAliases(content, filePath, options);
      if (resolved !== content) await writeFile(filePath, resolved);
    }),
);
