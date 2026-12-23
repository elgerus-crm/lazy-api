---
type: object
description: Order of a customer that must be delivered and invoiced
x-area: Sales
x-based-on:
  - Salesforce Order
  - Dynamics 365 Order
  - HubSpot Order
  - Odoo sale.order
  - ERPNext Sales Order
  - Siebel Order (S_ORDER)
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - accountId
  - status
  - deliveryStatus
  - billingStatus
  - orderDate
  - currency
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    example: sor_1
  name:
    type: string
    pattern: \S
    description: Number of the document
    example: SO-2026-0001
  entityType:
    type: string
    description: Kind of entity
    example: sales_order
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
    description: Customer
    x-references: account
    example: acc_67890
  contactId:
    type: string
    description: Person who ordered
    x-references: contact
    example: con_67890
  quoteId:
    type: string
    description: Quote that was accepted
    x-references: quote
    example: quo_1
  opportunityId:
    type: string
    description: Opportunity that was won
    x-references: opportunity
    example: opp_1
  ownerId:
    type: string
    description: Employee who is responsible
    x-references: employee
    example: emp_2
  warehouseId:
    type: string
    description: Warehouse that delivers
    x-references: warehouse
    example: whs_1
  billingAddressId:
    type: string
    description: Address for the invoice
    x-references: address
    example: adr_12345
  shippingAddressId:
    type: string
    description: Address for the delivery
    x-references: address
    example: adr_12346
  status:
    type: string
    description: State of the order
    enum:
      - draft
      - confirmed
      - completed
      - cancelled
    default: draft
    example: confirmed
  deliveryStatus:
    type: string
    description: How much was delivered
    enum:
      - open
      - partial
      - delivered
    default: open
    example: partial
  billingStatus:
    type: string
    description: How much was invoiced
    enum:
      - open
      - partial
      - invoiced
    default: open
    example: partial
  orderDate:
    type: string
    format: date
    description: Date of the order
    example: '2026-04-21'
  requestedDeliveryDate:
    type: string
    format: date
    description: Day on which the customer needs it
    example: '2026-05-29'
  customerReference:
    type: string
    description: Order number of the customer
    example: ACME-7781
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
    description: Internal notes
    example: Two gateways follow when the supplier delivers
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SalesOrder Entity Documentation

**Domain:** #api/v1/sales-order  
**Version:** v1.0.0

## Overview

Order of a customer that must be delivered and invoiced

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"sor_1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"SO-2026-0001"` | Number of the document |
| `entityType` | `string` | Yes | Any | `"sales_order"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `accountId` | `string` | Yes | Any | `"acc_67890"` | Customer |
| `contactId` | `string` | No | Any | `"con_67890"` | Person who ordered |
| `quoteId` | `string` | No | Any | `"quo_1"` | Quote that was accepted |
| `opportunityId` | `string` | No | Any | `"opp_1"` | Opportunity that was won |
| `ownerId` | `string` | No | Any | `"emp_2"` | Employee who is responsible |
| `warehouseId` | `string` | No | Any | `"whs_1"` | Warehouse that delivers |
| `billingAddressId` | `string` | No | Any | `"adr_12345"` | Address for the invoice |
| `shippingAddressId` | `string` | No | Any | `"adr_12346"` | Address for the delivery |
| `status` | `string` | Yes | `draft`, `confirmed`, `completed`, `cancelled`; default `"draft"` | `"confirmed"` | State of the order |
| `deliveryStatus` | `string` | Yes | `open`, `partial`, `delivered`; default `"open"` | `"partial"` | How much was delivered |
| `billingStatus` | `string` | Yes | `open`, `partial`, `invoiced`; default `"open"` | `"partial"` | How much was invoiced |
| `orderDate` | `string` (date) | Yes | Valid date | `"2026-04-21"` | Date of the order |
| `requestedDeliveryDate` | `string` (date) | No | Valid date | `"2026-05-29"` | Day on which the customer needs it |
| `customerReference` | `string` | No | Any | `"ACME-7781"` | Order number of the customer |
| `paymentTerms` | `string` | No | `prepaid`, `on receipt`, `14 days`, `30 days`, `60 days` | `"30 days"` | When to pay |
| `currency` | `CurrencyCode` | Yes | `EUR`, `USD`, `GBP`, `CHF`, `SEK`; default `"EUR"` | `"EUR"` | Three-letter ISO 4217 code of a currency |
| `subtotalAmount` | `number` (double) | No | 0 or more | `7772` | Sum of the lines without tax |
| `taxAmount` | `number` (double) | No | 0 or more | `1632.12` | Sum of the taxes |
| `totalAmount` | `number` (double) | No | 0 or more | `9404.12` | Amount with tax |
| `notes` | `string` | No | Any | `"Two gateways follow when the supplier delivers"` | Internal notes |

### Model entity fields

The class `BusinessModelSalesOrderEntity` extends `BusinessModelItemEntityMetadata<SalesOrderAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SALES_ORDER` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
