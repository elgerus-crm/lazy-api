---
type: object
description: Product in a purchase order
x-area: Purchasing
x-based-on:
  - Odoo purchase.order.line
  - ERPNext Purchase Order Item
  - Siebel Order Item (S_ORDER_ITEM)
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - purchaseOrderId
  - productId
  - quantity
  - unitPrice
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    example: pol_1_1
  name:
    type: string
    pattern: \S
    description: Name of the product
    example: Temperature sensor
  entityType:
    type: string
    description: Kind of entity
    example: purchase_order_line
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
  purchaseOrderId:
    type: string
    description: Document that has the line
    x-references: purchase_order
    example: por_1
  productId:
    type: string
    description: Product or service
    x-references: product
    example: prd_1
  description:
    type: string
    description: Text that replaces the product name
    example: With mounting plate
  quantity:
    type: number
    format: double
    minimum: 0
    description: Quantity in the unit of the product
    example: 200
  unitPrice:
    type: number
    format: double
    minimum: 0
    description: Price of one unit without tax
    example: 22
  discountPercent:
    type: number
    format: double
    minimum: 0
    maximum: 100
    description: Discount on the price
    example: 0
  taxPercent:
    type: number
    format: double
    minimum: 0
    maximum: 100
    description: Tax rate
    example: 21
  lineAmount:
    type: number
    format: double
    minimum: 0
    description: Quantity times price, less the discount, without tax
    example: 4400
  receivedQuantity:
    type: number
    format: double
    minimum: 0
    description: Quantity that has arrived
    example: 200
  invoicedQuantity:
    type: number
    format: double
    minimum: 0
    description: Quantity that was invoiced
    example: 200
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# PurchaseOrderLine Entity Documentation

**Domain:** #api/v1/purchase-order-line  
**Version:** v1.0.0

## Overview

Product in a purchase order

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"pol_1_1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Temperature sensor"` | Name of the product |
| `entityType` | `string` | Yes | Any | `"purchase_order_line"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `purchaseOrderId` | `string` | Yes | Any | `"por_1"` | Document that has the line |
| `productId` | `string` | Yes | Any | `"prd_1"` | Product or service |
| `description` | `string` | No | Any | `"With mounting plate"` | Text that replaces the product name |
| `quantity` | `number` (double) | Yes | 0 or more | `200` | Quantity in the unit of the product |
| `unitPrice` | `number` (double) | Yes | 0 or more | `22` | Price of one unit without tax |
| `discountPercent` | `number` (double) | No | 0 to 100 | `0` | Discount on the price |
| `taxPercent` | `number` (double) | No | 0 to 100 | `21` | Tax rate |
| `lineAmount` | `number` (double) | No | 0 or more | `4400` | Quantity times price, less the discount, without tax |
| `receivedQuantity` | `number` (double) | No | 0 or more | `200` | Quantity that has arrived |
| `invoicedQuantity` | `number` (double) | No | 0 or more | `200` | Quantity that was invoiced |

### Model entity fields

The class `BusinessModelPurchaseOrderLineEntity` extends `BusinessModelItemEntityMetadata<PurchaseOrderLineAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `PURCHASE_ORDER_LINE` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
