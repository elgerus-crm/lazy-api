import { cp, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';
import ts from 'typescript';

import {
  EXCLUDED_ENTITIES,
  generateEntities,
  renderEntities,
  rewriteReferences,
  toKebabCase,
} from './entity-generator.ts';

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

describe('generateEntities', () => {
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
    expect(user).toContain('extends BusinessModelItemEntityMetadata<UserAttributeName> {}');
    expect(user).toContain("kind: 'Address' | 'User';");
    expect(user).toContain('nick: string | null;');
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
    expect(user).toContain('status: Status;');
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
      /export interface IAccount extends BusinessModelItemEntityMetadata<AccountAttributeName> \{\s*email: string;\s*\}/,
    );
    expect(account).toMatch(
      /export class AccountEntity extends BusinessModelItemEntityMetadata<AccountAttributeName> \{\s*\}/,
    );
    await writeFile(
      path.join(outputDir, 'usage.ts'),
      "import { AccountEntity, type IAccount } from './account.entity.js';\n" +
        'export const create = (data: IAccount): AccountEntity => new AccountEntity(data);',
    );
    expect(compile(outputDir, [...files, 'usage.ts'])).toEqual([]);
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

describe('src/generated', () => {
  it('is up to date with openapi.yaml', async () => {
    const files = await renderEntities({
      input: path.join(root, 'openapi.yaml'),
      templatesDir,
      excludedEntities: EXCLUDED_ENTITIES,
    });
    const generatedDir = path.join(root, 'src/generated');
    expect((await readdir(generatedDir)).sort()).toEqual(files.map((file) => file.fileName).sort());
    for (const file of files) {
      expect(await readFile(path.join(generatedDir, file.fileName), 'utf8')).toBe(file.content);
    }
  });
});
