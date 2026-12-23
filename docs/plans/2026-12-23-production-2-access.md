# Production phase 2: access by responsibility and organization

- **Date:** 2026-12-23
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

Users open only the views of their responsibility, and see only the records of their organization and of all below it.
Until now, every signed-in user could read and change everything. Part of
[Production readiness](2026-12-23-production-readiness.md).

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Name of the owner | `ownerOrganizationId` | `SiebelInvloc` already has an `organizationId` with another meaning |
| Where records are limited | In `GenericDataSourceService`, which refuses business data without an access | A forgotten check fails instead of showing foreign records |
| Hidden views and records | Answer 404 | Nobody learns that they exist |
| Views | System table `ResponsibilityView`, or `hasAllViews` on the responsibility | New responsibilities open nothing until someone decides |
| Existing users | The default responsibility opens all views, and records without an owner belong to the default organization | Nobody loses access through this change |
| Reference to a hidden record | Shown as "Not available" | The user sees that there is a value, but not whose |
| Administrators | The same limits for business records | Their role is about the system tables |
| `/api/v1/metadata` | Administrators only | It describes every view, also hidden ones |

## What will be done

1. Both data models get the owner; `Organization` gets a parent, and a loop of parents is refused.
2. `loadUserAccess` reads the rights with each request, so a change works immediately.
3. The menu, all view endpoints, linked records, choices and references follow the rights.
4. Administrators manage the rights on the pages "Organizations", "Responsibilities" and "View access".

## How it is verified

- `src/access.spec.ts` tests every endpoint with a parent, a child, a grandchild and an unrelated organization, and with a
  limited responsibility.
- A test fails if a business table has no owner.
- `npm run check`, both builds and `npm run test:e2e` pass.

## Out of scope

- Moving a record to another organization.
- Rights to read but not change a view.
