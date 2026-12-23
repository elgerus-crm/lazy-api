---
type: object
description: Amount that a customer owes, or that the own company owes
x-table: S_INVOICE
x-area: Finance and projects
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - invoiceNumber
  - invoiceType
  - accountId
  - invoiceDate
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-INV1
  name:
    type: string
    pattern: \S
    description: Name that people see; the table in Siebel has no such column
    example: Valves and installation in Lisbon
  entityType:
    type: string
    description: Kind of entity
    example: siebel_invoice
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
  invoiceNumber:
    type: string
    pattern: \S
    description: Number of the invoice
    x-column: INVC_NUM
    x-unconfirmed: true
    example: I-1301
  invoiceType:
    type: string
    description: Who must pay
    x-column: INVC_TYPE_CD
    x-unconfirmed: true
    enum:
      - Receivable
      - Payable
    default: Receivable
    example: Receivable
  accountId:
    type: string
    description: Customer or supplier
    x-column: ACCNT_ID
    x-unconfirmed: true
    x-references: siebel_org_ext
    example: 1-ORG1
  orderId:
    type: string
    description: Order that is billed
    x-column: ORDER_ID
    x-unconfirmed: true
    x-references: siebel_order
    example: 1-ORD1
  agreementId:
    type: string
    description: Agreement that is billed
    x-column: AGREEMENT_ID
    x-unconfirmed: true
    x-references: siebel_doc_agree
    example: 1-AGR1
  projectId:
    type: string
    description: Project that is billed
    x-column: PROJ_ID
    x-unconfirmed: true
    x-references: siebel_proj
    example: 1-PRJ1
  status:
    type: string
    description: State of the invoice
    x-column: STATUS_CD
    x-unconfirmed: true
    enum:
      - New
      - Open
      - Partially Paid
      - Paid
      - Cancelled
    default: New
    example: Paid
  invoiceDate:
    type: string
    format: date
    description: Date of the invoice
    x-column: INVC_DT
    x-unconfirmed: true
    example: '2026-05-18'
  dueDate:
    type: string
    format: date
    description: Last day to pay
    x-column: DUE_DT
    x-unconfirmed: true
    example: '2026-06-17'
  totalAmount:
    type: number
    format: double
    minimum: 0
    description: Amount to pay
    x-column: TTL_INVC_AMT
    x-unconfirmed: true
    example: 4900
  currency:
    type: string
    description: Currency of all amounts
    x-column: AMT_CURCY_CD
    x-unconfirmed: true
    enum:
      - EUR
      - USD
      - GBP
      - CHF
    default: EUR
    example: EUR
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelInvoice Entity Documentation

**Domain:** #api/v1/siebel-invoice  
**Version:** v1.0.0

## Overview

Amount that a customer owes, or that the own company owes

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-INV1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Valves and installation in Lisbon"` | Name that people see; the table in Siebel has no such column |
| `entityType` | `string` | Yes | Any | `"siebel_invoice"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `invoiceNumber` | `string` | Yes | matches `\S` | `"I-1301"` | Number of the invoice |
| `invoiceType` | `string` | Yes | `Receivable`, `Payable`; default `"Receivable"` | `"Receivable"` | Who must pay |
| `accountId` | `string` | Yes | Any | `"1-ORG1"` | Customer or supplier |
| `orderId` | `string` | No | Any | `"1-ORD1"` | Order that is billed |
| `agreementId` | `string` | No | Any | `"1-AGR1"` | Agreement that is billed |
| `projectId` | `string` | No | Any | `"1-PRJ1"` | Project that is billed |
| `status` | `string` | No | `New`, `Open`, `Partially Paid`, `Paid`, `Cancelled`; default `"New"` | `"Paid"` | State of the invoice |
| `invoiceDate` | `string` (date) | Yes | Valid date | `"2026-05-18"` | Date of the invoice |
| `dueDate` | `string` (date) | No | Valid date | `"2026-06-17"` | Last day to pay |
| `totalAmount` | `number` (double) | No | 0 or more | `4900` | Amount to pay |
| `currency` | `string` | No | `EUR`, `USD`, `GBP`, `CHF`; default `"EUR"` | `"EUR"` | Currency of all amounts |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelInvoiceEntity` extends `BusinessModelItemEntityMetadata<SiebelInvoiceAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_INVOICE` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
