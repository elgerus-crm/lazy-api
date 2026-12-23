---
type: object
description: When an amount must be paid
x-table: S_PAYMENT_TERM
x-area: Quotes, orders and agreements
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - numberOfDays
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-PT1
  name:
    type: string
    pattern: \S
    description: Name that people see
    x-column: NAME
    x-unconfirmed: true
    example: 30 days
  entityType:
    type: string
    description: Kind of entity
    example: siebel_payment_term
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
  numberOfDays:
    type: integer
    minimum: 0
    description: Days until the payment
    x-column: NUM_DAYS
    x-unconfirmed: true
    example: 30
  description:
    type: string
    description: Text for documents
    x-column: DESC_TEXT
    x-unconfirmed: true
    example: Payable within 30 days
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelPaymentTerm Entity Documentation

**Domain:** #api/v1/siebel-payment-term  
**Version:** v1.0.0

## Overview

When an amount must be paid

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-PT1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"30 days"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"siebel_payment_term"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `numberOfDays` | `integer` | Yes | 0 or more | `30` | Days until the payment |
| `description` | `string` | No | Any | `"Payable within 30 days"` | Text for documents |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelPaymentTermEntity` extends `BusinessModelItemEntityMetadata<SiebelPaymentTermAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_PAYMENT_TERM` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
