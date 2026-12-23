---
type: object
description: Money that was received or paid
x-area: Finance
x-based-on:
  - HubSpot Payment
  - Odoo account.payment
  - ERPNext Payment Entry
  - Siebel Payment (S_SRC_PAYMENT)
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - accountId
  - direction
  - status
  - paymentDate
  - amount
  - currency
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    example: pay_1
  name:
    type: string
    pattern: \S
    description: Number of the document
    example: PAY-2026-0001
  entityType:
    type: string
    description: Kind of entity
    example: payment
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
    x-references: account
    example: acc_67890
  invoiceId:
    type: string
    description: Invoice that is settled
    x-references: invoice
    example: inv_1
  direction:
    type: string
    description: Whether money comes in or goes out
    enum:
      - incoming
      - outgoing
    default: incoming
    example: incoming
  method:
    type: string
    description: How it was paid
    enum:
      - bank transfer
      - card
      - direct debit
      - cash
    example: bank transfer
  status:
    type: string
    description: State of the payment
    enum:
      - pending
      - completed
      - failed
      - refunded
    default: pending
    example: completed
  paymentDate:
    type: string
    format: date
    description: Day of the payment
    example: '2026-06-29'
  amount:
    type: number
    format: double
    minimum: 0
    description: Amount of the payment
    example: 5000
  currency:
    $ref: '#/components/schemas/CurrencyCode'
  reference:
    type: string
    description: Text of the bank or card company
    example: INV-2026-0001 part 1
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# Payment Entity Documentation

**Domain:** #api/v1/payment  
**Version:** v1.0.0

## Overview

Money that was received or paid

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"pay_1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"PAY-2026-0001"` | Number of the document |
| `entityType` | `string` | Yes | Any | `"payment"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `accountId` | `string` | Yes | Any | `"acc_67890"` | Who paid or was paid |
| `invoiceId` | `string` | No | Any | `"inv_1"` | Invoice that is settled |
| `direction` | `string` | Yes | `incoming`, `outgoing`; default `"incoming"` | `"incoming"` | Whether money comes in or goes out |
| `method` | `string` | No | `bank transfer`, `card`, `direct debit`, `cash` | `"bank transfer"` | How it was paid |
| `status` | `string` | Yes | `pending`, `completed`, `failed`, `refunded`; default `"pending"` | `"completed"` | State of the payment |
| `paymentDate` | `string` (date) | Yes | Valid date | `"2026-06-29"` | Day of the payment |
| `amount` | `number` (double) | Yes | 0 or more | `5000` | Amount of the payment |
| `currency` | `CurrencyCode` | Yes | `EUR`, `USD`, `GBP`, `CHF`, `SEK`; default `"EUR"` | `"EUR"` | Three-letter ISO 4217 code of a currency |
| `reference` | `string` | No | Any | `"INV-2026-0001 part 1"` | Text of the bank or card company |

### Model entity fields

The class `BusinessModelPaymentEntity` extends `BusinessModelItemEntityMetadata<PaymentAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `PAYMENT` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
