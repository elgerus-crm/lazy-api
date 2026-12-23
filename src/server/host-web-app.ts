import { existsSync } from 'node:fs';
import path from 'node:path';

import express from 'express';
import type { Express } from 'express';

const INDEX_FILE = 'index.html';

export const NOT_BUILT_MESSAGE =
  'The web application is not built yet. Run "npm run build:web", or wait if "npm run dev" is building it.';

/**
 * Serves the built web application. Returns false if it has not been built yet; a later build is
 * served without a restart. Add it after all other routes, because it answers every page.
 */
export function hostWebApp(app: Express, webRoot: string): boolean {
  const isBuilt = (): boolean => existsSync(path.join(webRoot, INDEX_FILE));

  app.use(express.static(webRoot));
  app.use((request, response, next) => {
    // WHY: only pages ask for HTML. A missing script must not be answered with a page.
    const isPage = request.method === 'GET' && request.headers.accept?.includes('text/html');
    if (!isPage) {
      next();
      return;
    }
    if (!isBuilt()) {
      response.status(503).type('text').send(NOT_BUILT_MESSAGE);
      return;
    }
    response.sendFile(INDEX_FILE, { root: webRoot });
  });
  return isBuilt();
}
