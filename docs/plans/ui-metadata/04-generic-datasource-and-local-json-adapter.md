# Phase 4: Generic data source and local JSON adapter

- **Status:** draft

## Goal and prerequisites

Read and write every entity through one service, so that a database can replace the JSON files later
without changing the callers. Needs phase 3.

## References

- `src/services/ui-view.service.ts`: temporary file access from phase 2
- `src/ioc.ts`, `examples/*.json`, `openapi.yaml` (`/api/v1/accounts` describes the filter syntax)

## Learned in phase 2

- `src/services/json-table.ts` already reads, checks and safely replaces a file. Move it into
  `LocalJsonAdapter`.
- `ENTITY_TABLES` in `UiViewService` lists the known entities, their files and their schemas. It moves to
  `GenericDataSourceService`.
- Two simultaneous saves can still overwrite each other.

## Learned in phase 3

- `MetadataService` reads the metadata tables with `readTable`. They have a fixed set of files, so decide
  whether they also go through `GenericDataSourceService`.
- Generated constants such as `ACCOUNT` are the entity types to use as keys.

## Detailed design

```ts
export type DataSourceError =
  | { code: 'not_found'; message: string }
  | { code: 'conflict'; message: string }
  | { code: 'invalid_query'; message: string };

export interface IQuery {
  filter?: string; // RSQL, as described for /api/v1/accounts
  offset?: number;
  limit?: number;
}

export interface IDataSourceAdapter {
  find<T extends BaseEntity>(entityType: string, query: IQuery): Promise<Result<T[], DataSourceError>>;
  get<T extends BaseEntity>(entityType: string, id: string): Promise<Result<T, DataSourceError>>;
  create<T extends BaseEntity>(entityType: string, entity: T): Promise<Result<T, DataSourceError>>;
  update<T extends BaseEntity>(entityType: string, entity: T): Promise<Result<T, DataSourceError>>;
  upsert<T extends BaseEntity>(entityType: string, entity: T): Promise<Result<T, DataSourceError>>;
}
```

- `GenericDataSourceService` has the same methods. It checks data against the entity's schema and then
  calls the adapter.
- `LocalJsonAdapter` keeps one file per entity type, such as `data/account.json`. The first start
  copies the rows from `examples/`.
- It writes to a temporary file and then renames it, so a crash cannot leave a half-written file.
  Writes to the same file wait for each other.
- An entity type is checked against the known list before it becomes a file name.
- The first version supports the filters `==`, `!=` and `;`. Any other operator returns
  `invalid_query` instead of being ignored.

There is no delete, because the brief does not ask for it.

## Files to create or modify

- `src/services/data/data-source.adapter.ts`, `generic-data-source.service.ts`,
  `local-json.adapter.ts`, with specs
- `src/ioc.ts`, `src/services/ui-view.service.ts`

## Acceptance criteria

- [ ] The example of phase 2 works with the new service.
- [ ] Two simultaneous writes keep both changes.
- [ ] An unknown entity type or an unsupported filter returns an error.
- [ ] One set of tests describes the adapter's behaviour and can be reused for a database adapter.
