---
type: object
description: Product that is kept at an inventory location
x-table: S_PROD_INVLOC
x-area: Inventory
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - productId
  - locationId
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-PIL1
  name:
    type: string
    pattern: \S
    description: Name that people see; the table in Siebel has no such column
    example: Smart valve, main warehouse
  entityType:
    type: string
    description: Kind of entity
    example: siebel_prod_invloc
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
  productId:
    type: string
    description: Product
    x-column: PROD_ID
    x-unconfirmed: true
    x-references: siebel_prod_int
    example: 1-PRD1
  locationId:
    type: string
    description: Inventory location
    x-column: INVLOC_ID
    x-unconfirmed: true
    x-references: siebel_invloc
    example: 1-LOC1
  minimumQuantity:
    type: number
    format: double
    minimum: 0
    description: Order again below this quantity
    x-column: MIN_QTY
    x-unconfirmed: true
    example: 5
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelProdInvloc Entity Documentation

**Domain:** #api/v1/siebel-prod-invloc  
**Version:** v1.0.0

## Overview

Product that is kept at an inventory location

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-PIL1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Smart valve, main warehouse"` | Name that people see; the table in Siebel has no such column |
| `entityType` | `string` | Yes | Any | `"siebel_prod_invloc"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `productId` | `string` | Yes | Any | `"1-PRD1"` | Product |
| `locationId` | `string` | Yes | Any | `"1-LOC1"` | Inventory location |
| `minimumQuantity` | `number` (double) | No | 0 or more | `5` | Order again below this quantity |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelProdInvlocEntity` extends `BusinessModelItemEntityMetadata<SiebelProdInvlocAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_PROD_INVLOC` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
