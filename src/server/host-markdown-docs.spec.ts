import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';
import express from 'express';

import { hostMarkdownDocs } from './host-markdown-docs.ts';

let root: string;
let docsRoot: string;
let server: Server;

async function get(urlPath: string, redirect: RequestRedirect = 'follow'): Promise<Response> {
  const { port } = server.address() as AddressInfo;
  return fetch(`http://localhost:${port}${urlPath}`, { redirect });
}

beforeEach(async () => {
  root = await mkdtemp(path.join(tmpdir(), 'lazy-api-markdown-docs-'));
  docsRoot = path.join(root, 'docs');
  await mkdir(path.join(docsRoot, 'entities'), { recursive: true });
  await mkdir(path.join(docsRoot, 'repository/nested'), { recursive: true });
  await writeFile(path.join(docsRoot, 'repository/README.md'), '# Repository');
  await writeFile(path.join(docsRoot, 'repository/nested/notes.md'), '# Notes');
  await writeFile(path.join(docsRoot, 'entities/contact.entity.md'), '# Contact');
  await writeFile(path.join(docsRoot, 'business-model-report.md'), '# Business model');

  const app = express();
  hostMarkdownDocs(app, docsRoot);
  app.get('/docs/swagger', (_request, response) => response.send('Swagger UI'));
  await new Promise<void>((resolve) => {
    server = app.listen(0, () => resolve());
  });
});

afterEach(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  await rm(root, { recursive: true, force: true });
});

describe('hostMarkdownDocs', () => {
  it('redirects /docs to the repository README', async () => {
    const response = await get('/docs', 'manual');

    expect(response.status).toBe(302);
    expect(response.headers.get('location')).toBe('/docs/repository/README.md');
  });

  it('serves the repository README below /docs/repository', async () => {
    const response = await get('/docs/repository/README.md');

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('text/plain');
    await expect(response.text()).resolves.toBe('# Repository');
  });

  it('serves nested repository Markdown below /docs/repository', async () => {
    const response = await get('/docs/repository/nested/notes.md');

    expect(response.status).toBe(200);
    await expect(response.text()).resolves.toBe('# Notes');
  });

  it('leaves the Swagger UI route available', async () => {
    const response = await get('/docs/swagger');

    expect(response.status).toBe(200);
    await expect(response.text()).resolves.toBe('Swagger UI');
  });

  it('serves generated entity Markdown', async () => {
    const response = await get('/docs/entities/contact.entity.md');

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('text/markdown');
    await expect(response.text()).resolves.toBe('# Contact');
  });

  it('serves generated report Markdown', async () => {
    const response = await get('/docs/business-model-report.md');

    expect(response.status).toBe(200);
    await expect(response.text()).resolves.toBe('# Business model');
  });
});
