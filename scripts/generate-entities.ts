import path from 'node:path';

import { EXCLUDED_ENTITIES, formatMismatches, generateEntities } from './entity-generator.ts';

const root = path.resolve(import.meta.dirname, '..');
const files = await generateEntities({
  input: path.join(root, 'openapi.yaml'),
  outputDir: path.join(root, 'src/generated'),
  templatesDir: path.join(root, 'templates'),
  excludedEntities: EXCLUDED_ENTITIES,
  onMismatches: (mismatches) => console.warn(formatMismatches(mismatches)),
});
console.log(`Generated in src/generated: ${files.join(', ')}`);
