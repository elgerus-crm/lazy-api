# Phase 2: Thin end-to-end example

- **Date:** 2026-12-23
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

Open an account in the browser, change its name or email, save it, and see the change after reloading.
This tests the main ideas of the metadata-driven UI with one small example before the general solution
is built. It also repairs the failing checks and the view endpoint, which returns an error.

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Generated interfaces | Extend the base class; the generator warns when `openapi.yaml` does not match it | The generated files leave out inherited fields, so a difference would go unnoticed |
| Plain data | A helper type, `EntityData<T>`, describes an entity without its methods | JSON has no methods, so it does not fit an interface that extends a class |
| Controls | Each control names the attribute it edits (`attributeName`) | Without it, the page cannot know which value belongs to a control |
| Optional fields | Generated interfaces now mark fields that `openapi.yaml` does not require as optional | They were always required, so the types promised values that the API may leave out |
| Return type of the controller | `object`; the service has the exact type | tsoa cannot resolve the recursive `EntityData<T>` |
| Example files | Table rows and API responses are separate files | A table row is not what the API returns |
| Saved data | Goes to `data/`, which Git ignores | The examples never change |
| Angular application | In `src/web`, with its own TypeScript and test configuration | Browser code must not end up in the server build |
| Order | Server first, then the web application | A problem with Angular does not block a working API |

## What will be done

1. Repair the checks and the view endpoint, and require a Node.js version that Angular supports.
2. Add the warnings to the generator in `scripts/entity-generator.ts`.
3. Extend `openapi.yaml` with saving, and add an example account and its view to `examples/`.
4. Read and save views in `src/services`, with every error in the same format.
5. Add an Angular and Ionic application in `src/web` with one page that draws the controls it receives.
6. Update the README, the coding instructions in `.github` and the later phase plans.

## How it is verified

- `npm run check`, `npm run build` and `npm run build:web` pass, and `dist` has no Angular code.
- `npm run generate` warns only about `Account` and `Address`, which no endpoint returns yet.
- Tests start the real server and check reading, saving, restarting and invalid requests.
- In a real browser, a changed email is still there after reloading and after a server restart.

## Out of scope

- A client store, business rules, page templates, and controls other than text fields.
- Account endpoints, sign-in and a database.
- Protection against two simultaneous saves, which comes in phase 4.
- Starting both parts with one command, which comes in phase 9.
