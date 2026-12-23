---
type: object
description: Products that leave a warehouse together for a customer
x-area: Inventory
x-based-on:
  - Salesforce Shipment
  - Odoo stock.picking
  - ERPNext Delivery Note and Shipment
  - Siebel Shipment (S_SHIPMENT)
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - salesOrderId
  - status
  - plannedDate
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    example: shp_1
  name:
    type: string
    pattern: \S
    description: Number of the document
    example: SH-2026-0001
  entityType:
    type: string
    description: Kind of entity
    example: shipment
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
  salesOrderId:
    type: string
    description: Order that is delivered
    x-references: sales_order
    example: sor_1
  warehouseId:
    type: string
    description: Warehouse from which the products leave
    x-references: warehouse
    example: whs_1
  addressId:
    type: string
    description: Address of the delivery
    x-references: address
    example: adr_12346
  status:
    type: string
    description: State of the shipment
    enum:
      - planned
      - packed
      - shipped
      - delivered
      - cancelled
    default: planned
    example: delivered
  plannedDate:
    type: string
    format: date
    description: Day on which it should leave
    example: '2026-05-27'
  shippedDate:
    type: string
    format: date
    description: Day on which it left
    example: '2026-05-27'
  deliveredDate:
    type: string
    format: date
    description: Day on which it arrived
    example: '2026-05-28'
  carrier:
    type: string
    description: Company that transports it
    example: Example Express
  trackingNumber:
    type: string
    description: Number with which the carrier finds it
    example: EX-0001-7781
  weightKg:
    type: number
    format: double
    minimum: 0
    description: Weight in kilograms
    example: 16.2
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# Shipment Entity Documentation

**Domain:** #api/v1/shipment  
**Version:** v1.0.0

## Overview

Products that leave a warehouse together for a customer

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"shp_1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"SH-2026-0001"` | Number of the document |
| `entityType` | `string` | Yes | Any | `"shipment"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `salesOrderId` | `string` | Yes | Any | `"sor_1"` | Order that is delivered |
| `warehouseId` | `string` | No | Any | `"whs_1"` | Warehouse from which the products leave |
| `addressId` | `string` | No | Any | `"adr_12346"` | Address of the delivery |
| `status` | `string` | Yes | `planned`, `packed`, `shipped`, `delivered`, `cancelled`; default `"planned"` | `"delivered"` | State of the shipment |
| `plannedDate` | `string` (date) | Yes | Valid date | `"2026-05-27"` | Day on which it should leave |
| `shippedDate` | `string` (date) | No | Valid date | `"2026-05-27"` | Day on which it left |
| `deliveredDate` | `string` (date) | No | Valid date | `"2026-05-28"` | Day on which it arrived |
| `carrier` | `string` | No | Any | `"Example Express"` | Company that transports it |
| `trackingNumber` | `string` | No | Any | `"EX-0001-7781"` | Number with which the carrier finds it |
| `weightKg` | `number` (double) | No | 0 or more | `16.2` | Weight in kilograms |

### Model entity fields

The class `BusinessModelShipmentEntity` extends `BusinessModelItemEntityMetadata<ShipmentAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SHIPMENT` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
