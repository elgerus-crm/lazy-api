import path from 'node:path';

import express from 'express';
import type { Express } from 'express';

/**
 * Serves the folder `docs` below `/docs`, and redirects `/docs` to the copy of the repository README.
 * Swagger UI can be mounted separately at `/docs/swagger`.
 */
export function hostMarkdownDocs(app: Express, docsRoot: string): void {
  app.get('/docs', (_request, response) => {
    response.redirect('/docs/repository/README.md');
  });
  // WHY: browsers show plain text, but may download Markdown.
  const showAsText = express.static(path.join(docsRoot, 'repository'), {
    setHeaders: (response) => response.setHeader('content-type', 'text/plain; charset=utf-8'),
  });
  app.use('/docs/repository', showAsText);
  app.use('/docs', express.static(docsRoot));
}
