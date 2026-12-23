import { cp, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';
import ts from 'typescript';

import { toSnakeCase } from '../src/model/metadata/general/entity-type.ts';
import { BusinessModelItemEntityMetadata } from '../src/model/metadata/model/business.model.item.metadata.ts';

import {
  EXCLUDED_ENTITIES,
  findBaseMismatches,
  formatMismatches,
  generateEntities,
  INHERITED_FIELDS,
  renderEntities,
  rewriteReferences,
  toClassName,
  toKebabCase,
} from './entity-generator.ts';
import { MODELS } from './models.ts';

const root = process.cwd();
const templatesDir = path.join(root, 'templates');
const ref = (name: string): object => ({ $ref: `#/components/schemas/${name}` });

const schemas = {
  Status: { type: 'string', enum: ['Address', 'off'] },
  Address: {
    type: 'object',
    description: 'Closes */ a comment',
    required: ['street'],
    properties: { street: { type: 'string' }, 'zip-code': { type: 'string' } },
  },
  User: {
    type: 'object',
    required: ['home', 'extra'],
    properties: {
      home: ref('Address'),
      others: { type: 'array', items: ref('Address') },
      status: ref('Status'),
      kind: { type: 'string', enum: ['Address', 'User'] },
      parent: ref('User'),
      nick: { type: 'string', nullable: true },
      nested: { type: 'object', properties: { Address: ref('Address') } },
      extra: { type: 'object', additionalProperties: true },
    },
  },
  Admin: { allOf: [ref('User'), { type: 'object', properties: { level: { type: 'integer' } } }] },
  Open: {
    type: 'object',
    required: ['count'],
    properties: { count: { type: 'integer' } },
    additionalProperties: { type: 'string' },
  },
};

let workDir: string;
let input: string;
let outputDir: string;

async function writeSpec(specSchemas: object): Promise<void> {
  const spec = {
    openapi: '3.0.3',
    info: { title: 'Test', version: '1' },
    paths: {},
    components: { schemas: specSchemas },
  };
  await writeFile(input, JSON.stringify(spec));
}

function compile(directory: string, files: string[]): string[] {
  const program = ts.createProgram(
    files.map((file) => path.join(directory, file)),
    {
      strict: true,
      noEmit: true,
      target: ts.ScriptTarget.ES2023,
      module: ts.ModuleKind.NodeNext,
      moduleResolution: ts.ModuleResolutionKind.NodeNext,
      verbatimModuleSyntax: true,
      allowImportingTsExtensions: true,
      types: [],
      paths: {
        '@api/model/metadata/*.ts': [path.join(workDir, 'model/metadata/*.ts')],
        '@api/model/metadata/*': [path.join(workDir, 'model/metadata/*')],
        '@api/model/entity/*.ts': [path.join(workDir, 'generated/*.ts')],
      },
    },
  );
  return ts
    .getPreEmitDiagnostics(program)
    .map((diagnostic) => ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n'));
}

beforeEach(async () => {
  workDir = await mkdtemp(path.join(tmpdir(), 'entity-generator-'));
  input = path.join(workDir, 'openapi.json');
  outputDir = path.join(workDir, 'generated');
  await writeFile(path.join(workDir, 'package.json'), '{"type":"module"}');
  // Generated entities import the hand-written model through its alias.
  for (const folder of ['model', 'services']) {
    await cp(path.join(root, 'src', folder), path.join(workDir, folder), { recursive: true });
  }
});

afterEach(async () => {
  await rm(workDir, { recursive: true, force: true });
});

describe('toKebabCase', () => {
  it.each([
    ['Error', 'error'],
    ['UserAccount', 'user-account'],
    ['HTTPError', 'http-error'],
    ['User_Id2', 'user-id2'],
  ])('converts %s to %s', (name, expected) => {
    expect(toKebabCase(name)).toBe(expected);
  });
});

describe('toSnakeCase', () => {
  it('converts a schema name to an entity type', () => {
    expect(toSnakeCase('UiViewItem')).toBe('ui_view_item');
  });
});

describe('toClassName', () => {
  it.each([
    ['Account', 'BusinessModelAccountEntity'],
    ['BusinessModelObject', 'BusinessModelObjectEntity'],
  ])('names the class of %s %s', (name, expected) => {
    expect(toClassName(name)).toBe(expected);
  });
});

describe('rewriteReferences', () => {
  it('prefixes interfaces only where they are used as types', () => {
    const result = rewriteReferences(
      '{ /** User */ User: User[]; kind: "User"; status: Status }',
      new Set(['User', 'Status']),
      new Set(['User']),
    );
    expect(result.type).toBe('{ /** User */ User: IUser[]; kind: "User"; status: Status }');
    expect([...result.references]).toEqual(['User', 'Status']);
  });
});

describe('findBaseMismatches', () => {
  const matching = [
    { name: 'id', value: 'string', isRequired: true },
    { name: 'name', value: 'string', isRequired: true },
    { name: 'entityType', value: 'string', isRequired: true },
    { name: 'attributes', value: 'Record<string, unknown>', isRequired: true },
  ];

  it('accepts a schema that matches the base class', () => {
    expect(findBaseMismatches([{ name: 'Good', fields: matching }])).toEqual([]);
  });

  it('reports missing, optional and wrongly typed fields once per problem', () => {
    const id = { name: 'id', value: 'string', isRequired: true };
    const wrongName = { name: 'name', value: 'string | null', isRequired: true };
    const optionalType = { name: 'entityType', value: 'string', isRequired: false };
    const mismatches = findBaseMismatches([
      { name: 'First', fields: [id, wrongName] },
      { name: 'Second', fields: [...matching.slice(0, 2), optionalType] },
    ]);

    expect(formatMismatches(mismatches).split('\n').slice(1)).toEqual([
      '  name is not of type string in: First',
      '  entityType is missing in: First',
      '  entityType is optional in: Second',
      '  attributes is missing in: First, Second',
    ]);
  });

  it('names the base class of each schema', () => {
    const mismatches = findBaseMismatches([
      { name: 'UiPanel', fields: matching.slice(1) },
      { name: 'Unit', fields: matching.slice(1) },
    ]);
    expect(formatMismatches(mismatches)).toBe(
      [
        'Warning: openapi.yaml does not match UiEntity',
        '  id is missing in: UiPanel',
        'Warning: openapi.yaml does not match BusinessModelItemEntityMetadata',
        '  id is missing in: Unit',
      ].join('\n'),
    );
  });

  it('checks an optional inherited field only when the schema has it', () => {
    const uiLabel = { name: 'uiLabel', value: 'number', isRequired: false };
    expect(findBaseMismatches([{ name: 'Label', fields: [...matching, uiLabel] }])).toEqual([
      {
        baseClass: 'BusinessModelItemEntityMetadata',
        field: 'uiLabel',
        problem: 'is not of type string in',
        schemas: ['Label'],
      },
    ]);
  });

  it('knows every field of the base class', () => {
    class ItemEntity extends BusinessModelItemEntityMetadata {
      override readonly entityType = 'item';
    }
    const item = new ItemEntity({ id: '1', name: 'Item', attributes: {} });
    expect(INHERITED_FIELDS.map((field) => field.name).sort()).toEqual(Object.keys(item).sort());
  });
});

describe('generateEntities', () => {
  it('reports mismatches of included object schemas and still generates', async () => {
    await writeSpec(schemas);
    const reported: string[] = [];
    const files = await generateEntities({
      input,
      outputDir,
      templatesDir,
      excludedEntities: ['Open'],
      onMismatches: (mismatches) => reported.push(...mismatches.flatMap((item) => item.schemas)),
    });
    expect([...new Set(reported)].sort()).toEqual(['Address', 'User']);
    expect(files).toContain('user.entity.ts');
  });

  it('writes strict-mode code for every schema', async () => {
    await writeSpec(schemas);
    const files = await generateEntities({ input, outputDir, templatesDir, excludedEntities: [] });

    expect([...files].sort()).toEqual([
      'address.entity.ts',
      'admin.type.ts',
      'index.ts',
      'open.entity.ts',
      'status.type.ts',
      'user.entity.ts',
    ]);
    expect(compile(outputDir, files)).toEqual([]);

    const user = await readFile(path.join(outputDir, 'user.entity.ts'), 'utf8');
    expect(user).toContain("import type { IAddress } from './address.entity.js';");
    expect(user).toContain('extends BusinessModelItemEntityMetadata<UserAttributeName> {');
    expect(user).toContain("kind?: 'Address' | 'User';");
    expect(user).toContain('nick?: string | null;');
    expect(user).not.toMatch(/\bany\b/);
  });

  it('writes enums as union types and references them by name', async () => {
    await writeSpec(schemas);
    await generateEntities({ input, outputDir, templatesDir, excludedEntities: [] });

    const status = await readFile(path.join(outputDir, 'status.type.ts'), 'utf8');
    expect(status).toContain("export type Status = 'Address' | 'off';");
    expect(status).not.toMatch(/class|interface|import|AttributeName/);

    const user = await readFile(path.join(outputDir, 'user.entity.ts'), 'utf8');
    expect(user).toContain("import type { Status } from './status.type.js';");
    expect(user).toContain('status?: Status;');
    expect(user).not.toContain('IStatus');
  });

  it('leaves excluded schemas out of the files and the index', async () => {
    await writeSpec(schemas);
    const files = await generateEntities({
      input,
      outputDir,
      templatesDir,
      excludedEntities: ['Open'],
    });
    expect(files).not.toContain('open.entity.ts');
    expect(await readFile(path.join(outputDir, 'index.ts'), 'utf8')).not.toContain('open.entity');
    expect(compile(outputDir, files)).toEqual([]);
  });

  it('defines the base attribute names without the attributes container', async () => {
    const properties = {
      id: { type: 'string' },
      name: { type: 'string' },
      attributes: { type: 'object', additionalProperties: true },
    };
    await writeSpec({ Entity: { type: 'object', properties } });
    const files = await generateEntities({ input, outputDir, templatesDir, excludedEntities: [] });

    const entity = await readFile(path.join(outputDir, 'entity.entity.ts'), 'utf8');
    expect(entity).toContain("export type EntityAttributeName = 'id' | 'name';");
    expect(entity).not.toContain('attributes:');
    expect(compile(outputDir, files)).toEqual([]);
  });

  it('extends the business model item without repeating what it inherits', async () => {
    const properties = {
      id: { type: 'string' },
      name: { type: 'string' },
      email: { type: 'string' },
    };
    await writeSpec({ Account: { type: 'object', properties } });
    const files = await generateEntities({ input, outputDir, templatesDir, excludedEntities: [] });

    const account = await readFile(path.join(outputDir, 'account.entity.ts'), 'utf8');
    expect(account).toContain("export type AccountAttributeName = EntityAttributeName | 'email';");
    expect(account).toMatch(
      /export interface IAccount extends BusinessModelItemEntityMetadata<AccountAttributeName> \{\s*email\?: string;\s*\}/,
    );
    expect(account).toMatch(
      /export class BusinessModelAccountEntity extends BusinessModelItemEntityMetadata<AccountAttributeName> \{\s*override readonly entityType = ACCOUNT;\s*\}/,
    );
    await writeFile(
      path.join(outputDir, 'usage.ts'),
      "import { BusinessModelAccountEntity, type IAccount } from './account.entity.js';\n" +
        'export const create = (data: IAccount): BusinessModelAccountEntity => new BusinessModelAccountEntity(data);',
    );
    expect(compile(outputDir, [...files, 'usage.ts'])).toEqual([]);
  });

  it('lets only UI schemas extend UiEntity', async () => {
    const schema = { type: 'object', properties: { size: { type: 'integer' } } };
    // UiEntity itself uses the generated UiEventType.
    const UiEventType = { type: 'string', enum: ['click'] };
    await writeSpec({ UiPanel: schema, Unit: schema, UiEventType });
    const files = await generateEntities({ input, outputDir, templatesDir, excludedEntities: [] });

    const panel = await readFile(path.join(outputDir, 'ui-panel.entity.ts'), 'utf8');
    expect(panel).toContain("export const UI_PANEL = 'ui_panel';");
    expect(panel).toContain('extends UiEntity<UiPanelAttributeName>');
    const unit = await readFile(path.join(outputDir, 'unit.entity.ts'), 'utf8');
    expect(unit).not.toContain('UiEntity');
    expect(compile(outputDir, files)).toEqual([]);
  });

  it('replaces stale output', async () => {
    await writeSpec(schemas);
    await generateEntities({ input, outputDir, templatesDir, excludedEntities: [] });
    await writeSpec({ Address: schemas.Address });
    await generateEntities({ input, outputDir, templatesDir, excludedEntities: [] });
    expect((await readdir(outputDir)).sort()).toEqual(['address.entity.ts', 'index.ts']);
  });

  it.each([
    ['has no schemas', '{"openapi":"3.0.3","info":{"title":"t","version":"1"},"paths":{}}'],
    ['cannot be parsed', '{ not: [valid'],
  ])('keeps existing output when the spec %s', async (_case, invalidSpec) => {
    await writeSpec(schemas);
    await generateEntities({ input, outputDir, templatesDir, excludedEntities: [] });
    const before = await readdir(outputDir);

    await writeFile(input, invalidSpec);
    await expect(
      generateEntities({ input, outputDir, templatesDir, excludedEntities: [] }),
    ).rejects.toThrow();
    expect(await readdir(outputDir)).toEqual(before);
  });
});

describe('openapi.yaml', () => {
  it('matches the base classes', async () => {
    const reported: string[] = [];
    await renderEntities({
      input: path.join(root, 'openapi.yaml'),
      templatesDir,
      excludedEntities: EXCLUDED_ENTITIES,
      onMismatches: (mismatches) => reported.push(formatMismatches(mismatches)),
    });
    expect(reported).toEqual([]);
  });

  it('describes the hand-written EntityMetadata', async () => {
    const files = await generateEntities({
      input: path.join(root, 'openapi.yaml'),
      outputDir,
      templatesDir,
      excludedEntities: ['Error'],
    });
    await writeFile(
      path.join(outputDir, 'usage.ts'),
      `import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
      import type { EntityMetadata } from '@api/model/metadata/model/entity.metadata.ts';
      import type { IEntityMetadata } from './entity-metadata.entity.js';
      type Written = Required<EntityData<EntityMetadata>>;
      type Described = Required<EntityData<IEntityMetadata>>;
      export const toDescribed = (data: Written): Described => data;
      export const toWritten = (data: Described): Written => data;
      export const sameFields: [keyof Written, keyof Described] extends [
        keyof Described,
        keyof Written,
      ]
        ? true
        : false = true;`,
    );
    expect(compile(outputDir, [...files, 'usage.ts'])).toEqual([]);
  });
});

describe('generated classes', () => {
  it.each(MODELS)('$entities is up to date with $input', async ({ input, entities }) => {
    const files = await renderEntities({
      input: path.join(root, input),
      templatesDir,
      excludedEntities: EXCLUDED_ENTITIES,
    });
    const generatedDir = path.join(root, entities);
    // Other data models have folders of their own.
    const saved = (await readdir(generatedDir)).filter((name) => name.endsWith('.ts'));
    expect(saved.sort()).toEqual(files.map((file) => file.fileName).sort());
    for (const file of files) {
      expect(await readFile(path.join(generatedDir, file.fileName), 'utf8')).toBe(file.content);
    }
  });
});
