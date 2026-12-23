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
  await writeFile(
    path.join(docsRoot, 'repository/README.md'),
    '# Repository\n\nSee [notes](nested/notes.md).\n',
  );
  await writeFile(
    path.join(docsRoot, 'repository/nested/notes.md'),
    '# Notes\n\n| A | B |\n| - | - |\n| 1 | 2 |\n',
  );
  await writeFile(
    path.join(docsRoot, 'entities/contact.entity.md'),
    [
      '---',
      'type: object',
      'description: A contact person',
      'x-area: Customers',
      'required:',
      '  - id',
      'properties:',
      '  id:',
      '    type: string',
      '---',
      '',
      '# Contact',
      '',
      'Contact details.',
      '',
    ].join('\n'),
  );
  await writeFile(
    path.join(docsRoot, 'repository/nested/rule.md'),
    '---\n\nIntro paragraph.\n\n---\n\nBody text.\n',
  );
  await writeFile(path.join(docsRoot, 'business-model-report.md'), '# Business model');

  const app = express();
  app.get('/docs/swagger', (_request, response) => response.send('Swagger UI'));
  hostMarkdownDocs(app, docsRoot);
  // The web application answers every other page.
  app.use((_request, response) => response.send('Web application'));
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

  it('renders the repository README as HTML below /docs/repository', async () => {
    const response = await get('/docs/repository/README.md');

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('text/html');
    const html = await response.text();
    expect(html).toContain('<h1 id="repository">Repository</h1>');
    expect(html).toContain('<a href="nested/notes.md">notes</a>');
    expect(html).toContain('<a href="?raw=1">Raw</a>');
  });

  it('serves raw Markdown as plain text when ?raw=1 is passed', async () => {
    const response = await get('/docs/repository/README.md?raw=1');

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('text/plain');
    await expect(response.text()).resolves.toBe('# Repository\n\nSee [notes](nested/notes.md).\n');
  });

  it('renders nested repository Markdown with tables as HTML', async () => {
    const response = await get('/docs/repository/nested/notes.md');

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('text/html');
    const html = await response.text();
    expect(html).toContain('<h1 id="notes">Notes</h1>');
    expect(html).toContain('<table>');
  });

  it('gives every heading an id for links, starting again on each page', async () => {
    const markdown = '## Use `npm`\n\n## Use npm\n';
    await writeFile(path.join(docsRoot, 'sections.md'), markdown);
    for (let visit = 0; visit < 2; visit += 1) {
      const html = await (await get('/docs/sections.md')).text();
      expect(html).toContain('<h2 id="use-npm">Use <code>npm</code></h2>');
      expect(html).toContain('<h2 id="use-npm-1">Use npm</h2>');
    }
  });

  it.each(['/docs/repository', '/docs/repository/'])('lists the files of %s', async (address) => {
    const response = await get(address);

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('text/html');
    const page = await response.text();
    expect(page).toContain('<a href="README.md">README.md</a>');
    expect(page).toContain('<a href="nested/">nested/</a>');
  });

  it.each(['/docs/unknown', '/docs/repository/unknown.md', '/docs/..%2F..%2F', '/docs/%'])(
    'does not open the web application at %s',
    async (address) => {
      const response = await get(address);

      expect(response.status).toBe(404);
      await expect(response.text()).resolves.toContain('does not exist');
    },
  );

  it('leaves the Swagger UI route available', async () => {
    const response = await get('/docs/swagger');

    expect(response.status).toBe(200);
    await expect(response.text()).resolves.toBe('Swagger UI');
  });

  it('renders generated entity Markdown as HTML without its YAML frontmatter', async () => {
    const response = await get('/docs/entities/contact.entity.md');

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('text/html');
    const html = await response.text();
    expect(html).toContain('<h1 id="contact">Contact</h1>');
    expect(html).toContain('<p>Contact details.</p>');
    expect(html).not.toContain('x-area');
    expect(html).not.toContain('type: object');
  });

  it('keeps YAML frontmatter when ?raw=1 is passed', async () => {
    const response = await get('/docs/entities/contact.entity.md?raw=1');

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('text/plain');
    await expect(response.text()).resolves.toContain('x-area: Customers');
  });

  it('keeps a leading horizontal rule when it is not YAML frontmatter', async () => {
    const response = await get('/docs/repository/nested/rule.md');

    expect(response.status).toBe(200);
    const html = await response.text();
    expect(html).toContain('<hr>');
    expect(html).toContain('Intro paragraph.');
  });

  it('renders generated report Markdown as HTML', async () => {
    const response = await get('/docs/business-model-report.md');

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('text/html');
    await expect(response.text()).resolves.toContain('<h1 id="business-model">Business model</h1>');
  });
});
