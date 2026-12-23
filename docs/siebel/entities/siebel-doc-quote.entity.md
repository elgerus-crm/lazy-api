---
type: object
description: Offer with a guaranteed price
x-table: S_DOC_QUOTE
x-area: Quotes, orders and agreements
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - quoteNumber
  - accountId
  - validFrom
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-QUO1
  name:
    type: string
    pattern: \S
    description: Name that people see
    x-column: NAME
    x-unconfirmed: true
    example: Smart valves Lisbon
  entityType:
    type: string
    description: Kind of entity
    example: siebel_doc_quote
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
  quoteNumber:
    type: string
    pattern: \S
    description: Number of the quote
    x-column: QUOTE_NUM
    x-unconfirmed: true
    example: Q-4001
  revision:
    type: integer
    minimum: 0
    default: 1
    description: Version of the quote
    x-column: REV_NUM
    x-unconfirmed: true
    example: 1
  accountId:
    type: string
    description: Account that receives it
    x-column: TARGET_OU_ID
    x-unconfirmed: true
    x-references: siebel_org_ext
    example: 1-ORG1
  contactId:
    type: string
    description: Person who receives it
    x-column: CON_PER_ID
    x-unconfirmed: true
    x-references: siebel_contact
    example: 1-CON1
  opportunityId:
    type: string
    description: Opportunity to which it belongs
    x-column: OPTY_ID
    x-unconfirmed: true
    x-references: siebel_opty
    example: 1-OPT1
  priceListId:
    type: string
    description: Prices that were used
    x-column: PRI_LST_ID
    x-unconfirmed: true
    x-references: siebel_pri_lst
    example: 1-PL1
  paymentTermId:
    type: string
    description: When to pay
    x-column: PAYMENT_TERM_ID
    x-unconfirmed: true
    x-references: siebel_payment_term
    example: 1-PT1
  status:
    type: string
    description: State of the quote
    x-column: STAT_CD
    x-unconfirmed: true
    enum:
      - In Progress
      - Approved
      - Accepted
      - Rejected
      - Expired
    default: In Progress
    example: Accepted
  validFrom:
    type: string
    format: date
    description: First day
    x-column: EFF_START_DT
    x-unconfirmed: true
    example: '2026-04-01'
  validUntil:
    type: string
    format: date
    description: Last day
    x-column: EFF_END_DT
    x-unconfirmed: true
    example: '2026-04-30'
  currency:
    type: string
    description: Currency of all amounts
    x-column: CURCY_CD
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

# SiebelDocQuote Entity Documentation

**Domain:** #api/v1/siebel-doc-quote  
**Version:** v1.0.0

## Overview

Offer with a guaranteed price

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-QUO1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Smart valves Lisbon"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"siebel_doc_quote"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `quoteNumber` | `string` | Yes | matches `\S` | `"Q-4001"` | Number of the quote |
| `revision` | `integer` | No | 0 or more; default `1` | `1` | Version of the quote |
| `accountId` | `string` | Yes | Any | `"1-ORG1"` | Account that receives it |
| `contactId` | `string` | No | Any | `"1-CON1"` | Person who receives it |
| `opportunityId` | `string` | No | Any | `"1-OPT1"` | Opportunity to which it belongs |
| `priceListId` | `string` | No | Any | `"1-PL1"` | Prices that were used |
| `paymentTermId` | `string` | No | Any | `"1-PT1"` | When to pay |
| `status` | `string` | No | `In Progress`, `Approved`, `Accepted`, `Rejected`, `Expired`; default `"In Progress"` | `"Accepted"` | State of the quote |
| `validFrom` | `string` (date) | Yes | Valid date | `"2026-04-01"` | First day |
| `validUntil` | `string` (date) | No | Valid date | `"2026-04-30"` | Last day |
| `currency` | `string` | No | `EUR`, `USD`, `GBP`, `CHF`; default `"EUR"` | `"EUR"` | Currency of all amounts |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelDocQuoteEntity` extends `BusinessModelItemEntityMetadata<SiebelDocQuoteAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_DOC_QUOTE` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
