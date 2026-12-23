import { Router } from 'express';
import type { CookieOptions, Request, RequestHandler } from 'express';

import { ADMINISTRATOR_ROLE } from '@api/service/system-defaults.ts';
import { SESSION_TIME_MS, SIGN_IN_TIME_MS } from './auth.service.ts';
import type { AuthService } from './auth.service.ts';
import type { User } from './users.ts';

export const SESSION_COOKIE = 'session';
export const SIGN_IN_COOKIE = 'sign-in';

const AUTH_PATH = '/api/v1/auth';

function getCookie(request: Request, name: string): string | undefined {
  return request.headers.cookie
    ?.split(';')
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(`${name}=`))
    ?.slice(name.length + 1);
}

function getParameter(request: Request, name: string): string | undefined {
  const value = request.query[name];
  return typeof value === 'string' ? value : undefined;
}

/** Endpoints to sign in and out. They must work without a session. */
export function createAuthRoutes(auth: AuthService): Router {
  // WHY: other sites cannot send `lax` cookies with a request that changes data.
  const options: CookieOptions = {
    httpOnly: true,
    sameSite: 'lax',
    secure: auth.appOrigin.startsWith('https:'),
  };
  const signInOptions: CookieOptions = { ...options, path: AUTH_PATH };

  const router = Router();
  router.get(`${AUTH_PATH}/login`, (request, response) => {
    const start = auth.start(getParameter(request, 'returnTo') ?? '/');
    if (start === undefined) {
      response
        .status(400)
        .json({ code: 400, message: 'returnTo must be a page of the application' });
      return;
    }
    response.cookie(SIGN_IN_COOKIE, start.cookie, { ...signInOptions, maxAge: SIGN_IN_TIME_MS });
    response.redirect(start.location);
  });
  router.get(`${AUTH_PATH}/callback`, async (request, response) => {
    const result = await auth.finish(
      getParameter(request, 'code'),
      getParameter(request, 'state'),
      getCookie(request, SIGN_IN_COOKIE),
    );
    response.clearCookie(SIGN_IN_COOKIE, signInOptions);
    if (!result.isOk) {
      response.redirect(`${auth.appOrigin}/sign-in?error=${result.error}`);
      return;
    }
    response.cookie(SESSION_COOKIE, result.data.cookie, { ...options, maxAge: SESSION_TIME_MS });
    response.redirect(`${auth.appOrigin}${result.data.returnTo}`);
  });
  router.post(`${AUTH_PATH}/logout`, (_request, response) => {
    response.clearCookie(SESSION_COOKIE, options);
    response.status(204).end();
  });
  router.get(`${AUTH_PATH}/me`, requireUser(auth), (_request, response) => {
    response.json(response.locals.user);
  });
  return router;
}

/**
 * Stops requests without a valid session. Puts the user in `response.locals.user`,
 * and what the user can reach in `response.locals.access`.
 */
export function requireUser(auth: AuthService): RequestHandler {
  return async (request, response, next) => {
    // Shared computers must not show data from the cache after signing out.
    response.setHeader('cache-control', 'no-store');
    const user = await auth.getUser(getCookie(request, SESSION_COOKIE));
    if (user === undefined) {
      response.status(401).json({ code: 401, message: 'Sign in to continue' });
      return;
    }
    response.locals.user = user;
    response.locals.access = await auth.getAccess(user);
    next();
  };
}

/** Stops everyone but administrators. Use it after `requireUser`. */
export const requireAdministrator: RequestHandler = (_request, response, next) => {
  const user = response.locals.user as User;
  if (user.role !== ADMINISTRATOR_ROLE) {
    const message = 'Only administrators may do this. Ask an administrator for help.';
    response.status(403).json({ code: 403, message });
    return;
  }
  next();
};
