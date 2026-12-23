import { EXCLUDED_ENTITIES } from './entity-generator.ts';
import { generateEntityMarkdown } from './entity-markdown.ts';
import { MODELS, toPath } from './models.ts';

for (const { input, docs } of MODELS) {
  const files = await generateEntityMarkdown({
    input: toPath(input),
    outputDir: toPath(docs),
    templatesDir: toPath('templates'),
    excludedEntities: EXCLUDED_ENTITIES,
  });
  console.log(`Generated in ${docs}: ${files.join(', ')}`);
}
