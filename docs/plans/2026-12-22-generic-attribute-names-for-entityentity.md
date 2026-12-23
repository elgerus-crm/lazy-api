# Generic attribute names for EntityEntity

- **Date:** 2026-12-22
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

Every entity stores attributes under a fixed set of names. A business component needs one extra name,
`entity_type`, but the methods it inherits from `EntityEntity` reject it, so the type check fails.
This plan lets each kind of entity declare its own attribute names without copying methods.

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Attribute names | Make `IEntity` and `EntityEntity` generic over them, with `id` and `name` as the default | Subclasses inherit `get` and `set` with the right types |
| `attributes` | Accept only the declared names, not any key | Typing mistakes are caught when compiling |
| `toJSON` | Keep an override in `BusinessComponentEntity` | Its return type must include `entity_type` |
| `'business_component'` | Use `BUSINESS_COMPONENT` from `entity-names.ts` | The same text was defined in two places |

## What will be done

1. Make the base types generic in `src/model/metadata/entity.entity.ts`.
2. Simplify `src/model/metadata/business.component.ts` to use them and the shared constant.
3. Update `src/model/metadata/business.component.spec.ts` to use `entity_type`, and test `contains`.

## How it is verified

- `npm run check` passes (format, lint, types and tests).

## Out of scope

- The constructor always uses the fixed type `business_component` and ignores the one it receives.
- The `entity_type` field and the `entity_type` attribute remain separate values.
- Generated code and `openapi.yaml`.
