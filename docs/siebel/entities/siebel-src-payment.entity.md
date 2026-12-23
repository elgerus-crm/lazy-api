---
type: object
description: Money that was received or paid, for invoices or directly for an order
x-table: S_SRC_PAYMENT
x-area: Finance and projects
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - accountId
  - paymentDate
  - amount
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-PAY1
  name:
    type: string
    pattern: \S
    description: Name that people see; the table in Siebel has no such column
    example: Payment of I-1301
  entityType:
    type: string
    description: Kind of entity
    example: siebel_src_payment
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
    description: Who paid or was paid
    x-column: ACCNT_ID
    x-unconfirmed: true
    x-references: siebel_org_ext
    example: 1-ORG1
  invoiceId:
    type: string
    description: Invoice that is settled
    x-column: INVOICE_ID
    x-unconfirmed: true
    x-references: siebel_invoice
    example: 1-INV1
  orderId:
    type: string
    description: Order that is settled directly
    x-column: ORDER_ID
    x-unconfirmed: true
    x-references: siebel_order
    example: 1-ORD2
  paymentMethod:
    type: string
    description: How it was paid
    x-column: PAY_TYPE_CD
    x-unconfirmed: true
    enum:
      - Bank transfer
      - Credit card
      - Direct debit
      - Cash
    example: Bank transfer
  status:
    type: string
    description: State of the payment
    x-column: PAY_STAT_CD
    x-unconfirmed: true
    enum:
      - Pending
      - Settled
      - Failed
    default: Pending
    example: Settled
  paymentDate:
    type: string
    format: date
    description: Day of the payment
    x-column: PAY_DT
    x-unconfirmed: true
    example: '2026-06-12'
  amount:
    type: number
    format: double
    minimum: 0
    description: Amount of the payment
    x-column: PAY_AMT
    x-unconfirmed: true
    example: 4900
  currency:
    type: string
    description: Currency of the amount
    x-column: PAY_CURCY_CD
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

# SiebelSrcPayment Entity Documentation

**Domain:** #api/v1/siebel-src-payment  
**Version:** v1.0.0

## Overview

Money that was received or paid, for invoices or directly for an order

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-PAY1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Payment of I-1301"` | Name that people see; the table in Siebel has no such column |
| `entityType` | `string` | Yes | Any | `"siebel_src_payment"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `accountId` | `string` | Yes | Any | `"1-ORG1"` | Who paid or was paid |
| `invoiceId` | `string` | No | Any | `"1-INV1"` | Invoice that is settled |
| `orderId` | `string` | No | Any | `"1-ORD2"` | Order that is settled directly |
| `paymentMethod` | `string` | No | `Bank transfer`, `Credit card`, `Direct debit`, `Cash` | `"Bank transfer"` | How it was paid |
| `status` | `string` | No | `Pending`, `Settled`, `Failed`; default `"Pending"` | `"Settled"` | State of the payment |
| `paymentDate` | `string` (date) | Yes | Valid date | `"2026-06-12"` | Day of the payment |
| `amount` | `number` (double) | Yes | 0 or more | `4900` | Amount of the payment |
| `currency` | `string` | No | `EUR`, `USD`, `GBP`, `CHF`; default `"EUR"` | `"EUR"` | Currency of the amount |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelSrcPaymentEntity` extends `BusinessModelItemEntityMetadata<SiebelSrcPaymentAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_SRC_PAYMENT` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
