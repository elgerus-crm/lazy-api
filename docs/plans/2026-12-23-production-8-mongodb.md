# Production phase 8: MongoDB

- **Date:** 2026-12-23
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

The application can keep its records in a database, so that several servers can work at the same time and large tables do
not have to be read completely. JSON files stay the default for development. Part of
[Production readiness](2026-12-23-production-readiness.md).

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Choice | `DATA_SOURCE=json` or `mongodb`, read in one place, `DataStorage` | No other code knows which storage is used |
| Same behaviour | Both storages pass the same tests, and give the same answers for all example tables | Development and production do not differ |
| Simultaneous changes | Each row has a version number. If it changed meanwhile, the server checks and saves again | No lock, also with several servers |
| Data models | One database for each | No model can reach the rows of another |
| First rows | `npm run db:seed` fills only empty tables. Deleted rows also count as rows | Nothing comes back that someone deleted |
| Metadata tables | `-- --metadata` replaces them after a question | It overwrites changes made in the application |
| Version of the driver | 7, not 8 | Version 8 is one day old and needs a newer Node.js than this project |

## What will be done

1. `MongoAdapter` and `mongo-filter.ts`. `BaseAdapter` has what both storages share.
2. `src/db-seed.ts` and the settings in `.env.example`.
3. Tests with a real MongoDB, which the first run downloads.

## How it is verified

- `src/services/data/mongo.adapter.spec.ts`: the shared tests, and a comparison of filters and orders with the JSON files.
- `src/mongo.spec.ts`: seeding, and the API with MongoDB.
- `npm run check`, both builds and `npm run test:e2e` pass.

## Out of scope

- Indexes other than the one for ids. They need real data to choose from.
- Copying saved rows from `data/` into the database, and backups.
