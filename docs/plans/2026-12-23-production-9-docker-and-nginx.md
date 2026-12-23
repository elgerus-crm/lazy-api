# Production phase 9: Docker and Nginx

- **Date:** 2026-12-23
- **Branch:** `feature/initial-model`
- **Status:** done; not yet started with Docker itself, see below

## Goal

The application can be started as in production, with one command: Nginx, the API and MongoDB. Part of
[Production readiness](2026-12-23-production-readiness.md).

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Address | One address for the page and the API; Nginx passes `/api` on | The cookies of the sign-in need no exceptions |
| Images | One with the API, one with Nginx and the web application | Each contains only what it needs |
| Networks | Only Nginx has an open port, and only for this computer. Only the API reaches MongoDB | There is no HTTPS yet |
| Port | 3000, as in development | The sign-in works with the same OAuth App |
| Secrets | `.env` is read at the start and is never part of an image | An image may be copied to other places |
| First rows | A command of its own, `npm run docker:seed` | Nobody gets example records in production without wanting them |
| Address of the user | The API trusts the header of exactly one proxy | Visitors could otherwise send any address |

## What will be done

1. `Dockerfile`, `.dockerignore`, `docker-compose.yml` and `deploy/nginx.conf`.
2. `/health` in the API, which cannot be reached from outside, and an orderly stop.
3. The scripts `build:all` and `docker:...`, and `scripts/check-hosting.ts`, which tests a running application.

## How it is verified

- A job of the GitHub workflow builds the images, starts them, and checks them from outside. It also checks that the
  records are still there after `docker:down`.
- Docker is not installed on the computer where this was written. There, the same steps ran without it: installing and
  building from the files of the image, and the production server with a real MongoDB behind a real Nginx (1.18; the image
  has 1.30). Compose accepted `docker-compose.yml`. The images themselves were not built.

## Out of scope

- HTTPS, a domain, a server, backups, and publishing the images.
