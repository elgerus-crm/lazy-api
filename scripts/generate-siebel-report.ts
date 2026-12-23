import { writeFile } from 'node:fs/promises';

import { toPath } from './models.ts';
import { readSiebelInput, renderSiebelReport } from './siebel-report.ts';

const REPORT = 'docs/siebel/data-model-report.md';
await writeFile(toPath(REPORT), renderSiebelReport(await readSiebelInput(toPath('.'))));
console.log(`Generated ${REPORT}`);
