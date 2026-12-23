---
type: object
description: Price of a product in a price list
x-area: Products
x-based-on:
  - Salesforce PricebookEntry
  - Dynamics 365 PriceListItem
  - Odoo product.pricelist.item
  - ERPNext Item Price
  - Siebel Price List Item (S_PRI_LST_ITEM)
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - priceListId
  - productId
  - unitPrice
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    example: pli_1
  name:
    type: string
    pattern: \S
    description: Name of the product
    example: Temperature sensor
  entityType:
    type: string
    description: Kind of entity
    example: price_list_item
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
  priceListId:
    type: string
    description: List that has the price
    x-references: price_list
    example: prl_1
  productId:
    type: string
    description: Product
    x-references: product
    example: prd_1
  unitPrice:
    type: number
    format: double
    minimum: 0
    description: Price of one unit without tax
    example: 49
  minimumQuantity:
    type: number
    format: double
    minimum: 0
    description: Smallest quantity for this price
    example: 1
  discountPercent:
    type: number
    format: double
    minimum: 0
    maximum: 100
    description: Discount on the price
    example: 10
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# PriceListItem Entity Documentation

**Domain:** #api/v1/price-list-item  
**Version:** v1.0.0

## Overview

Price of a product in a price list

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"pli_1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Temperature sensor"` | Name of the product |
| `entityType` | `string` | Yes | Any | `"price_list_item"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `priceListId` | `string` | Yes | Any | `"prl_1"` | List that has the price |
| `productId` | `string` | Yes | Any | `"prd_1"` | Product |
| `unitPrice` | `number` (double) | Yes | 0 or more | `49` | Price of one unit without tax |
| `minimumQuantity` | `number` (double) | No | 0 or more | `1` | Smallest quantity for this price |
| `discountPercent` | `number` (double) | No | 0 to 100 | `10` | Discount on the price |

### Model entity fields

The class `BusinessModelPriceListItemEntity` extends `BusinessModelItemEntityMetadata<PriceListItemAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `PRICE_LIST_ITEM` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
