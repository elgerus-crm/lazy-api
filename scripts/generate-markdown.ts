import path from 'node:path';

import { EXCLUDED_ENTITIES } from './entity-generator.ts';
import { generateEntityMarkdown } from './entity-markdown.ts';

const root = path.resolve(import.meta.dirname, '..');
const files = await generateEntityMarkdown({
  input: path.join(root, 'openapi.yaml'),
  outputDir: path.join(root, 'docs/entities'),
  templatesDir: path.join(root, 'templates'),
  excludedEntities: EXCLUDED_ENTITIES,
});
console.log(`Generated in docs/entities: ${files.join(', ')}`);
