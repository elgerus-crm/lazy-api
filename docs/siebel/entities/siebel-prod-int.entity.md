---
type: object
description: Goods and services of the own company
x-table: S_PROD_INT
x-area: Products and prices
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - partNumber
  - productType
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-PRD1
  name:
    type: string
    pattern: \S
    description: Name that people see
    x-column: NAME
    x-unconfirmed: true
    example: Smart valve
  entityType:
    type: string
    description: Kind of entity
    example: siebel_prod_int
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
  partNumber:
    type: string
    pattern: \S
    description: Article number
    x-column: PART_NUM
    x-unconfirmed: true
    example: VLV-20
  productType:
    type: string
    description: Kind of product
    x-column: PROD_CD
    x-unconfirmed: true
    enum:
      - Product
      - Service
      - Subscription
    default: Product
    example: Product
  unit:
    type: string
    description: Unit of all quantities
    x-column: UOM_CD
    x-unconfirmed: true
    enum:
      - Each
      - Hour
      - Month
    default: Each
    example: Each
  productLineId:
    type: string
    description: Main product line
    x-column: PR_PROD_LN_ID
    x-references: siebel_prod_ln
    example: 1-PLN2
  categoryId:
    type: string
    description: Main category in a catalog
    x-column: PR_CATEGORY_ID
    x-unconfirmed: true
    x-references: siebel_ctlg_cat
    example: 1-CAT2
  vendorId:
    type: string
    description: Account that supplies it
    x-column: VENDR_OU_ID
    x-unconfirmed: true
    x-references: siebel_org_ext
    example: 1-ORG3
  isSold:
    type: boolean
    default: true
    description: Whether it can be sold
    x-column: SALES_PROD_FLG
    x-unconfirmed: true
    example: true
  isServicePart:
    type: boolean
    default: false
    description: Whether it is a service
    x-column: SALES_SRVC_FLG
    example: false
  description:
    type: string
    description: Text for offers
    x-column: DESC_TEXT
    x-unconfirmed: true
    example: Valve that reports leaks
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelProdInt Entity Documentation

**Domain:** #api/v1/siebel-prod-int  
**Version:** v1.0.0

## Overview

Goods and services of the own company

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-PRD1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Smart valve"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"siebel_prod_int"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `partNumber` | `string` | Yes | matches `\S` | `"VLV-20"` | Article number |
| `productType` | `string` | Yes | `Product`, `Service`, `Subscription`; default `"Product"` | `"Product"` | Kind of product |
| `unit` | `string` | No | `Each`, `Hour`, `Month`; default `"Each"` | `"Each"` | Unit of all quantities |
| `productLineId` | `string` | No | Any | `"1-PLN2"` | Main product line |
| `categoryId` | `string` | No | Any | `"1-CAT2"` | Main category in a catalog |
| `vendorId` | `string` | No | Any | `"1-ORG3"` | Account that supplies it |
| `isSold` | `boolean` | No | `true`, `false`; default `true` | `true` | Whether it can be sold |
| `isServicePart` | `boolean` | No | `true`, `false`; default `false` | `false` | Whether it is a service |
| `description` | `string` | No | Any | `"Valve that reports leaks"` | Text for offers |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelProdIntEntity` extends `BusinessModelItemEntityMetadata<SiebelProdIntAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_PROD_INT` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
