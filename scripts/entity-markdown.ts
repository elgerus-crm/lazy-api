import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { dump, load } from 'js-yaml';
import ts from 'typescript';
import { z } from 'zod';

import {
  renderEntities,
  toClassName,
  toKebabCase,
  type IGeneratedFile,
  type IGenerateOptions,
} from './entity-generator.ts';

const PropertySchema = z.looseObject({
  $ref: z.string().optional(),
  type: z.string().optional(),
  format: z.string().optional(),
  description: z.string().optional(),
  enum: z.array(z.unknown()).optional(),
  example: z.unknown().optional(),
  default: z.unknown().optional(),
  nullable: z.boolean().optional(),
  readOnly: z.boolean().optional(),
  minimum: z.number().optional(),
  maximum: z.number().optional(),
  minLength: z.number().optional(),
  maxLength: z.number().optional(),
  pattern: z.string().optional(),
  get items() {
    return PropertySchema.optional();
  },
});

const ObjectSchema = PropertySchema.extend({
  required: z.array(z.string()).default([]),
  properties: z.record(z.string(), PropertySchema).default({}),
});

const SpecSchema = z.object({
  info: z.object({ version: z.string() }),
  components: z.object({ schemas: z.record(z.string(), z.unknown()) }),
});

type Property = z.infer<typeof PropertySchema>;
type Schemas = Record<string, unknown>;

interface IClassField {
  name: string;
  type: string;
  isRequired: boolean;
}

interface IClassMethod {
  name: string;
  parameters: string;
  returnType: string;
}

const METHOD_DESCRIPTIONS: Record<string, string> = {
  constructor: 'Creates the entity from its data',
  toJSON: 'Returns the data as a plain object; `JSON.stringify` calls it',
};

function toCell(text: string): string {
  return (
    text
      .replaceAll('|', '\\|')
      .replace(/\s*\n\s*/g, ' ')
      .trim() || '-'
  );
}

function toCode(text: string): string {
  return text === '' ? '' : `\`${text}\``;
}

function toTable(headers: string[], rows: string[][]): string {
  if (rows.length === 0) return 'None.';
  const lines = [headers, headers.map(() => '---'), ...rows.map((row) => row.map(toCell))];
  return lines.map((cells) => `| ${cells.join(' | ')} |`).join('\n');
}

function referenceName(property: Property): string | undefined {
  return property.$ref?.split('/').pop();
}

function resolve(property: Property, schemas: Schemas): Property {
  const name = referenceName(property);
  return name === undefined ? property : PropertySchema.parse(schemas[name]);
}

function describeType(property: Property, documented: ReadonlySet<string>): string {
  const name = referenceName(property);
  if (name !== undefined) {
    return documented.has(name) ? `[${name}](${toKebabCase(name)}.entity.md)` : toCode(name);
  }
  if (property.items) return `array of ${describeType(property.items, documented)}`;
  const type = toCode(property.type ?? 'unknown');
  return property.format === undefined ? type : `${type} (${property.format})`;
}

function describeRange(
  minimum: number | undefined,
  maximum: number | undefined,
  unit: string,
): string[] {
  if (minimum === undefined && maximum === undefined) return [];
  if (minimum === maximum) return [`exactly ${minimum}${unit}`];
  if (maximum === undefined) return [`${minimum} or more${unit}`];
  if (minimum === undefined) return [`up to ${maximum}${unit}`];
  return [`${minimum} to ${maximum}${unit}`];
}

function describeValues(property: Property): string {
  const values = property.enum ?? (property.type === 'boolean' ? [true, false] : undefined);
  const parts = [
    ...(values ? [values.map((value) => toCode(String(value))).join(', ')] : []),
    ...describeRange(property.minimum, property.maximum, ''),
    ...describeRange(property.minLength, property.maxLength, ' characters'),
    ...(property.pattern === undefined ? [] : [`matches ${toCode(property.pattern)}`]),
    ...(property.nullable ? ['can be `null`'] : []),
    ...(property.default === undefined
      ? []
      : [`default ${toCode(JSON.stringify(property.default))}`]),
  ];
  const fallback =
    property.type === 'string' && property.format ? `Valid ${property.format}` : 'Any';
  return parts.join('; ') || fallback;
}

/** Reads the base class, fields and public methods of the class in a generated file. */
export function readClass(source: string): {
  baseClass: string;
  fields: IClassField[];
  methods: IClassMethod[];
} {
  const file = ts.createSourceFile('entity.ts', source, ts.ScriptTarget.Latest, true);
  const declaration = file.statements.find(ts.isClassDeclaration);
  const members = declaration?.members ?? [];
  const baseClass =
    declaration?.heritageClauses
      ?.find((clause) => clause.token === ts.SyntaxKind.ExtendsKeyword)
      ?.types[0]?.getText() ?? '';
  const fields: IClassField[] = [];
  const methods: IClassMethod[] = [];

  for (const member of members) {
    if (ts.isPropertyDeclaration(member)) {
      fields.push({
        name: member.name.getText(),
        type: member.type?.getText() ?? member.initializer?.getText() ?? 'unknown',
        isRequired: member.questionToken === undefined,
      });
    } else if (ts.isConstructorDeclaration(member) || ts.isMethodDeclaration(member)) {
      methods.push({
        name: ts.isMethodDeclaration(member) ? member.name.getText() : 'constructor',
        parameters: member.parameters.map((parameter) => parameter.getText()).join(', '),
        returnType: member.type?.getText() ?? '',
      });
    }
  }
  return { baseClass, fields, methods };
}

export async function renderEntityMarkdown(
  options: Pick<IGenerateOptions, 'input' | 'templatesDir' | 'excludedEntities'>,
): Promise<IGeneratedFile[]> {
  const [entities, rawSpec, template] = await Promise.all([
    renderEntities(options),
    readFile(options.input, 'utf8'),
    readFile(path.join(options.templatesDir, 'entity.md'), 'utf8'),
  ]);
  const { info, components } = SpecSchema.parse(load(rawSpec));
  const { schemas } = components;
  const sources = new Map(entities.map((file) => [file.fileName, file.content]));
  const sourceOf = (name: string): string | undefined =>
    sources.get(`${toKebabCase(name)}.entity.ts`);
  const documented = new Set(Object.keys(schemas).filter((name) => sourceOf(name) !== undefined));

  return [...documented].map((name) => {
    const schema = ObjectSchema.parse(schemas[name]);
    const { baseClass, fields, methods } = readClass(sourceOf(name) ?? '');
    const properties = Object.entries(schema.properties);

    const values: Record<string, string> = {
      frontmatter: dump(schemas[name], { lineWidth: -1, noRefs: true }).trim(),
      name,
      slug: toKebabCase(name),
      version: info.version,
      description: schema.description ?? `Data of the \`${name}\` entity.`,
      classSummary:
        `The class \`${toClassName(name)}\` extends \`${baseClass}\` and inherits its fields and methods. ` +
        'Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. ' +
        'Only what the class adds is listed here.',
      apiProperties: toTable(
        ['Property', 'Type', 'Required', 'Possible values', 'Example', 'Description'],
        properties.map(([key, property]) => {
          const target = resolve(property, schemas);
          return [
            toCode(key),
            describeType(property, documented),
            schema.required.includes(key) ? 'Yes' : 'No',
            documented.has(referenceName(property) ?? '')
              ? `See ${describeType(property, documented)}`
              : describeValues(target),
            target.example === undefined ? '' : toCode(JSON.stringify(target.example)),
            target.description ?? '',
          ];
        }),
      ),
      entityFields: toTable(
        ['Field', 'TypeScript type', 'Required'],
        fields.map((field) => [
          toCode(field.name),
          toCode(field.type),
          field.isRequired ? 'Yes' : 'No',
        ]),
      ),
      methods: toTable(
        ['Method', 'Arguments', 'Returns', 'Description'],
        methods.map((method) => [
          toCode(method.name),
          toCode(method.parameters),
          toCode(method.returnType),
          METHOD_DESCRIPTIONS[method.name] ?? '',
        ]),
      ),
      rules:
        properties
          .filter(([, property]) => property.readOnly)
          .map(([key]) => `- **\`${key}\`:** Read-only. Clients cannot set it.`)
          .join('\n') || 'None defined in `openapi.yaml`.',
    };

    const content = template.replace(/\{\{(\w+)\}\}/g, (_match, key: string) => {
      const value = values[key];
      if (value === undefined) throw new Error(`Unknown placeholder in entity.md: ${key}`);
      return value;
    });
    return { fileName: `${toKebabCase(name)}.entity.md`, content };
  });
}

export async function generateEntityMarkdown(options: IGenerateOptions): Promise<string[]> {
  const files = await renderEntityMarkdown(options);
  await mkdir(options.outputDir, { recursive: true });
  await Promise.all(
    files.map((file) => writeFile(path.join(options.outputDir, file.fileName), file.content)),
  );
  return files.map((file) => file.fileName);
}
