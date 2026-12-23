---
type: object
description: Movement of products between locations, conditions or availabilities
x-table: S_INV_TXN
x-area: Inventory
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - transactionType
  - productId
  - quantity
  - transactionDate
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-TX1
  name:
    type: string
    pattern: \S
    description: Name that people see; the table in Siebel has no such column
    example: Valves from the factory
  entityType:
    type: string
    description: Kind of entity
    example: siebel_inv_txn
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
  transactionNumber:
    type: string
    description: Number of the transaction
    x-column: TXN_NUM
    x-unconfirmed: true
    example: T-1201
  transactionType:
    type: string
    description: Kind of movement
    x-column: INV_TXN_TYPE_CD
    x-unconfirmed: true
    enum:
      - Receive
      - Ship
      - Transfer
      - Adjustment
    example: Receive
  productId:
    type: string
    description: Product
    x-column: PROD_ID
    x-unconfirmed: true
    x-references: siebel_prod_int
    example: 1-PRD1
  sourceLocationId:
    type: string
    description: Place that the products leave
    x-column: SRC_INVLOC_ID
    x-unconfirmed: true
    x-references: siebel_invloc
    example: 1-LOC1
  destinationLocationId:
    type: string
    description: Place that the products reach
    x-column: DEST_INVLOC_ID
    x-unconfirmed: true
    x-references: siebel_invloc
    example: 1-LOC1
  orderItemId:
    type: string
    description: Order item that caused it
    x-column: ORDER_ITEM_ID
    x-unconfirmed: true
    x-references: siebel_order_item
    example: 1-OI3
  shipmentId:
    type: string
    description: Shipment that contains it
    x-column: SHIPMENT_ID
    x-unconfirmed: true
    x-references: siebel_shipment
    example: 1-SHP1
  quantity:
    type: number
    format: double
    minimum: 0
    description: Quantity
    x-column: QTY
    x-unconfirmed: true
    example: 30
  transactionDate:
    type: string
    format: date
    description: Day of the movement
    x-column: TXN_DT
    x-unconfirmed: true
    example: '2026-05-04'
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelInvTxn Entity Documentation

**Domain:** #api/v1/siebel-inv-txn  
**Version:** v1.0.0

## Overview

Movement of products between locations, conditions or availabilities

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-TX1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Valves from the factory"` | Name that people see; the table in Siebel has no such column |
| `entityType` | `string` | Yes | Any | `"siebel_inv_txn"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `transactionNumber` | `string` | No | Any | `"T-1201"` | Number of the transaction |
| `transactionType` | `string` | Yes | `Receive`, `Ship`, `Transfer`, `Adjustment` | `"Receive"` | Kind of movement |
| `productId` | `string` | Yes | Any | `"1-PRD1"` | Product |
| `sourceLocationId` | `string` | No | Any | `"1-LOC1"` | Place that the products leave |
| `destinationLocationId` | `string` | No | Any | `"1-LOC1"` | Place that the products reach |
| `orderItemId` | `string` | No | Any | `"1-OI3"` | Order item that caused it |
| `shipmentId` | `string` | No | Any | `"1-SHP1"` | Shipment that contains it |
| `quantity` | `number` (double) | Yes | 0 or more | `30` | Quantity |
| `transactionDate` | `string` (date) | Yes | Valid date | `"2026-05-04"` | Day of the movement |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelInvTxnEntity` extends `BusinessModelItemEntityMetadata<SiebelInvTxnAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_INV_TXN` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
