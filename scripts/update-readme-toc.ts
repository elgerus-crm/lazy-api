import { readFile, writeFile } from 'node:fs/promises';

import { toPath } from './models.ts';
import { updateToc } from './readme-toc.ts';

const file = toPath('README.md');
const current = await readFile(file, 'utf8');
const updated = updateToc(current);
if (updated !== current) await writeFile(file, updated);
console.log(`README.md: table of contents ${updated === current ? 'is current' : 'updated'}`);
