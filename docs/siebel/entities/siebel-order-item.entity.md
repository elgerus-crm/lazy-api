---
type: object
description: Product in an order
x-table: S_ORDER_ITEM
x-area: Quotes, orders and agreements
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - orderId
  - productId
  - lineNumber
  - quantity
  - netPrice
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-OI1
  name:
    type: string
    pattern: \S
    description: Name that people see; the table in Siebel has no such column
    example: Smart valve
  entityType:
    type: string
    description: Kind of entity
    example: siebel_order_item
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
  orderId:
    type: string
    description: Order that has the item
    x-column: ORDER_ID
    x-unconfirmed: true
    x-references: siebel_order
    example: 1-ORD1
  productId:
    type: string
    description: Product
    x-column: PROD_ID
    x-unconfirmed: true
    x-references: siebel_prod_int
    example: 1-PRD1
  assetId:
    type: string
    description: Asset that is serviced or returned
    x-column: ASSET_ID
    x-unconfirmed: true
    x-references: siebel_asset
    example: 1-AST2
  lineNumber:
    type: integer
    minimum: 0
    description: Position in the order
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
  shippedQuantity:
    type: number
    format: double
    minimum: 0
    description: Quantity that has left
    x-column: QTY_SHIPPED
    x-unconfirmed: true
    example: 20
  netPrice:
    type: number
    format: double
    minimum: 0
    description: Price of one unit after discounts
    x-column: NET_PRI
    x-unconfirmed: true
    example: 220
  status:
    type: string
    description: State of the item
    x-column: STATUS_CD
    x-unconfirmed: true
    enum:
      - Open
      - Shipped
      - Closed
    default: Open
    example: Closed
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelOrderItem Entity Documentation

**Domain:** #api/v1/siebel-order-item  
**Version:** v1.0.0

## Overview

Product in an order

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-OI1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Smart valve"` | Name that people see; the table in Siebel has no such column |
| `entityType` | `string` | Yes | Any | `"siebel_order_item"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `orderId` | `string` | Yes | Any | `"1-ORD1"` | Order that has the item |
| `productId` | `string` | Yes | Any | `"1-PRD1"` | Product |
| `assetId` | `string` | No | Any | `"1-AST2"` | Asset that is serviced or returned |
| `lineNumber` | `integer` | Yes | 0 or more | `1` | Position in the order |
| `quantity` | `number` (double) | Yes | 0 or more | `20` | Requested quantity |
| `shippedQuantity` | `number` (double) | No | 0 or more | `20` | Quantity that has left |
| `netPrice` | `number` (double) | Yes | 0 or more | `220` | Price of one unit after discounts |
| `status` | `string` | No | `Open`, `Shipped`, `Closed`; default `"Open"` | `"Closed"` | State of the item |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelOrderItemEntity` extends `BusinessModelItemEntityMetadata<SiebelOrderItemAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_ORDER_ITEM` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
