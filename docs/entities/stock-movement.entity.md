---
type: object
description: Change of a stock level, such as a receipt or a delivery
x-area: Inventory
x-based-on:
  - Odoo stock.move
  - ERPNext Stock Entry and Delivery Note
  - Siebel Inventory Transaction (S_INV_TXN)
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - productId
  - movementType
  - quantity
  - movementDate
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    example: stm_1
  name:
    type: string
    pattern: \S
    description: Number of the document
    example: SM-2026-0001
  entityType:
    type: string
    description: Kind of entity
    example: stock_movement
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
    x-references: product
    example: prd_1
  movementType:
    type: string
    description: Kind of movement
    enum:
      - receipt
      - delivery
      - transfer
      - adjustment
    default: transfer
    example: adjustment
  quantity:
    type: number
    format: double
    description: Moved quantity; only adjustments can be negative
    example: 100
  movementDate:
    type: string
    format: date
    description: Day of the movement
    example: '2026-01-02'
  sourceWarehouseId:
    type: string
    description: Warehouse that the product leaves
    x-references: warehouse
    example: whs_1
  targetWarehouseId:
    type: string
    description: Warehouse that the product reaches
    x-references: warehouse
    example: whs_1
  salesOrderId:
    type: string
    description: Order that is delivered
    x-references: sales_order
    example: sor_1
  purchaseOrderId:
    type: string
    description: Order that arrives
    x-references: purchase_order
    example: por_1
  shipmentId:
    type: string
    description: Shipment that contains the products
    x-references: shipment
    example: shp_1
  reason:
    type: string
    description: Why the stock was moved
    example: First count
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# StockMovement Entity Documentation

**Domain:** #api/v1/stock-movement  
**Version:** v1.0.0

## Overview

Change of a stock level, such as a receipt or a delivery

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"stm_1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"SM-2026-0001"` | Number of the document |
| `entityType` | `string` | Yes | Any | `"stock_movement"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `productId` | `string` | Yes | Any | `"prd_1"` | Product |
| `movementType` | `string` | Yes | `receipt`, `delivery`, `transfer`, `adjustment`; default `"transfer"` | `"adjustment"` | Kind of movement |
| `quantity` | `number` (double) | Yes | Any | `100` | Moved quantity; only adjustments can be negative |
| `movementDate` | `string` (date) | Yes | Valid date | `"2026-01-02"` | Day of the movement |
| `sourceWarehouseId` | `string` | No | Any | `"whs_1"` | Warehouse that the product leaves |
| `targetWarehouseId` | `string` | No | Any | `"whs_1"` | Warehouse that the product reaches |
| `salesOrderId` | `string` | No | Any | `"sor_1"` | Order that is delivered |
| `purchaseOrderId` | `string` | No | Any | `"por_1"` | Order that arrives |
| `shipmentId` | `string` | No | Any | `"shp_1"` | Shipment that contains the products |
| `reason` | `string` | No | Any | `"First count"` | Why the stock was moved |

### Model entity fields

The class `BusinessModelStockMovementEntity` extends `BusinessModelItemEntityMetadata<StockMovementAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `STOCK_MOVEMENT` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
