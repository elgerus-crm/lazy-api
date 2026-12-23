---
type: object
description: Expected revenue of an opportunity for a product, also the base of forecasts
x-table: S_REVN
x-area: Marketing and sales
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - opportunityId
  - productId
  - quantity
  - price
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-REV1
  name:
    type: string
    pattern: \S
    description: Name that people see; the table in Siebel has no such column
    example: Smart valve
  entityType:
    type: string
    description: Kind of entity
    example: siebel_revn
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
  opportunityId:
    type: string
    description: Opportunity
    x-column: OPTY_ID
    x-unconfirmed: true
    x-references: siebel_opty
    example: 1-OPT1
  productId:
    type: string
    description: Product
    x-column: PROD_ID
    x-unconfirmed: true
    x-references: siebel_prod_int
    example: 1-PRD1
  quantity:
    type: number
    format: double
    minimum: 0
    description: Expected quantity
    x-column: QTY
    x-unconfirmed: true
    example: 20
  price:
    type: number
    format: double
    minimum: 0
    description: Expected price of one unit
    x-column: PRICE
    x-unconfirmed: true
    example: 220
  revenueAmount:
    type: number
    format: double
    minimum: 0
    description: Quantity times price
    x-column: REVN_AMT
    x-unconfirmed: true
    example: 4400
  effectiveDate:
    type: string
    format: date
    description: Day on which the revenue is expected
    x-column: EFFECTIVE_DT
    x-unconfirmed: true
    example: '2026-04-15'
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelRevn Entity Documentation

**Domain:** #api/v1/siebel-revn  
**Version:** v1.0.0

## Overview

Expected revenue of an opportunity for a product, also the base of forecasts

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-REV1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Smart valve"` | Name that people see; the table in Siebel has no such column |
| `entityType` | `string` | Yes | Any | `"siebel_revn"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `opportunityId` | `string` | Yes | Any | `"1-OPT1"` | Opportunity |
| `productId` | `string` | Yes | Any | `"1-PRD1"` | Product |
| `quantity` | `number` (double) | Yes | 0 or more | `20` | Expected quantity |
| `price` | `number` (double) | Yes | 0 or more | `220` | Expected price of one unit |
| `revenueAmount` | `number` (double) | No | 0 or more | `4400` | Quantity times price |
| `effectiveDate` | `string` (date) | No | Valid date | `"2026-04-15"` | Day on which the revenue is expected |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelRevnEntity` extends `BusinessModelItemEntityMetadata<SiebelRevnAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_REVN` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
