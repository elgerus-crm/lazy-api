---
type: object
description: Product or service that an agreement covers
x-table: S_AGREE_ITEM
x-area: Quotes, orders and agreements
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - agreementId
  - productId
  - lineNumber
  - quantity
  - netPrice
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-AI1
  name:
    type: string
    pattern: \S
    description: Name that people see; the table in Siebel has no such column
    example: Monitoring month
  entityType:
    type: string
    description: Kind of entity
    example: siebel_agree_item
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
  agreementId:
    type: string
    description: Agreement that has the item
    x-column: DOC_AGREE_ID
    x-unconfirmed: true
    x-references: siebel_doc_agree
    example: 1-AGR1
  productId:
    type: string
    description: Product or service
    x-column: PROD_ID
    x-unconfirmed: true
    x-references: siebel_prod_int
    example: 1-PRD3
  lineNumber:
    type: integer
    minimum: 0
    description: Position in the agreement
    x-column: LN_NUM
    x-unconfirmed: true
    example: 1
  quantity:
    type: number
    format: double
    minimum: 0
    description: Agreed quantity
    x-column: QTY_REQ
    x-unconfirmed: true
    example: 12
  netPrice:
    type: number
    format: double
    minimum: 0
    description: Price of one unit after discounts
    x-column: NET_PRI
    x-unconfirmed: true
    example: 35
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelAgreeItem Entity Documentation

**Domain:** #api/v1/siebel-agree-item  
**Version:** v1.0.0

## Overview

Product or service that an agreement covers

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-AI1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Monitoring month"` | Name that people see; the table in Siebel has no such column |
| `entityType` | `string` | Yes | Any | `"siebel_agree_item"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `agreementId` | `string` | Yes | Any | `"1-AGR1"` | Agreement that has the item |
| `productId` | `string` | Yes | Any | `"1-PRD3"` | Product or service |
| `lineNumber` | `integer` | Yes | 0 or more | `1` | Position in the agreement |
| `quantity` | `number` (double) | Yes | 0 or more | `12` | Agreed quantity |
| `netPrice` | `number` (double) | Yes | 0 or more | `35` | Price of one unit after discounts |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelAgreeItemEntity` extends `BusinessModelItemEntityMetadata<SiebelAgreeItemAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_AGREE_ITEM` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
