---
type: object
description: Product that is installed at a customer, often with a serial number
x-area: Service
x-based-on:
  - Salesforce Asset
  - Dynamics 365 Customer Asset
  - Odoo stock.lot
  - ERPNext Serial No
  - Siebel Asset (S_ASSET)
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - accountId
  - productId
  - status
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    example: ast_1
  name:
    type: string
    pattern: \S
    description: Name that people see
    example: Gateway hall 1
  entityType:
    type: string
    description: Kind of entity
    example: asset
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
    description: Customer who has the product
    x-references: account
    example: acc_67890
  contactId:
    type: string
    description: Person who is responsible at the customer
    x-references: contact
    example: con_67890
  productId:
    type: string
    description: Product that is installed
    x-references: product
    example: prd_2
  parentAssetId:
    type: string
    description: Asset to which this one is connected
    x-references: asset
    example: ast_1
  salesOrderId:
    type: string
    description: Order with which it was sold
    x-references: sales_order
    example: sor_1
  addressId:
    type: string
    description: Where it is installed
    x-references: address
    example: adr_12346
  serialNumber:
    type: string
    description: Number of this single piece
    example: GTW-200-0001
  status:
    type: string
    description: State of the asset
    enum:
      - planned
      - installed
      - defective
      - returned
      - retired
    default: planned
    example: installed
  installedDate:
    type: string
    format: date
    description: Day of the installation
    example: '2026-05-29'
  warrantyEndDate:
    type: string
    format: date
    description: Last day of the warranty
    example: '2028-05-28'
  description:
    type: string
    description: Notes for the service
    example: On the wall behind the door
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# Asset Entity Documentation

**Domain:** #api/v1/asset  
**Version:** v1.0.0

## Overview

Product that is installed at a customer, often with a serial number

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"ast_1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Gateway hall 1"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"asset"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `accountId` | `string` | Yes | Any | `"acc_67890"` | Customer who has the product |
| `contactId` | `string` | No | Any | `"con_67890"` | Person who is responsible at the customer |
| `productId` | `string` | Yes | Any | `"prd_2"` | Product that is installed |
| `parentAssetId` | `string` | No | Any | `"ast_1"` | Asset to which this one is connected |
| `salesOrderId` | `string` | No | Any | `"sor_1"` | Order with which it was sold |
| `addressId` | `string` | No | Any | `"adr_12346"` | Where it is installed |
| `serialNumber` | `string` | No | Any | `"GTW-200-0001"` | Number of this single piece |
| `status` | `string` | Yes | `planned`, `installed`, `defective`, `returned`, `retired`; default `"planned"` | `"installed"` | State of the asset |
| `installedDate` | `string` (date) | No | Valid date | `"2026-05-29"` | Day of the installation |
| `warrantyEndDate` | `string` (date) | No | Valid date | `"2028-05-28"` | Last day of the warranty |
| `description` | `string` | No | Any | `"On the wall behind the door"` | Notes for the service |

### Model entity fields

The class `BusinessModelAssetEntity` extends `BusinessModelItemEntityMetadata<AssetAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `ASSET` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
