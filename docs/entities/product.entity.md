---
type: object
description: Good or service that is bought or sold
x-area: Products
x-based-on:
  - Salesforce Product2
  - Dynamics 365 Product
  - HubSpot Product
  - Odoo product.template
  - ERPNext Item
  - Siebel Internal Product (S_PROD_INT)
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - sku
  - productType
  - status
  - unit
  - currency
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    example: prd_1
  name:
    type: string
    pattern: \S
    description: Name that people see
    example: Temperature sensor
  entityType:
    type: string
    description: Kind of entity
    example: product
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
  sku:
    type: string
    pattern: \S
    description: Own article number
    example: SEN-100
  productCategoryId:
    type: string
    description: Group of the product
    x-references: product_category
    example: cat_2
  productType:
    type: string
    description: Kind of product
    enum:
      - goods
      - service
      - subscription
    default: goods
    example: goods
  status:
    type: string
    description: Whether it can be sold
    enum:
      - draft
      - active
      - discontinued
    default: active
    example: active
  unit:
    type: string
    description: Unit of all quantities
    enum:
      - piece
      - set
      - kg
      - metre
      - hour
      - month
    default: piece
    example: piece
  salesPrice:
    type: number
    format: double
    minimum: 0
    description: Price without tax, if no price list applies
    example: 49
  costPrice:
    type: number
    format: double
    minimum: 0
    description: Cost of one unit
    example: 22
  currency:
    $ref: '#/components/schemas/CurrencyCode'
  taxPercent:
    type: number
    format: double
    minimum: 0
    maximum: 100
    description: Usual tax rate
    example: 21
  supplierId:
    type: string
    description: Account from which it is usually bought
    x-references: account
    example: acc_67892
  isStocked:
    type: boolean
    default: false
    description: Whether its stock is counted
    example: true
  minimumStock:
    type: number
    format: double
    minimum: 0
    description: Order again below this quantity
    example: 50
  weightKg:
    type: number
    format: double
    minimum: 0
    description: Weight of one unit in kilograms
    example: 0.12
  barcode:
    type: string
    description: Number under the barcode
    example: '2000000000015'
  description:
    type: string
    description: Text for offers
    example: Wireless sensor from -30 to 60 degrees
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# Product Entity Documentation

**Domain:** #api/v1/product  
**Version:** v1.0.0

## Overview

Good or service that is bought or sold

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"prd_1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Temperature sensor"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"product"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `sku` | `string` | Yes | matches `\S` | `"SEN-100"` | Own article number |
| `productCategoryId` | `string` | No | Any | `"cat_2"` | Group of the product |
| `productType` | `string` | Yes | `goods`, `service`, `subscription`; default `"goods"` | `"goods"` | Kind of product |
| `status` | `string` | Yes | `draft`, `active`, `discontinued`; default `"active"` | `"active"` | Whether it can be sold |
| `unit` | `string` | Yes | `piece`, `set`, `kg`, `metre`, `hour`, `month`; default `"piece"` | `"piece"` | Unit of all quantities |
| `salesPrice` | `number` (double) | No | 0 or more | `49` | Price without tax, if no price list applies |
| `costPrice` | `number` (double) | No | 0 or more | `22` | Cost of one unit |
| `currency` | `CurrencyCode` | Yes | `EUR`, `USD`, `GBP`, `CHF`, `SEK`; default `"EUR"` | `"EUR"` | Three-letter ISO 4217 code of a currency |
| `taxPercent` | `number` (double) | No | 0 to 100 | `21` | Usual tax rate |
| `supplierId` | `string` | No | Any | `"acc_67892"` | Account from which it is usually bought |
| `isStocked` | `boolean` | No | `true`, `false`; default `false` | `true` | Whether its stock is counted |
| `minimumStock` | `number` (double) | No | 0 or more | `50` | Order again below this quantity |
| `weightKg` | `number` (double) | No | 0 or more | `0.12` | Weight of one unit in kilograms |
| `barcode` | `string` | No | Any | `"2000000000015"` | Number under the barcode |
| `description` | `string` | No | Any | `"Wireless sensor from -30 to 60 degrees"` | Text for offers |

### Model entity fields

The class `BusinessModelProductEntity` extends `BusinessModelItemEntityMetadata<ProductAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `PRODUCT` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
