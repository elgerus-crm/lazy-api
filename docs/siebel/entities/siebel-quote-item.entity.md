---
type: object
description: Product in a quote
x-table: S_QUOTE_ITEM
x-area: Quotes, orders and agreements
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - quoteId
  - productId
  - lineNumber
  - quantity
  - netPrice
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-QI1
  name:
    type: string
    pattern: \S
    description: Name that people see; the table in Siebel has no such column
    example: Smart valve
  entityType:
    type: string
    description: Kind of entity
    example: siebel_quote_item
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
  quoteId:
    type: string
    description: Quote that has the item
    x-column: SD_ID
    x-unconfirmed: true
    x-references: siebel_doc_quote
    example: 1-QUO1
  productId:
    type: string
    description: Product
    x-column: PROD_ID
    x-unconfirmed: true
    x-references: siebel_prod_int
    example: 1-PRD1
  lineNumber:
    type: integer
    minimum: 0
    description: Position in the quote
    x-column: LN_NUM
    x-unconfirmed: true
    example: 1
  quantity:
    type: number
    format: double
    minimum: 0
    description: Requested quantity
    x-column: QTY_REQ
    x-unconfirmed: true
    example: 20
  listPrice:
    type: number
    format: double
    minimum: 0
    description: Price of one unit in the price list
    x-column: BASE_UNIT_PRI
    x-unconfirmed: true
    example: 220
  netPrice:
    type: number
    format: double
    minimum: 0
    description: Price of one unit after discounts
    x-column: NET_PRI
    x-unconfirmed: true
    example: 220
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelQuoteItem Entity Documentation

**Domain:** #api/v1/siebel-quote-item  
**Version:** v1.0.0

## Overview

Product in a quote

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-QI1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Smart valve"` | Name that people see; the table in Siebel has no such column |
| `entityType` | `string` | Yes | Any | `"siebel_quote_item"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `quoteId` | `string` | Yes | Any | `"1-QUO1"` | Quote that has the item |
| `productId` | `string` | Yes | Any | `"1-PRD1"` | Product |
| `lineNumber` | `integer` | Yes | 0 or more | `1` | Position in the quote |
| `quantity` | `number` (double) | Yes | 0 or more | `20` | Requested quantity |
| `listPrice` | `number` (double) | No | 0 or more | `220` | Price of one unit in the price list |
| `netPrice` | `number` (double) | Yes | 0 or more | `220` | Price of one unit after discounts |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelQuoteItemEntity` extends `BusinessModelItemEntityMetadata<SiebelQuoteItemAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_QUOTE_ITEM` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
