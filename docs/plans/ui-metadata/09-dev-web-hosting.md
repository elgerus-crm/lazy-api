# Phase 9: Development hosting

- **Status:** done, see `docs/plans/2026-12-23-phase-9-development-hosting.md`

## Goal and prerequisites

Start the API and the web application with one command and use both from the same address. Needs phase 8.

## References

- `src/main.ts`: redirects `/` to `/docs` in development
- `package.json`: `dev`, `build` and `start` scripts

## Learned in phase 2

- `npm run build:web` writes to `dist-web`.
- `createApp` in `src/app.ts` accepts a function that adds routes before the error handler. `/docs` uses
  it, and `hostWebApp` can too. Unknown `/api` paths already return `404` as JSON.
- `npm run dev:web` forwards `/api` to port 3000. It keeps working after this phase.

## Learned from the sign-in

- When Express serves the application itself, `APP_URL` changes to its address, such as
  `http://localhost:3000`, and so does the callback address in the GitHub app.
- The web files must stay reachable without a session; only `/api` is protected.

## Learned in phase 8

- Addresses of the application look like `/view/<viewId>/<id>` and `/view/<viewId>?record=<id>`.
- The web application opens an example account by default (`EXAMPLE_VIEW` in `src/web/app/app.config.ts`).

## Detailed design

In development, Express serves the built Angular files. `npm run dev` runs three processes: the Angular
build in watch mode, the server, and the browser.

Order of routes in `src/main.ts`:

1. `/api/v1/...`
2. `/docs`
3. Any other `/api/...` path: `404` as JSON, so a mistyped address does not return a web page
4. Static files of the web application
5. Any other path: `index.html`, so that Angular can handle the route

`/` opens the application instead of redirecting to `/docs`.

```ts
/** Serves the built web application. Returns false if it has not been built yet. */
export function hostWebApp(app: Express, webRoot: string): boolean;
```

- `NODE_ENV` is `production` in production, as today; every other value means development.
- If the web application has not been built, the server still starts and logs how to build it.
- The page does not refresh by itself after a change. Angular's own development server, set up in phase
  2, remains available for that.
- How to host the web application in production is not part of the brief and stays open.

## Files to create or modify

- `src/server/host-web-app.ts` with a spec (`src/web` is the Angular application), `src/main.ts`, `package.json`, `README.md`

## Acceptance criteria

- [x] `npm run dev` opens the application, and it reaches the API without CORS settings.
- [x] Reloading a page inside the application works.
- [x] An unknown `/api/...` path returns `404` as JSON.
- [x] `/docs` still works in development and is off in production.
