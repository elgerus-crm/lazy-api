---
type: object
description: Sales orders, service orders, purchase orders and returns; the type tells them apart
x-table: S_ORDER
x-area: Quotes, orders and agreements
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - orderNumber
  - orderTypeId
  - accountId
  - orderDate
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-ORD1
  name:
    type: string
    pattern: \S
    description: Name that people see; the table in Siebel has no such column
    example: Smart valves Lisbon
  entityType:
    type: string
    description: Kind of entity
    example: siebel_order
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
  orderNumber:
    type: string
    pattern: \S
    description: Number of the order
    x-column: ORDER_NUM
    x-unconfirmed: true
    example: O-5001
  revision:
    type: integer
    minimum: 0
    default: 1
    description: Version of the order
    x-column: REV_NUM
    x-unconfirmed: true
    example: 1
  orderTypeId:
    type: string
    description: Kind of order
    x-column: ORDER_TYPE_ID
    x-unconfirmed: true
    x-references: siebel_order_type
    example: 1-OT1
  accountId:
    type: string
    description: Customer, or supplier of a purchase order
    x-column: ACCNT_ID
    x-unconfirmed: true
    x-references: siebel_org_ext
    example: 1-ORG1
  contactId:
    type: string
    description: Person who ordered
    x-column: CONTACT_ID
    x-unconfirmed: true
    x-references: siebel_contact
    example: 1-CON1
  quoteId:
    type: string
    description: Quote that was accepted
    x-column: QUOTE_ID
    x-unconfirmed: true
    x-references: siebel_doc_quote
    example: 1-QUO1
  opportunityId:
    type: string
    description: Opportunity that was won
    x-column: OPTY_ID
    x-unconfirmed: true
    x-references: siebel_opty
    example: 1-OPT1
  serviceRequestId:
    type: string
    description: Service request that needs it
    x-column: SR_ID
    x-unconfirmed: true
    x-references: siebel_srv_req
    example: 1-SR1
  billingAddressId:
    type: string
    description: Address for the invoice
    x-column: BL_ADDR_ID
    x-references: siebel_addr_per
    example: 1-ADR1
  shippingAddressId:
    type: string
    description: Address for the delivery
    x-column: SHIP_ADDR_ID
    x-unconfirmed: true
    x-references: siebel_addr_per
    example: 1-ADR1
  paymentTermId:
    type: string
    description: When to pay
    x-column: PAYMENT_TERM_ID
    x-unconfirmed: true
    x-references: siebel_payment_term
    example: 1-PT1
  status:
    type: string
    description: State of the order
    x-column: STATUS_CD
    x-unconfirmed: true
    enum:
      - Pending
      - Open
      - Shipped
      - Closed
      - Cancelled
    default: Pending
    example: Closed
  orderDate:
    type: string
    format: date
    description: Date of the order
    x-column: ORDER_DT
    x-unconfirmed: true
    example: '2026-04-15'
  requestedShipDate:
    type: string
    format: date
    description: Day on which it should leave
    x-column: REQ_SHIP_DT
    x-unconfirmed: true
    example: '2026-05-11'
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

# SiebelOrder Entity Documentation

**Domain:** #api/v1/siebel-order  
**Version:** v1.0.0

## Overview

Sales orders, service orders, purchase orders and returns; the type tells them apart

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-ORD1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Smart valves Lisbon"` | Name that people see; the table in Siebel has no such column |
| `entityType` | `string` | Yes | Any | `"siebel_order"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `orderNumber` | `string` | Yes | matches `\S` | `"O-5001"` | Number of the order |
| `revision` | `integer` | No | 0 or more; default `1` | `1` | Version of the order |
| `orderTypeId` | `string` | Yes | Any | `"1-OT1"` | Kind of order |
| `accountId` | `string` | Yes | Any | `"1-ORG1"` | Customer, or supplier of a purchase order |
| `contactId` | `string` | No | Any | `"1-CON1"` | Person who ordered |
| `quoteId` | `string` | No | Any | `"1-QUO1"` | Quote that was accepted |
| `opportunityId` | `string` | No | Any | `"1-OPT1"` | Opportunity that was won |
| `serviceRequestId` | `string` | No | Any | `"1-SR1"` | Service request that needs it |
| `billingAddressId` | `string` | No | Any | `"1-ADR1"` | Address for the invoice |
| `shippingAddressId` | `string` | No | Any | `"1-ADR1"` | Address for the delivery |
| `paymentTermId` | `string` | No | Any | `"1-PT1"` | When to pay |
| `status` | `string` | No | `Pending`, `Open`, `Shipped`, `Closed`, `Cancelled`; default `"Pending"` | `"Closed"` | State of the order |
| `orderDate` | `string` (date) | Yes | Valid date | `"2026-04-15"` | Date of the order |
| `requestedShipDate` | `string` (date) | No | Valid date | `"2026-05-11"` | Day on which it should leave |
| `currency` | `string` | No | `EUR`, `USD`, `GBP`, `CHF`; default `"EUR"` | `"EUR"` | Currency of all amounts |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelOrderEntity` extends `BusinessModelItemEntityMetadata<SiebelOrderAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_ORDER` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
