import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { format, resolveConfig } from 'prettier';
import { generateApi } from 'swagger-typescript-api';
import ts from 'typescript';

export interface IGenerateOptions {
  input: string;
  outputDir: string;
  templatesDir: string;
  excludedEntities: string[];
}

export interface IGeneratedFile {
  fileName: string;
  content: string;
}

interface IRawField {
  name?: string;
  value?: string;
  description?: string;
  isRequired: boolean;
}

interface IRawModel {
  name: string;
  typeIdentifier: string;
  description?: string;
  content: string;
  rawContent: IRawField[] | string;
}

interface ITemplateField {
  name: string;
  type: string;
  description: string;
  isRequired: boolean;
}

/** Schemas that get neither generated code nor documentation. */
export const EXCLUDED_ENTITIES = ['Error', 'View'];

const INDEX_SIGNATURE = '[key: string]: unknown;';

export function toKebabCase(name: string): string {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .replace(/[^A-Za-z0-9]+/g, '-')
    .toLowerCase();
}

/**
 * Renames references to object schemas to their `I`-prefixed interface.
 * WHY: uses the AST because schema names can also appear in comments, keys and string literals.
 */
export function rewriteReferences(
  typeText: string,
  schemaNames: ReadonlySet<string>,
  interfaceNames: ReadonlySet<string>,
): { type: string; references: Set<string> } {
  const prefix = 'type T = ';
  const source = ts.createSourceFile('t.ts', prefix + typeText, ts.ScriptTarget.Latest, true);
  const references = new Set<string>();
  const insertPositions: number[] = [];

  const visit = (node: ts.Node): void => {
    if (ts.isTypeReferenceNode(node) && ts.isIdentifier(node.typeName)) {
      const name = node.typeName.text;
      if (schemaNames.has(name)) {
        references.add(name);
        if (interfaceNames.has(name)) {
          insertPositions.push(node.typeName.getStart(source) - prefix.length);
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);

  const type = insertPositions
    .sort((left, right) => right - left)
    .reduce((text, position) => `${text.slice(0, position)}I${text.slice(position)}`, typeText);
  return { type, references };
}

function toDocLines(description: string | undefined): string {
  return (description ?? '').replaceAll('*/', '*\\/').trim();
}

export async function renderEntities(
  options: Pick<IGenerateOptions, 'input' | 'templatesDir' | 'excludedEntities'>,
): Promise<IGeneratedFile[]> {
  const [entityTemplate, indexTemplate] = await Promise.all([
    readFile(path.join(options.templatesDir, 'entity.ejs'), 'utf8'),
    readFile(path.join(options.templatesDir, 'index.ejs'), 'utf8'),
  ]);
  const { configuration, renderTemplate } = await generateApi({
    input: path.resolve(options.input),
    output: false,
    generateClient: false,
    enumStyle: 'union',
    silent: true,
    codeGenConstructs: { Keyword: { Any: 'unknown' } },
  });

  const models = configuration.modelTypes as unknown as IRawModel[];
  if (models.length === 0) {
    throw new Error(`No schemas found under components.schemas in ${options.input}`);
  }

  const schemaNames = new Set(models.map((model) => model.name));
  // Enums and combined schemas are not interfaces: they are generated as plain types.
  const interfaceNames = new Set(
    models.filter((model) => model.typeIdentifier === 'interface').map((model) => model.name),
  );

  const moduleOf = (name: string): string =>
    `${toKebabCase(name)}.${interfaceNames.has(name) ? 'entity' : 'type'}`;

  const includedModels = models.filter((model) => !options.excludedEntities.includes(model.name));
  const modules = includedModels.map((model) => moduleOf(model.name));
  const duplicate = modules.find((module, index) => modules.indexOf(module) !== index);
  if (duplicate !== undefined) {
    throw new Error(`Several schemas would be written to the same file: ${duplicate}.ts`);
  }

  const render = async (template: string, data: object): Promise<string> => {
    const prettierConfig = await resolveConfig(path.join(options.templatesDir, 'entity.ts'));
    // The library types this as a full configuration, but templates only read what they are given.
    const rendered: string = renderTemplate(template, data as never);
    return format(rendered, { ...prettierConfig, parser: 'typescript' });
  };

  const files: IGeneratedFile[] = [];
  for (const model of includedModels) {
    const references = new Set<string>();
    const rewrite = (typeText: string): string => {
      const result = rewriteReferences(typeText, schemaNames, interfaceNames);
      result.references.forEach((reference) => references.add(reference));
      return result.type;
    };

    const isInterface = interfaceNames.has(model.name);
    const rawFields = Array.isArray(model.rawContent) && isInterface ? model.rawContent : [];
    const fields: ITemplateField[] = rawFields.flatMap((field) =>
      field.name === undefined || field.value === undefined
        ? []
        : [
            {
              name: field.name,
              type: rewrite(field.value),
              description: toDocLines(field.description),
              isRequired: field.isRequired,
            },
          ],
    );
    const type = isInterface ? '' : rewrite(model.content);
    references.delete(model.name);

    const content = await render(entityTemplate, {
      name: model.name,
      description: toDocLines(model.description),
      isInterface,
      type,
      fields,
      // WHY: `unknown` even for typed additionalProperties; a narrower index signature
      // would have to be compatible with every named property and with toJSON().
      indexSignature: rawFields.some((field) => field.name === undefined) ? INDEX_SIGNATURE : '',
      imports: [...references].sort().map((reference) => ({
        symbol: interfaceNames.has(reference) ? `I${reference}` : reference,
        module: moduleOf(reference),
      })),
    });
    files.push({ fileName: `${moduleOf(model.name)}.ts`, content });
  }

  files.push({
    fileName: 'index.ts',
    content: await render(indexTemplate, { modules: [...modules].sort() }),
  });
  return files;
}

/** Renders everything first, so an invalid spec never removes existing output. */
export async function generateEntities(options: IGenerateOptions): Promise<string[]> {
  const files = await renderEntities(options);

  await mkdir(options.outputDir, { recursive: true });
  const existing = await readdir(options.outputDir);
  await Promise.all(
    existing
      .filter((name) => name.endsWith('.ts'))
      .map((name) => rm(path.join(options.outputDir, name))),
  );
  await Promise.all(
    files.map((file) => writeFile(path.join(options.outputDir, file.fileName), file.content)),
  );
  return files.map((file) => file.fileName);
}
