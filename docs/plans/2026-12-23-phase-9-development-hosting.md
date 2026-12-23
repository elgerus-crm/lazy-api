# Phase 9: Development hosting

- **Date:** 2026-12-23
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

Start the API and the web application with one command, and use both from the same address. Until now, this
needed two terminals and two ports.

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Address | `http://localhost:3000` shows the application; `/docs` still shows the API documentation | One address needs no proxy or CORS settings |
| Unknown paths | Below `/api`: `404` as JSON. A page: the application. A missing file: `404` | A mistyped API address or an outdated script must not return a web page |
| Not built yet | The server starts anyway, and the page says how to build the application | The server is ready before the first build has finished |
| Old build | `npm run dev` deletes `dist-web` first | The browser opens only when the current build is ready |
| Sign-in address | `APP_URL` and the callback address in the GitHub app use port 3000 | After signing in, GitHub sends users back to that address |
| Production | The server does not serve the application there | How to host it in production is still undecided |

## What will be done

1. Serve the built files with `src/server/host-web-app.ts`, used by `src/main.ts` in development.
2. Answer unknown `/api` paths before any page in `src/app.ts`.
3. Let `npm run dev` build the application again after each change, run the server and open the browser.
4. Update the README, `.env.example` and the overview.

## How it is verified

- `npm run check` and both builds pass.
- Tests cover pages, files, missing files, unknown API paths and a missing build.
- With the real server: the application, a reloaded page and `/docs` work, and in production `/docs` is off.

## Out of scope

- Hosting in production.
- Refreshing the page by itself after a change; `npm run dev:web` still does this.
