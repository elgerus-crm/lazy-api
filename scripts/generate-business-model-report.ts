import { writeFile } from 'node:fs/promises';
import path from 'node:path';

import { readReportInput, renderBusinessModelReport } from './business-model-report.ts';

const root = path.resolve(import.meta.dirname, '..');
const report = renderBusinessModelReport(await readReportInput(root));
await writeFile(path.join(root, 'docs/business-model-report.md'), report);
console.log('Generated docs/business-model-report.md');
