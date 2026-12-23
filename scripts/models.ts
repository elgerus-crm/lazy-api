import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');

/** Where the description of a data model is, and where its generated files go. */
export interface IModelFiles {
  input: string;
  entities: string;
  docs: string;
}

/** The model of the application, and one for each additional data model. */
export const MODELS: readonly IModelFiles[] = [
  { input: 'openapi.yaml', entities: 'src/generated', docs: 'docs/entities' },
  {
    input: 'models/siebel/openapi.yaml',
    entities: 'src/generated/siebel',
    docs: 'docs/siebel/entities',
  },
];

export function toPath(file: string): string {
  return path.join(root, file);
}
