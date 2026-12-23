# Production phase 1: checks and browser tests

- **Date:** 2026-12-23
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

Every pull request is checked automatically, and the most important flows are tested in a real browser. Part of
[Production readiness](2026-12-23-production-readiness.md).

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Workflow | Five parallel jobs: static checks, server tests, web tests, builds, browser tests | A failure is found sooner, and its job name says what is wrong |
| Sign-in in browser tests | The tests use the real sign-in endpoints; only GitHub itself is replaced | The sign-in is tested too, and the real server has no way around it |
| Test server | `src/testing/e2e-server.ts`, which the build leaves out | It must never reach production |
| Folder of the tested page | `dist-e2e` | `npm run dev` keeps writing to `dist-web` |
| `npm run check` | Without the browser tests | It must stay fast |

## What will be done

1. `.github/workflows/check.yml` runs on pull requests and on pushes to `main`.
2. `npm run test:e2e` runs the tests in `e2e/` with Playwright, on a desktop and a phone size.
3. The alias `@api/services/*` is gone; only `@api/service/*` remains.
4. The warnings of Jest about `esModuleInterop` and JSON imports are solved.

## How it is verified

- `npm run check`, `npm run build`, `npm run build:web` and `npm run test:e2e` pass.
- The workflow itself runs for the first time after the next push.

## Out of scope

- Browsers other than Chromium.
