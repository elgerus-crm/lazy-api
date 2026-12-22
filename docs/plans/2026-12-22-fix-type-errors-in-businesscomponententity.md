# Fix type errors in BusinessComponentEntity

- **Date:** 2026-12-22
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

`src/model/metadata/business.component.ts` did not compile, which made the type check and lint fail
for the whole project. This plan makes the class valid and adds unit tests for it.

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| `entity_type` | Declare it as a field of the class | The interface requires it and the constructor already sets it |
| `attributes` | Use `declare` instead of redefining the field | Redefining it would erase the value set by the parent class |
| `contains(name)` in `get()` | Remove the call | The function does not exist, and the types already reject unknown names |

## What will be done

1. Fix the class in `src/model/metadata/business.component.ts`, marking `get`, `set` and `toJSON`
   as overrides of the parent class.
2. Add unit tests in `src/model/metadata/business.component.spec.ts`.

## How it is verified

- `npm run check` passes (format, lint, types and tests).

## Out of scope

- The field is called `entity_type` but the attribute name is `entityType`. Aligning them would
  change the data contract.
- The constructor always uses the fixed type `business_component` and ignores the one it receives.
