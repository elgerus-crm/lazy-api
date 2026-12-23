import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';

import { EXCLUDED_ENTITIES } from './entity-generator.ts';
import { generateEntityMarkdown, readClass, renderEntityMarkdown } from './entity-markdown.ts';
import { MODELS } from './models.ts';

const root = process.cwd();
const templatesDir = path.join(root, 'templates');
const spec = {
  openapi: '3.0.3',
  info: { title: 'Test', version: '2.0.0' },
  paths: {},
  components: {
    schemas: {
      Account: {
        type: 'object',
        description: 'Customer account',
        required: ['id', 'status'],
        properties: {
          id: { type: 'string', readOnly: true, example: 'acc_1' },
          status: { $ref: '#/components/schemas/Status' },
          country: { type: 'string', minLength: 2, maxLength: 2, description: 'a|b' },
          name: { type: 'string', minLength: 1 },
          email: { type: 'string', format: 'email' },
          phone: { type: 'string', nullable: true },
          seats: { type: 'integer', minimum: 0 },
          homes: { type: 'array', items: { $ref: '#/components/schemas/Address' } },
        },
      },
      Status: { type: 'string', enum: ['active', 'closed'] },
      Hidden: { type: 'object', properties: { secret: { type: 'string' } } },
      Address: { type: 'object', properties: { street: { type: 'string' } } },
    },
  },
};

let workDir: string;
let input: string;

beforeEach(async () => {
  workDir = await mkdtemp(path.join(tmpdir(), 'entity-markdown-'));
  input = path.join(workDir, 'openapi.json');
  await writeFile(input, JSON.stringify(spec));
});

afterEach(async () => {
  await rm(workDir, { recursive: true, force: true });
});

describe('readClass', () => {
  it('reads the base class, fields and methods', () => {
    const source =
      'class A extends B<C> { x?: string | null; constructor(d: I) {} toJSON(): I { return {}; } }';
    expect(readClass(source)).toEqual({
      baseClass: 'B<C>',
      fields: [{ name: 'x', type: 'string | null', isRequired: false }],
      methods: [
        { name: 'constructor', parameters: 'd: I', returnType: '' },
        { name: 'toJSON', parameters: '', returnType: 'I' },
      ],
    });
  });
});

describe('generateEntityMarkdown', () => {
  it('documents each object schema and its class', async () => {
    const files = await generateEntityMarkdown({
      input,
      outputDir: workDir,
      templatesDir,
      excludedEntities: ['Hidden'],
    });
    expect(files).toEqual(['account.entity.md', 'address.entity.md']);

    const account = await readFile(path.join(workDir, 'account.entity.md'), 'utf8');
    for (const line of [
      '# Account Entity Documentation',
      '| `id` | `string` | Yes | Any | `"acc_1"` | - |',
      '| `status` | `Status` | Yes | `active`, `closed` | - | - |',
      '| `country` | `string` | No | exactly 2 characters | - | a\\|b |',
      '| `name` | `string` | No | 1 or more characters | - | - |',
      '| `email` | `string` (email) | No | Valid email | - | - |',
      '| `phone` | `string` | No | can be `null` | - | - |',
      '| `seats` | `integer` | No | 0 or more | - | - |',
      '| `homes` | array of [Address](address.entity.md) | No | Any | - | - |',
      'The class `BusinessModelAccountEntity` extends `BusinessModelItemEntityMetadata<AccountAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.',
      '- **`id`:** Read-only. Clients cannot set it.',
    ]) {
      expect(account.split('\n')).toContain(line);
    }
    expect(account).not.toContain('{{');
  });
});

describe('generated documentation', () => {
  it.each(MODELS)('$docs is up to date with $input', async ({ input, docs }) => {
    const files = await renderEntityMarkdown({
      input: path.join(root, input),
      templatesDir,
      excludedEntities: EXCLUDED_ENTITIES,
    });
    for (const file of files) {
      const saved = await readFile(path.join(root, docs, file.fileName), 'utf8');
      expect(saved).toBe(file.content);
    }
  });
});
