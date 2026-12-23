import 'reflect-metadata';

import express from 'express';
import type { ErrorRequestHandler, Express } from 'express';

import { createAuthRoutes, requireAdministrator, requireUser } from './auth/auth.routes.ts';
import type { AuthService } from './auth/auth.service.ts';
import { RegisterRoutes } from '@api/routes/routes.ts';

interface IClientError {
  status: number;
  message: string;
}

/** Errors of Express and tsoa have a `status`; one below 500 means that the request was wrong. */
function isClientError(error: unknown): error is IClientError {
  if (typeof error !== 'object' || error === null) return false;
  const { status, message } = error as Partial<Record<keyof IClientError, unknown>>;
  return typeof status === 'number' && status >= 400 && status < 500 && typeof message === 'string';
}

// WHY: Express recognises an error handler by its four parameters.
const handleError: ErrorRequestHandler = (error: unknown, _request, response, next) => {
  if (response.headersSent) {
    next(error);
    return;
  }
  if (!isClientError(error)) {
    console.error(error);
    response.status(500).json({ code: 500, message: 'Internal server error' });
    return;
  }
  const { status, message } = error;
  response.status(status).json({ code: status, message: message || 'Invalid request' });
};

/**
 * Creates the server without starting it, so tests can run it on a free port.
 * Everything below `/api` needs a signed-in user, apart from the sign-in itself, and everything below
 * `/api/v1/system` and `/api/v1/metadata` needs an administrator.
 * `/health` tells the hosting that the server runs; it needs no user and is not reachable from outside.
 * `addRoutes` adds routes outside `/api`. They cannot answer an unknown path below `/api`, which is
 * always a 404 as JSON.
 */
export function createApp(auth: AuthService, addRoutes?: (app: Express) => void): Express {
  const app = express();
  app.get('/health', (_request, response) => {
    response.json({ status: 'ok' });
  });
  app.use(express.json());
  app.use(createAuthRoutes(auth));
  app.use('/api', requireUser(auth));
  app.use('/api/v1/system', requireAdministrator);
  // The tables describe every view, also those that a user cannot open.
  app.use('/api/v1/metadata', requireAdministrator);
  RegisterRoutes(app);
  app.use('/api', (_request, response) => {
    response.status(404).json({ code: 404, message: 'Path not found' });
  });
  addRoutes?.(app);
  app.use(handleError);
  return app;
}

/** Sends development visitors from the server root to the API documentation. */
export function redirectRootToDocs(app: Express): void {
  app.get('/', (_request, response) => {
    response.redirect('/docs/swagger');
  });
}
