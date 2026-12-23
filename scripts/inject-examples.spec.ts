import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, describe, expect, test } from '@jest/globals';
import { load } from 'js-yaml';

import { generateExampleOpenApi } from './inject-examples.ts';

const OPEN_API = `openapi: 3.0.3
paths:
  /api/v1/view/{viewId}:
    get:
      responses:
        '200':
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/UiView'
  /api/v1/accounts:
    get:
      responses:
        '200':
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Accounts'
        '400':
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Error'
    post:
      requestBody:
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/Account'
components:
  schemas:
    UiView:
      type: object
    Error:
      type: object
    Accounts:
      type: array
      items:
        $ref: '#/components/schemas/Account'
    Account:
      type: object
`;

const testDirectories: string[] = [];

function asRecord(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error('Expected an object');
  }
  return value as Record<string, unknown>;
}

async function createTestRoot(): Promise<string> {
  const root = await mkdtemp(path.join(tmpdir(), 'lazy-api-examples-'));
  testDirectories.push(root);
  await writeFile(path.join(root, 'openapi.yaml'), OPEN_API);
  return root;
}

afterEach(async (): Promise<void> => {
  await Promise.all(
    testDirectories.splice(0).map((directory) => rm(directory, { recursive: true, force: true })),
  );
});

describe('generateExampleOpenApi', (): void => {
  test('copies the OpenAPI file when the examples directory is missing', async (): Promise<void> => {
    const root = await createTestRoot();

    await generateExampleOpenApi(root);

    await expect(readFile(path.join(root, 'example.open.api.yaml'), 'utf8')).resolves.toBe(
      OPEN_API,
    );
  });

  test('copies the OpenAPI file when the examples directory is empty', async (): Promise<void> => {
    const root = await createTestRoot();
    await mkdir(path.join(root, 'examples'));

    await generateExampleOpenApi(root);

    await expect(readFile(path.join(root, 'example.open.api.yaml'), 'utf8')).resolves.toBe(
      OPEN_API,
    );
  });

  test('injects the first object item and a complete array', async (): Promise<void> => {
    const root = await createTestRoot();
    const examplesDirectory = path.join(root, 'examples');
    await mkdir(examplesDirectory);
    await writeFile(
      path.join(examplesDirectory, 'view.json'),
      JSON.stringify([{ id: 'view-1' }, { id: 'view-2' }]),
    );
    await writeFile(
      path.join(examplesDirectory, 'accounts.json'),
      JSON.stringify([{ id: 'account-1' }, { id: 'account-2' }]),
    );

    await generateExampleOpenApi(root);

    const document = asRecord(
      load(await readFile(path.join(root, 'example.open.api.yaml'), 'utf8')),
    );
    const paths = asRecord(document.paths);
    const viewPath = asRecord(paths['/api/v1/view/{viewId}']);
    const viewGet = asRecord(viewPath.get);
    const viewResponses = asRecord(viewGet.responses);
    const viewResponse = asRecord(viewResponses['200']);
    const viewContent = asRecord(viewResponse.content);
    const viewMediaType = asRecord(viewContent['application/json']);

    const accountsPath = asRecord(paths['/api/v1/accounts']);
    const accountsGet = asRecord(accountsPath.get);
    const accountsResponses = asRecord(accountsGet.responses);
    const accountsResponse = asRecord(accountsResponses['200']);
    const accountsContent = asRecord(accountsResponse.content);
    const accountsMediaType = asRecord(accountsContent['application/json']);

    expect(viewMediaType.example).toEqual({ id: 'view-1' });
    expect(accountsMediaType.example).toEqual([{ id: 'account-1' }, { id: 'account-2' }]);
    expect(accountsPath.post).toMatchObject({
      requestBody: { content: { 'application/json': { example: { id: 'account-1' } } } },
    });
    expect(accountsResponses['400']).toEqual({
      content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
    });
  });
});
