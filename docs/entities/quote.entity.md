---
type: object
description: Offer with fixed prices that is sent to an account
x-area: Sales
x-based-on:
  - Salesforce Quote
  - Dynamics 365 Quote
  - HubSpot Quote
  - Odoo sale.order (state draft or sent)
  - ERPNext Quotation
  - Siebel Quote (S_DOC_QUOTE)
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - accountId
  - status
  - quoteDate
  - currency
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    example: quo_1
  name:
    type: string
    pattern: \S
    description: Number of the document
    example: QT-2026-0001
  entityType:
    type: string
    description: Kind of entity
    example: quote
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
    description: Account that receives the offer
    x-references: account
    example: acc_67890
  contactId:
    type: string
    description: Person who receives the offer
    x-references: contact
    example: con_67890
  opportunityId:
    type: string
    description: Opportunity to which it belongs
    x-references: opportunity
    example: opp_1
  priceListId:
    type: string
    description: Prices that were used
    x-references: price_list
    example: prl_2
  ownerId:
    type: string
    description: Employee who is responsible
    x-references: employee
    example: emp_2
  status:
    type: string
    description: State of the offer
    enum:
      - draft
      - sent
      - accepted
      - rejected
      - expired
    default: draft
    example: accepted
  quoteDate:
    type: string
    format: date
    description: Date of the offer
    example: '2026-04-07'
  validUntil:
    type: string
    format: date
    description: Last day on which it can be accepted
    example: '2026-05-07'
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
    example: 7772
  taxAmount:
    type: number
    format: double
    minimum: 0
    description: Sum of the taxes
    example: 1632.12
  totalAmount:
    type: number
    format: double
    minimum: 0
    description: Amount with tax
    example: 9404.12
  notes:
    type: string
    description: Text for the customer
    example: Installation on two working days
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# Quote Entity Documentation

**Domain:** #api/v1/quote  
**Version:** v1.0.0

## Overview

Offer with fixed prices that is sent to an account

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"quo_1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"QT-2026-0001"` | Number of the document |
| `entityType` | `string` | Yes | Any | `"quote"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `accountId` | `string` | Yes | Any | `"acc_67890"` | Account that receives the offer |
| `contactId` | `string` | No | Any | `"con_67890"` | Person who receives the offer |
| `opportunityId` | `string` | No | Any | `"opp_1"` | Opportunity to which it belongs |
| `priceListId` | `string` | No | Any | `"prl_2"` | Prices that were used |
| `ownerId` | `string` | No | Any | `"emp_2"` | Employee who is responsible |
| `status` | `string` | Yes | `draft`, `sent`, `accepted`, `rejected`, `expired`; default `"draft"` | `"accepted"` | State of the offer |
| `quoteDate` | `string` (date) | Yes | Valid date | `"2026-04-07"` | Date of the offer |
| `validUntil` | `string` (date) | No | Valid date | `"2026-05-07"` | Last day on which it can be accepted |
| `paymentTerms` | `string` | No | `prepaid`, `on receipt`, `14 days`, `30 days`, `60 days` | `"30 days"` | When to pay |
| `currency` | `CurrencyCode` | Yes | `EUR`, `USD`, `GBP`, `CHF`, `SEK`; default `"EUR"` | `"EUR"` | Three-letter ISO 4217 code of a currency |
| `subtotalAmount` | `number` (double) | No | 0 or more | `7772` | Sum of the lines without tax |
| `taxAmount` | `number` (double) | No | 0 or more | `1632.12` | Sum of the taxes |
| `totalAmount` | `number` (double) | No | 0 or more | `9404.12` | Amount with tax |
| `notes` | `string` | No | Any | `"Installation on two working days"` | Text for the customer |

### Model entity fields

The class `BusinessModelQuoteEntity` extends `BusinessModelItemEntityMetadata<QuoteAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `QUOTE` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
