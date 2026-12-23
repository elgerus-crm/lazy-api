---
type: object
description: Product in a quote
x-area: Sales
x-based-on:
  - Salesforce QuoteLineItem
  - Dynamics 365 QuoteProduct
  - HubSpot Line item
  - Odoo sale.order.line
  - ERPNext Quotation Item
  - Siebel Quote Item (S_QUOTE_ITEM)
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - quoteId
  - productId
  - quantity
  - unitPrice
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    example: qul_1_1
  name:
    type: string
    pattern: \S
    description: Name of the product
    example: Temperature sensor
  entityType:
    type: string
    description: Kind of entity
    example: quote_line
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
  quoteId:
    type: string
    description: Document that has the line
    x-references: quote
    example: quo_1
  productId:
    type: string
    description: Product or service
    x-references: product
    example: prd_1
  description:
    type: string
    description: Text that replaces the product name
    example: With mounting plate
  quantity:
    type: number
    format: double
    minimum: 0
    description: Quantity in the unit of the product
    example: 120
  unitPrice:
    type: number
    format: double
    minimum: 0
    description: Price of one unit without tax
    example: 49
  discountPercent:
    type: number
    format: double
    minimum: 0
    maximum: 100
    description: Discount on the price
    example: 10
  taxPercent:
    type: number
    format: double
    minimum: 0
    maximum: 100
    description: Tax rate
    example: 21
  lineAmount:
    type: number
    format: double
    minimum: 0
    description: Quantity times price, less the discount, without tax
    example: 5292
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# QuoteLine Entity Documentation

**Domain:** #api/v1/quote-line  
**Version:** v1.0.0

## Overview

Product in a quote

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"qul_1_1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Temperature sensor"` | Name of the product |
| `entityType` | `string` | Yes | Any | `"quote_line"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `quoteId` | `string` | Yes | Any | `"quo_1"` | Document that has the line |
| `productId` | `string` | Yes | Any | `"prd_1"` | Product or service |
| `description` | `string` | No | Any | `"With mounting plate"` | Text that replaces the product name |
| `quantity` | `number` (double) | Yes | 0 or more | `120` | Quantity in the unit of the product |
| `unitPrice` | `number` (double) | Yes | 0 or more | `49` | Price of one unit without tax |
| `discountPercent` | `number` (double) | No | 0 to 100 | `10` | Discount on the price |
| `taxPercent` | `number` (double) | No | 0 to 100 | `21` | Tax rate |
| `lineAmount` | `number` (double) | No | 0 or more | `5292` | Quantity times price, less the discount, without tax |

### Model entity fields

The class `BusinessModelQuoteLineEntity` extends `BusinessModelItemEntityMetadata<QuoteLineAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `QUOTE_LINE` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
