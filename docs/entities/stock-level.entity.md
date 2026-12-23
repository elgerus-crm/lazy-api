---
type: object
description: Quantity of a product in a warehouse
x-area: Inventory
x-based-on:
  - Odoo stock.quant
  - ERPNext Bin
  - Siebel Product Inventory (S_PROD_INV)
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - productId
  - warehouseId
  - onHandQuantity
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    example: stl_1
  name:
    type: string
    pattern: \S
    description: Name that people see
    example: Temperature sensor, Central warehouse
  entityType:
    type: string
    description: Kind of entity
    example: stock_level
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
  warehouseId:
    type: string
    description: Warehouse
    x-references: warehouse
    example: whs_1
  onHandQuantity:
    type: number
    format: double
    minimum: 0
    description: Quantity in the warehouse
    example: 160
  reservedQuantity:
    type: number
    format: double
    minimum: 0
    description: Quantity that is promised to customers
    example: 0
  orderedQuantity:
    type: number
    format: double
    minimum: 0
    description: Quantity that suppliers will deliver
    example: 0
  availableQuantity:
    type: number
    format: double
    description: On hand less reserved
    example: 160
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# StockLevel Entity Documentation

**Domain:** #api/v1/stock-level  
**Version:** v1.0.0

## Overview

Quantity of a product in a warehouse

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"stl_1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Temperature sensor, Central warehouse"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"stock_level"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `productId` | `string` | Yes | Any | `"prd_1"` | Product |
| `warehouseId` | `string` | Yes | Any | `"whs_1"` | Warehouse |
| `onHandQuantity` | `number` (double) | Yes | 0 or more | `160` | Quantity in the warehouse |
| `reservedQuantity` | `number` (double) | No | 0 or more | `0` | Quantity that is promised to customers |
| `orderedQuantity` | `number` (double) | No | 0 or more | `0` | Quantity that suppliers will deliver |
| `availableQuantity` | `number` (double) | No | Any | `160` | On hand less reserved |

### Model entity fields

The class `BusinessModelStockLevelEntity` extends `BusinessModelItemEntityMetadata<StockLevelAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `STOCK_LEVEL` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
