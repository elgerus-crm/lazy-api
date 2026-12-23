---
type: object
description: Product in an invoice
x-table: S_INVOICE_ITEM
x-area: Finance and projects
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - invoiceId
  - quantity
  - unitPrice
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-II1
  name:
    type: string
    pattern: \S
    description: Name that people see; the table in Siebel has no such column
    example: Smart valve
  entityType:
    type: string
    description: Kind of entity
    example: siebel_invoice_item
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
  invoiceId:
    type: string
    description: Invoice that has the item
    x-column: INVOICE_ID
    x-unconfirmed: true
    x-references: siebel_invoice
    example: 1-INV1
  productId:
    type: string
    description: Product
    x-column: PROD_ID
    x-unconfirmed: true
    x-references: siebel_prod_int
    example: 1-PRD1
  quantity:
    type: number
    format: double
    minimum: 0
    description: Quantity
    x-column: QTY
    x-unconfirmed: true
    example: 20
  unitPrice:
    type: number
    format: double
    minimum: 0
    description: Price of one unit
    x-column: UNIT_PRI
    x-unconfirmed: true
    example: 220
  itemAmount:
    type: number
    format: double
    minimum: 0
    description: Quantity times price
    x-column: ITEM_AMT
    x-unconfirmed: true
    example: 4400
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelInvoiceItem Entity Documentation

**Domain:** #api/v1/siebel-invoice-item  
**Version:** v1.0.0

## Overview

Product in an invoice

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-II1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Smart valve"` | Name that people see; the table in Siebel has no such column |
| `entityType` | `string` | Yes | Any | `"siebel_invoice_item"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `invoiceId` | `string` | Yes | Any | `"1-INV1"` | Invoice that has the item |
| `productId` | `string` | No | Any | `"1-PRD1"` | Product |
| `quantity` | `number` (double) | Yes | 0 or more | `20` | Quantity |
| `unitPrice` | `number` (double) | Yes | 0 or more | `220` | Price of one unit |
| `itemAmount` | `number` (double) | No | 0 or more | `4400` | Quantity times price |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelInvoiceItemEntity` extends `BusinessModelItemEntityMetadata<SiebelInvoiceItemAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_INVOICE_ITEM` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
