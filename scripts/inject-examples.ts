import { copyFile, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { dump, load } from 'js-yaml';
import { z } from 'zod';

interface ISchemaInfo {
  isArray: boolean;
  schemaName?: string;
}

interface IExampleFile {
  data: unknown[];
}

const EXAMPLES_DIRECTORY = 'examples';
const OPEN_API_FILE = 'openapi.yaml';
const OUTPUT_FILE = 'example.open.api.yaml';
const JSON_MEDIA_TYPE = 'application/json';
const HTTP_METHODS = ['get', 'post', 'put', 'patch', 'delete', 'options', 'head'] as const;

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}

function normalizeName(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[^A-Za-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
}

function getReferenceName(reference: string): string | undefined {
  const prefix = '#/components/schemas/';
  if (!reference.startsWith(prefix)) {
    return undefined;
  }
  return reference.slice(prefix.length).split('/').pop();
}

function resolveReference(
  document: Record<string, unknown>,
  reference: string,
): Record<string, unknown> | undefined {
  if (!reference.startsWith('#/')) {
    return undefined;
  }

  let value: unknown = document;
  for (const segment of reference.slice(2).split('/')) {
    const record = asRecord(value);
    value = record?.[segment];
  }
  return asRecord(value);
}

function inspectSchema(
  document: Record<string, unknown>,
  schemaValue: unknown,
): ISchemaInfo | undefined {
  const schema = asRecord(schemaValue);
  if (schema === undefined) {
    return undefined;
  }

  const reference = schema['$ref'];
  if (typeof reference === 'string') {
    const schemaName = getReferenceName(reference);
    const resolved = resolveReference(document, reference);
    if (resolved === undefined) {
      return { isArray: false, schemaName };
    }
    const resolvedInfo = inspectSchema(document, resolved);
    return {
      isArray: resolvedInfo?.isArray ?? false,
      schemaName,
    };
  }

  if (schema.type === 'array') {
    const itemInfo = inspectSchema(document, schema.items);
    return {
      isArray: true,
      schemaName: itemInfo?.schemaName,
    };
  }

  return { isArray: false };
}

function getPathEntityName(pathName: string): string | undefined {
  const segments = pathName.split('/').filter((segment) => segment.length > 0);
  return segments.findLast((segment) => !segment.startsWith('{'));
}

function getExampleCandidates(pathName: string, schemaName?: string): string[] {
  // WHY: one path can use several schemas, such as Error, so its name only helps without a schema.
  if (schemaName === undefined) {
    const pathEntityName = getPathEntityName(pathName);
    return pathEntityName === undefined ? [] : [normalizeName(pathEntityName)];
  }

  const name = normalizeName(schemaName);
  if (name.startsWith('ui-')) {
    return [name, name.slice(3)];
  }
  return [name, name.endsWith('s') ? name.slice(0, -1) : `${name}s`];
}

function getExampleData(
  pathName: string,
  schemaInfo: ISchemaInfo,
  examples: Map<string, IExampleFile>,
): unknown {
  const candidates = getExampleCandidates(pathName, schemaInfo.schemaName);
  const exampleFile = candidates
    .map((candidate) => examples.get(candidate))
    .find((example) => example !== undefined);
  if (exampleFile === undefined) {
    return undefined;
  }

  if (schemaInfo.isArray) {
    return exampleFile.data;
  }
  return exampleFile.data[0];
}

function injectContent(
  document: Record<string, unknown>,
  pathName: string,
  contentValue: unknown,
  examples: Map<string, IExampleFile>,
): void {
  const content = asRecord(contentValue);
  const mediaType = asRecord(content?.[JSON_MEDIA_TYPE]);
  const schemaInfo = inspectSchema(document, mediaType?.schema);
  if (mediaType === undefined || schemaInfo === undefined) {
    return;
  }

  const example = getExampleData(pathName, schemaInfo, examples);
  if (example !== undefined) {
    mediaType.example = example;
  }
}

function injectOperation(
  document: Record<string, unknown>,
  pathName: string,
  operationValue: unknown,
  examples: Map<string, IExampleFile>,
): void {
  const operation = asRecord(operationValue);
  if (operation === undefined) {
    return;
  }

  const requestBody = asRecord(operation.requestBody);
  const requestContent = asRecord(requestBody?.content);
  injectContent(document, pathName, requestContent, examples);

  const responses = asRecord(operation.responses);
  if (responses === undefined) {
    return;
  }
  for (const responseValue of Object.values(responses)) {
    const response = asRecord(responseValue);
    const responseContent = asRecord(response?.content);
    injectContent(document, pathName, responseContent, examples);
  }
}

function injectExamples(
  document: Record<string, unknown>,
  examples: Map<string, IExampleFile>,
): void {
  const paths = asRecord(document.paths);
  if (paths === undefined) {
    return;
  }

  for (const [pathName, pathValue] of Object.entries(paths)) {
    const pathItem = asRecord(pathValue);
    if (pathItem === undefined) {
      continue;
    }
    for (const method of HTTP_METHODS) {
      injectOperation(document, pathName, pathItem[method], examples);
    }
  }
}

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return typeof error === 'object' && error !== null && 'code' in error;
}

async function readExampleFiles(
  examplesDirectory: string,
): Promise<Map<string, IExampleFile> | undefined> {
  let entries;
  try {
    entries = await readdir(examplesDirectory, { withFileTypes: true });
  } catch (error) {
    if (isNodeError(error) && error.code === 'ENOENT') {
      return undefined;
    }
    throw error;
  }

  const jsonFiles = entries.filter(
    (entry) => entry.isFile() && path.extname(entry.name).toLowerCase() === '.json',
  );
  if (jsonFiles.length === 0) {
    return undefined;
  }

  const examples = new Map<string, IExampleFile>();
  for (const file of jsonFiles) {
    const raw = await readFile(path.join(examplesDirectory, file.name), 'utf8');
    const parsed = z.array(z.unknown()).safeParse(JSON.parse(raw) as unknown);
    if (!parsed.success) {
      throw new Error(`${file.name} must contain a JSON array`);
    }
    examples.set(normalizeName(path.basename(file.name, '.json')), { data: parsed.data });
  }
  return examples;
}

export async function generateExampleOpenApi(rootDirectory: string): Promise<void> {
  const openApiPath = path.join(rootDirectory, OPEN_API_FILE);
  const outputPath = path.join(rootDirectory, OUTPUT_FILE);
  const examples = await readExampleFiles(path.join(rootDirectory, EXAMPLES_DIRECTORY));

  if (examples === undefined || examples.size === 0) {
    await copyFile(openApiPath, outputPath);
    return;
  }

  const parsedDocument = load(await readFile(openApiPath, 'utf8'));
  const document = asRecord(parsedDocument);
  if (document === undefined) {
    throw new Error(`${OPEN_API_FILE} must contain a YAML object`);
  }

  injectExamples(document, examples);
  await writeFile(outputPath, dump(document, { lineWidth: -1, noRefs: true }));
}

const rootDirectory = path.resolve(import.meta.dirname, '..');
if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await generateExampleOpenApi(rootDirectory);
}
