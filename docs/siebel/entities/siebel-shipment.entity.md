---
type: object
description: Products of an order that travel together
x-table: S_SHIPMENT
x-area: Inventory
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - shipmentNumber
  - orderId
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-SHP1
  name:
    type: string
    pattern: \S
    description: Name that people see; the table in Siebel has no such column
    example: Valves to Lisbon
  entityType:
    type: string
    description: Kind of entity
    example: siebel_shipment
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
  shipmentNumber:
    type: string
    pattern: \S
    description: Number of the shipment
    x-column: SHIPMENT_NUM
    x-unconfirmed: true
    example: SH-1101
  orderId:
    type: string
    description: Order that is delivered
    x-column: ORDER_ID
    x-unconfirmed: true
    x-references: siebel_order
    example: 1-ORD1
  sourceLocationId:
    type: string
    description: Place from which it leaves
    x-column: SRC_INVLOC_ID
    x-unconfirmed: true
    x-references: siebel_invloc
    example: 1-LOC1
  status:
    type: string
    description: State of the shipment
    x-column: STATUS_CD
    x-unconfirmed: true
    enum:
      - Planned
      - Shipped
      - Received
    default: Planned
    example: Received
  shippedDate:
    type: string
    format: date
    description: Day on which it left
    x-column: SHIP_DT
    x-unconfirmed: true
    example: '2026-05-11'
  carrier:
    type: string
    description: Company that transports it
    x-column: CARRIER_CD
    x-unconfirmed: true
    example: Example Express
  trackingNumber:
    type: string
    description: Number with which the carrier finds it
    x-column: WAYBILL_NUM
    x-unconfirmed: true
    example: EX-1101
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelShipment Entity Documentation

**Domain:** #api/v1/siebel-shipment  
**Version:** v1.0.0

## Overview

Products of an order that travel together

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-SHP1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Valves to Lisbon"` | Name that people see; the table in Siebel has no such column |
| `entityType` | `string` | Yes | Any | `"siebel_shipment"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `shipmentNumber` | `string` | Yes | matches `\S` | `"SH-1101"` | Number of the shipment |
| `orderId` | `string` | Yes | Any | `"1-ORD1"` | Order that is delivered |
| `sourceLocationId` | `string` | No | Any | `"1-LOC1"` | Place from which it leaves |
| `status` | `string` | No | `Planned`, `Shipped`, `Received`; default `"Planned"` | `"Received"` | State of the shipment |
| `shippedDate` | `string` (date) | No | Valid date | `"2026-05-11"` | Day on which it left |
| `carrier` | `string` | No | Any | `"Example Express"` | Company that transports it |
| `trackingNumber` | `string` | No | Any | `"EX-1101"` | Number with which the carrier finds it |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelShipmentEntity` extends `BusinessModelItemEntityMetadata<SiebelShipmentAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_SHIPMENT` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
