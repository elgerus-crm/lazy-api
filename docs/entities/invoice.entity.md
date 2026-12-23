---
type: object
description: Bill to a customer or from a supplier, or a credit
x-area: Finance
x-based-on:
  - Dynamics 365 Invoice
  - HubSpot Invoice
  - Odoo account.move
  - ERPNext Sales Invoice and Purchase Invoice
  - Siebel Invoice (S_INVOICE)
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - accountId
  - invoiceType
  - status
  - invoiceDate
  - dueDate
  - currency
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    example: inv_1
  name:
    type: string
    pattern: \S
    description: Number of the document
    example: INV-2026-0001
  entityType:
    type: string
    description: Kind of entity
    example: invoice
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
  accountId:
    type: string
    description: Customer or supplier
    x-references: account
    example: acc_67890
  contactId:
    type: string
    description: Person who receives it
    x-references: contact
    example: con_67891
  salesOrderId:
    type: string
    description: Order that is billed
    x-references: sales_order
    example: sor_1
  purchaseOrderId:
    type: string
    description: Own order that the supplier bills
    x-references: purchase_order
    example: por_1
  contractId:
    type: string
    description: Contract that is billed
    x-references: contract
    example: ctr_1
  invoiceType:
    type: string
    description: Kind of invoice
    enum:
      - sales
      - purchase
      - credit
    default: sales
    example: sales
  status:
    type: string
    description: State of the invoice
    enum:
      - draft
      - posted
      - partially paid
      - paid
      - cancelled
    default: draft
    example: partially paid
  invoiceDate:
    type: string
    format: date
    description: Date of the invoice
    example: '2026-06-01'
  dueDate:
    type: string
    format: date
    description: Last day to pay
    example: '2026-07-01'
  currency:
    $ref: '#/components/schemas/CurrencyCode'
  subtotalAmount:
    type: number
    format: double
    minimum: 0
    description: Sum of the lines without tax
    example: 7132
  taxAmount:
    type: number
    format: double
    minimum: 0
    description: Sum of the taxes
    example: 1497.72
  totalAmount:
    type: number
    format: double
    minimum: 0
    description: Amount with tax
    example: 8629.72
  paidAmount:
    type: number
    format: double
    minimum: 0
    description: Sum of the payments
    example: 5000
  openAmount:
    type: number
    format: double
    minimum: 0
    description: Total less the payments
    example: 3629.72
  notes:
    type: string
    description: Text on the invoice
    example: Delivered goods and installation
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# Invoice Entity Documentation

**Domain:** #api/v1/invoice  
**Version:** v1.0.0

## Overview

Bill to a customer or from a supplier, or a credit

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"inv_1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"INV-2026-0001"` | Number of the document |
| `entityType` | `string` | Yes | Any | `"invoice"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `accountId` | `string` | Yes | Any | `"acc_67890"` | Customer or supplier |
| `contactId` | `string` | No | Any | `"con_67891"` | Person who receives it |
| `salesOrderId` | `string` | No | Any | `"sor_1"` | Order that is billed |
| `purchaseOrderId` | `string` | No | Any | `"por_1"` | Own order that the supplier bills |
| `contractId` | `string` | No | Any | `"ctr_1"` | Contract that is billed |
| `invoiceType` | `string` | Yes | `sales`, `purchase`, `credit`; default `"sales"` | `"sales"` | Kind of invoice |
| `status` | `string` | Yes | `draft`, `posted`, `partially paid`, `paid`, `cancelled`; default `"draft"` | `"partially paid"` | State of the invoice |
| `invoiceDate` | `string` (date) | Yes | Valid date | `"2026-06-01"` | Date of the invoice |
| `dueDate` | `string` (date) | Yes | Valid date | `"2026-07-01"` | Last day to pay |
| `currency` | `CurrencyCode` | Yes | `EUR`, `USD`, `GBP`, `CHF`, `SEK`; default `"EUR"` | `"EUR"` | Three-letter ISO 4217 code of a currency |
| `subtotalAmount` | `number` (double) | No | 0 or more | `7132` | Sum of the lines without tax |
| `taxAmount` | `number` (double) | No | 0 or more | `1497.72` | Sum of the taxes |
| `totalAmount` | `number` (double) | No | 0 or more | `8629.72` | Amount with tax |
| `paidAmount` | `number` (double) | No | 0 or more | `5000` | Sum of the payments |
| `openAmount` | `number` (double) | No | 0 or more | `3629.72` | Total less the payments |
| `notes` | `string` | No | Any | `"Delivered goods and installation"` | Text on the invoice |

### Model entity fields

The class `BusinessModelInvoiceEntity` extends `BusinessModelItemEntityMetadata<InvoiceAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `INVOICE` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
