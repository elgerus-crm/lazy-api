---
type: object
description: Order that the own company sends to a supplier
x-area: Purchasing
x-based-on:
  - Odoo purchase.order
  - ERPNext Purchase Order
  - Siebel Order of type purchase order (S_ORDER)
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - supplierId
  - status
  - receiptStatus
  - billingStatus
  - orderDate
  - currency
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    example: por_1
  name:
    type: string
    pattern: \S
    description: Number of the document
    example: PO-2026-0001
  entityType:
    type: string
    description: Kind of entity
    example: purchase_order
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
  supplierId:
    type: string
    description: Account that delivers
    x-references: account
    example: acc_67892
  contactId:
    type: string
    description: Person at the supplier
    x-references: contact
    example: con_67893
  ownerId:
    type: string
    description: Employee who orders
    x-references: employee
    example: emp_4
  warehouseId:
    type: string
    description: Warehouse that receives the goods
    x-references: warehouse
    example: whs_1
  status:
    type: string
    description: State of the order
    enum:
      - draft
      - ordered
      - completed
      - cancelled
    default: draft
    example: ordered
  receiptStatus:
    type: string
    description: How much has arrived
    enum:
      - open
      - partial
      - received
    default: open
    example: partial
  billingStatus:
    type: string
    description: How much was invoiced
    enum:
      - open
      - partial
      - invoiced
    default: open
    example: partial
  orderDate:
    type: string
    format: date
    description: Date of the order
    example: '2026-04-22'
  expectedDate:
    type: string
    format: date
    description: Day on which the goods should arrive
    example: '2026-05-15'
  supplierReference:
    type: string
    description: Order number of the supplier
    example: NC-55102
  paymentTerms:
    type: string
    description: When to pay
    enum:
      - prepaid
      - on receipt
      - 14 days
      - 30 days
      - 60 days
    example: 30 days
  currency:
    $ref: '#/components/schemas/CurrencyCode'
  subtotalAmount:
    type: number
    format: double
    minimum: 0
    description: Sum of the lines without tax
    example: 6200
  taxAmount:
    type: number
    format: double
    minimum: 0
    description: Sum of the taxes
    example: 1302
  totalAmount:
    type: number
    format: double
    minimum: 0
    description: Amount with tax
    example: 7502
  notes:
    type: string
    description: Internal notes
    example: Four gateways are late
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# PurchaseOrder Entity Documentation

**Domain:** #api/v1/purchase-order  
**Version:** v1.0.0

## Overview

Order that the own company sends to a supplier

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"por_1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"PO-2026-0001"` | Number of the document |
| `entityType` | `string` | Yes | Any | `"purchase_order"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `supplierId` | `string` | Yes | Any | `"acc_67892"` | Account that delivers |
| `contactId` | `string` | No | Any | `"con_67893"` | Person at the supplier |
| `ownerId` | `string` | No | Any | `"emp_4"` | Employee who orders |
| `warehouseId` | `string` | No | Any | `"whs_1"` | Warehouse that receives the goods |
| `status` | `string` | Yes | `draft`, `ordered`, `completed`, `cancelled`; default `"draft"` | `"ordered"` | State of the order |
| `receiptStatus` | `string` | Yes | `open`, `partial`, `received`; default `"open"` | `"partial"` | How much has arrived |
| `billingStatus` | `string` | Yes | `open`, `partial`, `invoiced`; default `"open"` | `"partial"` | How much was invoiced |
| `orderDate` | `string` (date) | Yes | Valid date | `"2026-04-22"` | Date of the order |
| `expectedDate` | `string` (date) | No | Valid date | `"2026-05-15"` | Day on which the goods should arrive |
| `supplierReference` | `string` | No | Any | `"NC-55102"` | Order number of the supplier |
| `paymentTerms` | `string` | No | `prepaid`, `on receipt`, `14 days`, `30 days`, `60 days` | `"30 days"` | When to pay |
| `currency` | `CurrencyCode` | Yes | `EUR`, `USD`, `GBP`, `CHF`, `SEK`; default `"EUR"` | `"EUR"` | Three-letter ISO 4217 code of a currency |
| `subtotalAmount` | `number` (double) | No | 0 or more | `6200` | Sum of the lines without tax |
| `taxAmount` | `number` (double) | No | 0 or more | `1302` | Sum of the taxes |
| `totalAmount` | `number` (double) | No | 0 or more | `7502` | Amount with tax |
| `notes` | `string` | No | Any | `"Four gateways are late"` | Internal notes |

### Model entity fields

The class `BusinessModelPurchaseOrderEntity` extends `BusinessModelItemEntityMetadata<PurchaseOrderAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `PURCHASE_ORDER` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
