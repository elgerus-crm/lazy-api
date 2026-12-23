import 'reflect-metadata';

import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { load } from 'js-yaml';
import * as swaggerUi from 'swagger-ui-express';
import { container } from 'tsyringe';
import type { Express } from 'express';

import { EntitySchemas } from '@api/services/data/entity-schemas.ts';
import { assertMetadata } from '@api/services/metadata-references.ts';
import { MetadataService } from '@api/services/metadata.service.ts';
import { createApp } from './app.ts';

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

function addDocumentation(document: SwaggerDocument): (app: Express) => void {
  return (app) => {
    app.use('/docs', swaggerUi.serve, swaggerUi.setup(document));
    app.get('/', (_request, response) => {
      response.redirect('/docs');
    });
  };
}

async function main(): Promise<void> {
  await assertMetadata(container.resolve(MetadataService), container.resolve(EntitySchemas));
  const app =
    process.env.NODE_ENV === 'production'
      ? createApp()
      : createApp(addDocumentation(await readSwaggerDocument()));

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
