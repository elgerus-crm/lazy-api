import type { Dirent } from 'node:fs';
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

import express from 'express';
import { load } from 'js-yaml';
import { Marked } from 'marked';
import type { Express } from 'express';

import { createSlugger, toPlainText } from './heading-slugs.ts';

const ESCAPED: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

const PAGE_STYLES = `
:root {
  color-scheme: light dark;
  --bg: #ffffff;
  --panel: #f5f7fa;
  --border: #d8dee6;
  --text: #1b222c;
  --muted: #5a6575;
  --link: #1f5fd6;
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #0a0d12;
    --panel: #151922;
    --border: #29313d;
    --text: #edf1f7;
    --muted: #8f99a8;
    --link: #82aaff;
  }
}
body {
  margin: 0;
  background: var(--bg);
  color: var(--text);
  font-family: Inter, ui-sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  line-height: 1.6;
}
header {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 1.25rem;
  align-items: center;
  padding: 0.75rem 1.5rem;
  border-bottom: 1px solid var(--border);
  background: var(--panel);
  font-size: 0.9rem;
}
header strong {
  margin-right: auto;
  color: var(--muted);
  font-weight: 600;
}
main {
  max-width: 60rem;
  margin: 0 auto;
  padding: 1.5rem;
}
a {
  color: var(--link);
}
h1, h2, h3, h4 {
  line-height: 1.25;
}
h1, h2 {
  padding-bottom: 0.25em;
  border-bottom: 1px solid var(--border);
}
pre {
  overflow-x: auto;
  padding: 0.875rem 1rem;
  border: 1px solid var(--border);
  border-radius: 0.5rem;
  background: var(--panel);
}
code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.9em;
}
:not(pre) > code {
  padding: 0.15em 0.35em;
  border-radius: 0.25rem;
  background: var(--panel);
}
blockquote {
  margin: 1rem 0;
  padding: 0.25rem 1rem;
  border-left: 4px solid var(--border);
  color: var(--muted);
}
table {
  width: 100%;
  border-collapse: collapse;
  margin: 1rem 0;
}
th, td {
  padding: 0.45rem 0.7rem;
  border: 1px solid var(--border);
  text-align: left;
}
th {
  background: var(--panel);
}
`.trim();

function escapeHtml(text: string): string {
  return text.replace(/[&<>"]/g, (character) => ESCAPED[character] ?? character);
}

/** Resolves a request path inside `root`, returning undefined on invalid or escaping paths. */
function resolveInsideRoot(root: string, address: string): string | undefined {
  try {
    const resolved = path.resolve(root, `.${decodeURIComponent(address)}`);
    if (resolved !== root && !resolved.startsWith(`${root}${path.sep}`)) return undefined;
    return resolved;
  } catch {
    return undefined;
  }
}

/** Returns undefined if the address is not a folder in `root`. */
async function readFolder(root: string, address: string): Promise<Dirent[] | undefined> {
  const folder = resolveInsideRoot(root, address);
  if (folder === undefined) return undefined;
  try {
    const entries = await readdir(folder, { withFileTypes: true });
    return entries.filter(({ name }) => !name.startsWith('.'));
  } catch {
    return undefined;
  }
}

/** Returns the UTF-8 contents if the address points to a regular file in `root`. */
async function readDocument(root: string, address: string): Promise<string | undefined> {
  const file = resolveInsideRoot(root, address);
  if (file === undefined) return undefined;
  try {
    const info = await stat(file);
    if (!info.isFile()) return undefined;
    return await readFile(file, 'utf8');
  } catch {
    return undefined;
  }
}

function renderPage(title: string, nav: string, body: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>${PAGE_STYLES}</style>
</head>
<body>
<header><strong>${escapeHtml(title)}</strong>${nav}</header>
<main>${body}</main>
</body>
</html>`;
}

function renderFolder(title: string, entries: readonly Dirent[]): string {
  const names = entries.map((entry) => (entry.isDirectory() ? `${entry.name}/` : entry.name));
  const links = ['../', ...names.sort()].map(
    (name) =>
      `<li><a href="${name.split('/').map(encodeURIComponent).join('/')}">${escapeHtml(name)}</a></li>`,
  );
  return renderPage(title, '', `<h1>${escapeHtml(title)}</h1><ul>${links.join('')}</ul>`);
}

const FRONTMATTER = /^\uFEFF?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/;

/** Removes a leading YAML frontmatter block so it is not rendered as page content. */
function stripFrontmatter(markdown: string): string {
  const match = FRONTMATTER.exec(markdown);
  if (match === null) return markdown;
  try {
    const parsed = load(match[1] ?? '');
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return markdown;
  } catch {
    return markdown;
  }
  return markdown.slice(match[0].length);
}

function renderMarkdown(title: string, markdown: string): string {
  const slug = createSlugger();
  const marked = new Marked({
    gfm: true,
    renderer: {
      // Links to a section need an id, which headings do not get by default.
      heading({ tokens, depth }): string {
        const id = escapeHtml(slug(toPlainText(tokens)));
        return `<h${depth} id="${id}">${this.parser.parseInline(tokens)}</h${depth}>\n`;
      },
    },
  });
  const body = marked.parse(stripFrontmatter(markdown), { async: false });
  const nav = `<a href="./">Folder</a><a href="?raw=1">Raw</a>`;
  return renderPage(title, nav, body);
}

/**
 * Serves the folder `docs` below `/docs`, and redirects `/docs` to the copy of the repository README.
 * Markdown files are rendered as HTML (pass `?raw=1` for plain text). A folder shows a list of its
 * files. Add other pages below `/docs`, such as Swagger UI, before this.
 */
export function hostMarkdownDocs(app: Express, docsRoot: string): void {
  const root = path.resolve(docsRoot);
  app.get('/docs', (_request, response) => {
    response.redirect('/docs/repository/README.md');
  });
  app.use('/docs', async (request, response, next) => {
    if (
      (request.method !== 'GET' && request.method !== 'HEAD') ||
      path.extname(request.path).toLowerCase() !== '.md'
    ) {
      next();
      return;
    }
    const markdown = await readDocument(root, request.path);
    if (markdown === undefined) {
      next();
      return;
    }
    if (request.query.raw === '1') {
      response.type('text/plain; charset=utf-8').send(markdown);
      return;
    }
    response
      .type('text/html; charset=utf-8')
      .send(renderMarkdown(`${request.baseUrl}${request.path}`, markdown));
  });
  app.use('/docs', express.static(root), async (request, response) => {
    const entries = await readFolder(root, request.path);
    // WHY: without an answer here, the web application would open instead.
    if (entries === undefined) {
      response.status(404).type('text').send('This page does not exist in the documentation.');
      return;
    }
    response.send(renderFolder(`${request.baseUrl}${request.path}`, entries));
  });
}
