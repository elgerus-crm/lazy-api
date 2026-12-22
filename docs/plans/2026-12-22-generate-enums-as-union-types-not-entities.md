# Generate enums as union types, not entities

- **Date:** 2026-12-22
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

An enum in `openapi.yaml`, such as `AccountStatus`, should become a plain TypeScript union of its
values. The generator was turning it into an empty interface and class, which lost the values. The
errors that stopped `npm run generate` and `npm run check` from passing are fixed as well.

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Enum output | A named type in its own file, `account-status.type.ts` | Values are defined once and reused by name |
| Combined schemas (`allOf`, `oneOf`) | Also become types | They have no field list to build a class from |
| Excluded schemas | One shared list, `EXCLUDED_ENTITIES`, currently `Error` | Code and documentation must skip the same schemas |
| `attributes` property | Left out of the attribute name types | It is the container of the attributes, not an attribute |
| `id` and `name` | Listed only in `EntityAttributeName` | Other entities already include that type, so repeating them is redundant |
| Entity classes | Every one extends `BusinessModelItemEntity` and is empty, including `Address` and `Entity` | One shared behaviour; values are read with `get(name)`, without their specific types |
| Entity interfaces | Each one extends `BusinessModelItem` and declares only its own typed fields | Same base as the classes; `id`, `name`, `entityType` and `attributes` are inherited |
| Optional properties | Still generated as required | Existing choice in the template, not part of this change |

## What will be done

1. Generate interfaces and classes only for object schemas (`scripts/entity-generator.ts`,
   `templates/entity.ejs`).
2. Leave excluded schemas out of `index.ts` and `docs/entities`, and delete the old `Error` page.
3. Generate `EntityAttributeName` as `'id' | 'name'`, without importing a type of the same name.
4. Restore the front matter placeholder in `templates/entity.md`.
5. Generate every entity class as an extension of `BusinessModelItemEntity`; the interfaces, such as
   `IAccount`, extend `BusinessModelItem`.
6. Update the two model specs that still tested the label service, which the base class no longer
   uses, and delete the page of `Entity`, which is no longer in `openapi.yaml`.
7. Update the tests and `README.md`, then run `npm run generate`.

## How it is verified

- `npm run generate` succeeds, and a second run changes nothing.
- `account.entity.ts` uses `AccountStatus`, and `account-status.type.ts` lists its four values.
- `npm run check` and `npm run build` pass.

## Consequences

- An `AccountEntity` is not an `IAccount`: the class keeps `email`, `status` and the rest in
  `attributes`, while the interface has them as direct fields.
- The interfaces do not match the flat API response, which has no `entityType` or `attributes`.
- `IAddress` requires `id` and `name`, although `openapi.yaml` does not define them.

## Out of scope

- Changes to `openapi.yaml` and to the hand-written model in `src/model`.
