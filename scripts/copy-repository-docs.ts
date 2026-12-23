import { toPath } from './models.ts';
import {
  findRepositoryDocs,
  renderRepositoryDocs,
  writeRepositoryDocs,
} from './repository-docs.ts';

const root = toPath('.');
const docs = await renderRepositoryDocs(root, findRepositoryDocs(root));
await writeRepositoryDocs(root, docs);
for (const { source, target } of docs) console.log(`Copied ${source} to ${target}`);
