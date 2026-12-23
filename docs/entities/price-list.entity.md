---
type: object
description: Set of prices for a group of customers or a period
x-area: Products
x-based-on:
  - Salesforce Pricebook2
  - Dynamics 365 Price list
  - Odoo product.pricelist
  - ERPNext Price List
  - Siebel Price List (S_PRI_LST)
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - priceListType
  - currency
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    example: prl_1
  name:
    type: string
    pattern: \S
    description: Name that people see
    example: Standard 2026
  entityType:
    type: string
    description: Kind of entity
    example: price_list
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
  priceListType:
    type: string
    description: Whether the prices are for selling or buying
    enum:
      - sales
      - purchase
    default: sales
    example: sales
  currency:
    $ref: '#/components/schemas/CurrencyCode'
  validFrom:
    type: string
    format: date
    description: First day
    example: '2026-01-01'
  validUntil:
    type: string
    format: date
    description: Last day
    example: '2026-12-31'
  isActive:
    type: boolean
    default: true
    description: Whether it can be used
    example: true
  description:
    type: string
    description: For whom the prices are
    example: Prices for all customers
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# PriceList Entity Documentation

**Domain:** #api/v1/price-list  
**Version:** v1.0.0

## Overview

Set of prices for a group of customers or a period

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"prl_1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Standard 2026"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"price_list"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `priceListType` | `string` | Yes | `sales`, `purchase`; default `"sales"` | `"sales"` | Whether the prices are for selling or buying |
| `currency` | `CurrencyCode` | Yes | `EUR`, `USD`, `GBP`, `CHF`, `SEK`; default `"EUR"` | `"EUR"` | Three-letter ISO 4217 code of a currency |
| `validFrom` | `string` (date) | No | Valid date | `"2026-01-01"` | First day |
| `validUntil` | `string` (date) | No | Valid date | `"2026-12-31"` | Last day |
| `isActive` | `boolean` | No | `true`, `false`; default `true` | `true` | Whether it can be used |
| `description` | `string` | No | Any | `"Prices for all customers"` | For whom the prices are |

### Model entity fields

The class `BusinessModelPriceListEntity` extends `BusinessModelItemEntityMetadata<PriceListAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `PRICE_LIST` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
