# lazy-api

A small TypeScript CRUD API for entities.

## Run

```sh
npm install
npm run dev
```

The API listens on port `3000` by default; set `PORT` to change it. Run `npm test`
for the API tests or `npm run build` to compile the server.

## Entity API

Entities are available at `/entities`. `POST /entities` creates an entity with a
server-generated numeric `id`, unique `guid`, and immutable `createdAt`. Names
are required and unique without regard to case. Status is `Active` or `Inactive`
and defaults to `Active`. `createdBy` is required at creation; `modifiedBy` is
initialized from it and is required for updates.

`POST`, `PUT`, and `PATCH` each have a separate request validator. `PUT`
requires `name`, `status`, and `modifiedBy`; `PATCH` requires `modifiedBy` and
at least one of `name` or `status`. Server-owned creation metadata and unknown
request properties are rejected. The API stores data in memory, so entities are
cleared when the server restarts.

Error responses use an `ErrorMessage` model with a human-readable `message`
and at least one `UserMessage` child. The default label uses the `en-US`
language code and `US` ISO country code. Model interfaces live in separate
files under `src/model`.
