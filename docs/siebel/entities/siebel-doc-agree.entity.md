---
type: object
description: Contract with an account, such as a service agreement
x-table: S_DOC_AGREE
x-area: Quotes, orders and agreements
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - agreementNumber
  - agreementType
  - accountId
  - validFrom
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-AGR1
  name:
    type: string
    pattern: \S
    description: Name that people see
    x-column: NAME
    x-unconfirmed: true
    example: Service for the valves in Lisbon
  entityType:
    type: string
    description: Kind of entity
    example: siebel_doc_agree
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
  agreementNumber:
    type: string
    pattern: \S
    description: Number of the agreement
    x-column: AGREE_NUM
    x-unconfirmed: true
    example: AG-6001
  agreementType:
    type: string
    description: Kind of agreement
    x-column: AGREE_CD
    x-unconfirmed: true
    enum:
      - Service Agreement
      - Sales Agreement
      - Subscription
    default: Service Agreement
    example: Service Agreement
  accountId:
    type: string
    description: Account
    x-column: TARGET_OU_ID
    x-unconfirmed: true
    x-references: siebel_org_ext
    example: 1-ORG1
  contactId:
    type: string
    description: Person who signed
    x-column: CON_PER_ID
    x-unconfirmed: true
    x-references: siebel_contact
    example: 1-CON1
  paymentTermId:
    type: string
    description: When to pay
    x-column: PAYMENT_TERM_ID
    x-unconfirmed: true
    x-references: siebel_payment_term
    example: 1-PT2
  status:
    type: string
    description: State of the agreement
    x-column: STAT_CD
    x-unconfirmed: true
    enum:
      - In Progress
      - Current
      - Expired
      - Cancelled
    default: In Progress
    example: Current
  validFrom:
    type: string
    format: date
    description: First day
    x-column: EFF_START_DT
    x-unconfirmed: true
    example: '2026-06-01'
  validUntil:
    type: string
    format: date
    description: Last day
    x-column: EFF_END_DT
    x-unconfirmed: true
    example: '2027-05-31'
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

# SiebelDocAgree Entity Documentation

**Domain:** #api/v1/siebel-doc-agree  
**Version:** v1.0.0

## Overview

Contract with an account, such as a service agreement

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-AGR1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Service for the valves in Lisbon"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"siebel_doc_agree"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `agreementNumber` | `string` | Yes | matches `\S` | `"AG-6001"` | Number of the agreement |
| `agreementType` | `string` | Yes | `Service Agreement`, `Sales Agreement`, `Subscription`; default `"Service Agreement"` | `"Service Agreement"` | Kind of agreement |
| `accountId` | `string` | Yes | Any | `"1-ORG1"` | Account |
| `contactId` | `string` | No | Any | `"1-CON1"` | Person who signed |
| `paymentTermId` | `string` | No | Any | `"1-PT2"` | When to pay |
| `status` | `string` | No | `In Progress`, `Current`, `Expired`, `Cancelled`; default `"In Progress"` | `"Current"` | State of the agreement |
| `validFrom` | `string` (date) | Yes | Valid date | `"2026-06-01"` | First day |
| `validUntil` | `string` (date) | No | Valid date | `"2027-05-31"` | Last day |
| `currency` | `string` | No | `EUR`, `USD`, `GBP`, `CHF`; default `"EUR"` | `"EUR"` | Currency of all amounts |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelDocAgreeEntity` extends `BusinessModelItemEntityMetadata<SiebelDocAgreeAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_DOC_AGREE` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
