---
type: object
description: Product or asset that an entitlement covers
x-table: S_ENTLMNT_ITEM
x-area: Service
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - entitlementId
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-EI1
  name:
    type: string
    pattern: \S
    description: Name that people see; the table in Siebel has no such column
    example: All smart valves
  entityType:
    type: string
    description: Kind of entity
    example: siebel_entlmnt_item
  attributes:
    type: object
    description: Additional values without a field of their own
    additionalProperties: true
  ownerOrganizationId:
    type: string
    readOnly: true
    description: Id of the organization that owns the record; the server sets it
    default: default-organization
    example: default-organization
  entitlementId:
    type: string
    description: Entitlement
    x-column: ENTLMNT_ID
    x-unconfirmed: true
    x-references: siebel_entlmnt
    example: 1-ENT1
  productId:
    type: string
    description: Product that is covered
    x-column: PROD_ID
    x-unconfirmed: true
    x-references: siebel_prod_int
    example: 1-PRD1
  assetId:
    type: string
    description: Single asset that is covered
    x-column: ASSET_ID
    x-unconfirmed: true
    x-references: siebel_asset
    example: 1-AST2
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelEntlmntItem Entity Documentation

**Domain:** #api/v1/siebel-entlmnt-item  
**Version:** v1.0.0

## Overview

Product or asset that an entitlement covers

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-EI1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"All smart valves"` | Name that people see; the table in Siebel has no such column |
| `entityType` | `string` | Yes | Any | `"siebel_entlmnt_item"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `entitlementId` | `string` | Yes | Any | `"1-ENT1"` | Entitlement |
| `productId` | `string` | No | Any | `"1-PRD1"` | Product that is covered |
| `assetId` | `string` | No | Any | `"1-AST2"` | Single asset that is covered |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelEntlmntItemEntity` extends `BusinessModelItemEntityMetadata<SiebelEntlmntItemAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_ENTLMNT_ITEM` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
