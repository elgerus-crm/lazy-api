---
type: object
description: Price of a product in a price list
x-table: S_PRI_LST_ITEM
x-area: Products and prices
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - priceListId
  - productId
  - listPrice
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-PLI1
  name:
    type: string
    pattern: \S
    description: Name that people see; the table in Siebel has no such column
    example: Smart valve
  entityType:
    type: string
    description: Kind of entity
    example: siebel_pri_lst_item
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
  priceListId:
    type: string
    description: Price list
    x-column: PRI_LST_ID
    x-unconfirmed: true
    x-references: siebel_pri_lst
    example: 1-PL1
  productId:
    type: string
    description: Product
    x-column: PROD_ID
    x-unconfirmed: true
    x-references: siebel_prod_int
    example: 1-PRD1
  listPrice:
    type: number
    format: double
    minimum: 0
    description: Usual price of one unit
    x-column: STD_PRI_UNIT
    x-unconfirmed: true
    example: 220
  minimumPrice:
    type: number
    format: double
    minimum: 0
    description: Lowest price that is allowed
    x-column: MIN_PRI_UNIT
    x-unconfirmed: true
    example: 198
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelPriLstItem Entity Documentation

**Domain:** #api/v1/siebel-pri-lst-item  
**Version:** v1.0.0

## Overview

Price of a product in a price list

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-PLI1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Smart valve"` | Name that people see; the table in Siebel has no such column |
| `entityType` | `string` | Yes | Any | `"siebel_pri_lst_item"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `priceListId` | `string` | Yes | Any | `"1-PL1"` | Price list |
| `productId` | `string` | Yes | Any | `"1-PRD1"` | Product |
| `listPrice` | `number` (double) | Yes | 0 or more | `220` | Usual price of one unit |
| `minimumPrice` | `number` (double) | No | 0 or more | `198` | Lowest price that is allowed |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelPriLstItemEntity` extends `BusinessModelItemEntityMetadata<SiebelPriLstItemAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_PRI_LST_ITEM` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
