# Phase 4: Generic data source and local JSON adapter

- **Status:** done. Decisions made while building are in
  `docs/plans/2026-12-23-phase-4-generic-data-source-and-local-json-adapter.md`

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
export type DataSourceError = IAppError<
  'not_found' | 'conflict' | 'invalid_query' | 'invalid_data' | 'unknown_type' | 'storage_error'
>;

export interface IDataSourceAdapter {
  find(entityType: string, query: IParsedQuery): Promise<Result<EntityRow[], DataSourceError>>;
  get(entityType: string, id: string): Promise<Result<EntityRow, DataSourceError>>;
  create(entityType: string, row: EntityRow): Promise<Result<EntityRow, DataSourceError>>;
  update(entityType: string, id: string, changes: EntityChanges): Promise<Result<EntityRow, DataSourceError>>;
  upsert(entityType: string, row: EntityRow): Promise<Result<EntityRow, DataSourceError>>;
}
```

- `GenericDataSourceService` has the same methods with typed results. It checks the entity type, the
  filter and the data, and then calls the adapter. The checks are built from `openapi.yaml`.
- `update` takes only the changed fields. The adapter merges them while no other write to that file runs.
- `LocalJsonAdapter` keeps one file per entity type, such as `data/account.json`. Until the first save it
  reads the file with the same name in `examples/`.
- It writes to a temporary file and then renames it, so a crash cannot leave a half-written file.
- All filter operators in `openapi.yaml` are supported. An unknown field or operator returns
  `invalid_query`.

There is no delete, because the brief does not ask for it.

## Files to create or modify

- `src/services/data/`: `entity-schemas.ts`, `describe-issues.ts`, `rsql-filter.ts`,
  `data-source.adapter.ts`, `generic-data-source.service.ts`, `local-json.adapter.ts`, with specs, and
  the shared adapter tests in `testing/data-source.contract.ts`
- `src/ioc.ts`, `src/services/ui-view.service.ts`, `src/services/metadata.service.ts`
- `src/web/app/view/view-values.ts`, `openapi.yaml`, `examples/*.json`

## Acceptance criteria

- [x] The example of phase 2 works with the new service.
- [x] Two simultaneous writes keep both changes.
- [x] An unknown entity type or an unsupported filter returns an error.
- [x] One set of tests describes the adapter's behaviour and can be reused for a database adapter.
