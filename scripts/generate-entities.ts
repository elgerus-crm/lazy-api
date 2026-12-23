import { EXCLUDED_ENTITIES, formatMismatches, generateEntities } from './entity-generator.ts';
import { MODELS, toPath } from './models.ts';

for (const { input, entities } of MODELS) {
  const files = await generateEntities({
    input: toPath(input),
    outputDir: toPath(entities),
    templatesDir: toPath('templates'),
    excludedEntities: EXCLUDED_ENTITIES,
    onMismatches: (mismatches) => console.warn(formatMismatches(mismatches)),
  });
  console.log(`Generated in ${entities}: ${files.join(', ')}`);
}
