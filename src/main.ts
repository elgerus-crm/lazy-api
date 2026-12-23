import 'reflect-metadata';

import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { load } from 'js-yaml';
import * as swaggerUi from 'swagger-ui-express';
import { container } from 'tsyringe';
import type { Express } from 'express';

import { EntitySchemas } from '@api/services/data/entity-schemas.ts';
import { assertMetadata } from '@api/services/metadata-references.ts';
import { ensureSystemDefaults } from '@api/services/system-defaults.ts';
import { MetadataService } from '@api/services/metadata.service.ts';
import { ModelRegistry } from '@api/services/model-registry.ts';
import { GenericDataSourceService } from '@api/services/data/generic-data-source.service.ts';
import { createApp, redirectRootToDocs } from './app.ts';
import { readAuthConfig } from './auth/auth-config.ts';
import { AuthService } from './auth/auth.service.ts';
import { GithubClient } from './auth/github-client.ts';
import { hostMarkdownDocs } from './server/host-markdown-docs.ts';
import { hostWebApp, NOT_BUILT_MESSAGE } from './server/host-web-app.ts';

type SwaggerDocument = Record<string, unknown>;

function isSwaggerDocument(value: unknown): value is SwaggerDocument {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

async function readSwaggerDocument(): Promise<SwaggerDocument> {
  const openApiPath = path.resolve(import.meta.dirname, '..', 'example.open.api.yaml');
  const parsedDocument = load(await readFile(openApiPath, 'utf8'));
  if (!isSwaggerDocument(parsedDocument)) {
    throw new Error(`${openApiPath} must contain a YAML object`);
  }
  return parsedDocument;
}

const WEB_ROOT = path.resolve(import.meta.dirname, '..', 'dist-web');
const DOCS_ROOT = path.resolve(import.meta.dirname, '..', 'docs');

/** Pages that exist only in development: the API documentation and the web application. */
function addDevelopmentPages(document: SwaggerDocument): (app: Express) => void {
  return (app) => {
    redirectRootToDocs(app);
    app.use('/docs/swagger', swaggerUi.serve, swaggerUi.setup(document));
    hostMarkdownDocs(app, DOCS_ROOT);
    if (!hostWebApp(app, WEB_ROOT)) console.warn(NOT_BUILT_MESSAGE);
  };
}

/** Values that are already in the environment win over those in `.env`. */
function readSettings(): NodeJS.ProcessEnv {
  const file = path.resolve(import.meta.dirname, '..', '.env');
  if (existsSync(file)) process.loadEnvFile(file);
  return process.env;
}

async function main(): Promise<void> {
  const auth = new AuthService(
    readAuthConfig(readSettings()),
    new GithubClient(),
    container.resolve(GenericDataSourceService),
  );
  await ensureSystemDefaults(container.resolve(GenericDataSourceService));
  await assertMetadata(container.resolve(MetadataService), container.resolve(EntitySchemas));
  await container.resolve(ModelRegistry).assertMetadata();
  const app =
    process.env.NODE_ENV === 'production'
      ? createApp(auth)
      : createApp(auth, addDevelopmentPages(await readSwaggerDocument()));

  const port = Number.parseInt(process.env.PORT ?? '3000', 10);
  if (!Number.isInteger(port) || port < 0) {
    throw new Error(`PORT must be a non-negative integer, received "${process.env.PORT}"`);
  }

  // Express also calls this when the port cannot be used.
  app.listen(port, (error?: Error) => {
    if (error !== undefined) throw error;
    console.log(`Server listening on http://localhost:${port}`);
  });
}

await main();
