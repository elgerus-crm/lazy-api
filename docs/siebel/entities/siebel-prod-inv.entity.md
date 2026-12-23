---
type: object
description: Quantity of a product at a location, by condition and availability. Only transactions change it
x-table: S_PROD_INV
x-area: Inventory
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - productLocationId
  - availability
  - condition
  - quantity
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-PIN1
  name:
    type: string
    pattern: \S
    description: Name that people see; the table in Siebel has no such column
    example: Smart valve, main warehouse, good
  entityType:
    type: string
    description: Kind of entity
    example: siebel_prod_inv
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
  productLocationId:
    type: string
    description: Product at a location
    x-column: PROD_INVLOC_ID
    x-unconfirmed: true
    x-references: siebel_prod_invloc
    example: 1-PIL1
  availability:
    type: string
    description: Whether it can be used
    x-column: AVAIL_CD
    x-unconfirmed: true
    enum:
      - On Hand
      - Reserved
      - On Order
    default: On Hand
    example: On Hand
  condition:
    type: string
    description: Condition of the products
    x-column: STATUS_CD
    x-unconfirmed: true
    enum:
      - Good
      - Defective
    default: Good
    example: Good
  quantity:
    type: number
    format: double
    minimum: 0
    description: Quantity
    x-column: QTY
    x-unconfirmed: true
    example: 8
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelProdInv Entity Documentation

**Domain:** #api/v1/siebel-prod-inv  
**Version:** v1.0.0

## Overview

Quantity of a product at a location, by condition and availability. Only transactions change it

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-PIN1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Smart valve, main warehouse, good"` | Name that people see; the table in Siebel has no such column |
| `entityType` | `string` | Yes | Any | `"siebel_prod_inv"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `productLocationId` | `string` | Yes | Any | `"1-PIL1"` | Product at a location |
| `availability` | `string` | Yes | `On Hand`, `Reserved`, `On Order`; default `"On Hand"` | `"On Hand"` | Whether it can be used |
| `condition` | `string` | Yes | `Good`, `Defective`; default `"Good"` | `"Good"` | Condition of the products |
| `quantity` | `number` (double) | Yes | 0 or more | `8` | Quantity |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelProdInvEntity` extends `BusinessModelItemEntityMetadata<SiebelProdInvAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_PROD_INV` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
