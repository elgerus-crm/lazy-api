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
  /** Receives the differences between the schemas and the base class. */
  onMismatches?: (mismatches: IBaseMismatch[]) => void;
}

export interface IGeneratedFile {
  fileName: string;
  content: string;
}

export interface IBaseMismatch {
  baseClass: string;
  field: string;
  problem: string;
  schemas: string[];
}

interface IInheritedField {
  name: string;
  isRequired: boolean;
  expected: string;
  accepts: RegExp;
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
export const EXCLUDED_ENTITIES = ['Error', 'EntityMetadata'];

interface IBaseClass {
  name: string;
  module: string;
}

const BUSINESS_BASE: IBaseClass = {
  name: 'BusinessModelItemEntityMetadata',
  module: 'business.model.item.metadata',
};

const UI_BASE: IBaseClass = { name: 'UiEntity', module: 'ui.entity' };

/** Fields both base classes have, so the generated interfaces do not repeat them. */
export const INHERITED_FIELDS: readonly IInheritedField[] = [
  { name: 'id', isRequired: true, expected: 'string', accepts: /^string$/ },
  { name: 'name', isRequired: true, expected: 'string', accepts: /^string$/ },
  { name: 'entityType', isRequired: true, expected: 'string', accepts: /^string$/ },
  {
    name: 'attributes',
    isRequired: true,
    expected: 'object',
    accepts: /^(object$|Record<string,)/,
  },
  { name: 'uiLabel', isRequired: false, expected: 'string', accepts: /^string$/ },
];

const INDEX_SIGNATURE = '[key: string]: unknown;';

export function toKebabCase(name: string): string {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .replace(/[^A-Za-z0-9]+/g, '-')
    .toLowerCase();
}

export function toSnakeCase(name: string): string {
  return toKebabCase(name).replaceAll('-', '_');
}

export function toClassName(schemaName: string): string {
  const prefix = schemaName.startsWith('BusinessModel') ? '' : 'BusinessModel';
  return `${prefix}${schemaName}Entity`;
}

/** Only UI entities, whose names start with `Ui`, have UI events and UI logic. */
function getBaseClass(schemaName: string): IBaseClass {
  return /^Ui[A-Z]/.test(schemaName) ? UI_BASE : BUSINESS_BASE;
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

function describeMismatch(
  inherited: IInheritedField,
  field: Pick<IRawField, 'value' | 'isRequired'> | undefined,
): string | undefined {
  if (field === undefined) return inherited.isRequired ? 'is missing in' : undefined;
  if (!inherited.accepts.test(field.value?.trim() ?? '')) {
    return `is not of type ${inherited.expected} in`;
  }
  return inherited.isRequired && !field.isRequired ? 'is optional in' : undefined;
}

/**
 * Compares object schemas with the base class. The generated interfaces leave inherited fields out,
 * so a difference would otherwise go unnoticed.
 */
export function findBaseMismatches(
  models: readonly { name: string; fields: readonly Omit<IRawField, 'description'>[] }[],
): IBaseMismatch[] {
  const mismatches = new Map<string, IBaseMismatch>();
  for (const inherited of INHERITED_FIELDS) {
    for (const model of models) {
      const field = model.fields.find((candidate) => candidate.name === inherited.name);
      const problem = describeMismatch(inherited, field);
      if (problem === undefined) continue;

      const baseClass = getBaseClass(model.name).name;
      const key = `${baseClass} ${inherited.name} ${problem}`;
      const mismatch = mismatches.get(key) ?? {
        baseClass,
        field: inherited.name,
        problem,
        schemas: [],
      };
      mismatch.schemas.push(model.name);
      mismatches.set(key, mismatch);
    }
  }
  return [...mismatches.values()];
}

export function formatMismatches(mismatches: readonly IBaseMismatch[]): string {
  const baseClasses = [...new Set(mismatches.map((mismatch) => mismatch.baseClass))];
  return baseClasses
    .flatMap((baseClass) => [
      `Warning: openapi.yaml does not match ${baseClass}`,
      ...mismatches
        .filter((mismatch) => mismatch.baseClass === baseClass)
        .map(({ field, problem, schemas }) => `  ${field} ${problem}: ${schemas.join(', ')}`),
    ])
    .join('\n');
}

function toDocLines(description: string | undefined): string {
  return (description ?? '').replaceAll('*/', '*\\/').trim();
}

export async function renderEntities(
  options: Omit<IGenerateOptions, 'outputDir'>,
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

  const mismatches = findBaseMismatches(
    includedModels
      // The Entity schema defines the base type itself.
      .filter((model) => interfaceNames.has(model.name) && model.name !== 'Entity')
      .map(({ name, rawContent }) => ({
        name,
        fields: Array.isArray(rawContent) ? rawContent : [],
      })),
  );
  if (mismatches.length > 0) options.onMismatches?.(mismatches);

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
      baseClass: getBaseClass(model.name),
      className: toClassName(model.name),
      entityType: toSnakeCase(model.name),
      type,
      fields,
      inheritedNames: INHERITED_FIELDS.map((field) => field.name),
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
