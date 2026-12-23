---
type: object
description: Product or service in a contract
x-area: Sales
x-based-on:
  - Salesforce ContractLineItem
  - Dynamics 365 ContractDetail
  - Siebel Agreement Line Item (S_AGREE_ITEM)
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - contractId
  - productId
  - quantity
  - unitPrice
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    example: ctl_1
  name:
    type: string
    pattern: \S
    description: Name of the product
    example: Monitoring subscription
  entityType:
    type: string
    description: Kind of entity
    example: contract_line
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
  contractId:
    type: string
    description: Contract that has the line
    x-references: contract
    example: ctr_1
  productId:
    type: string
    description: Product or service
    x-references: product
    example: prd_4
  assetId:
    type: string
    description: Installed product that is covered
    x-references: asset
    example: ast_1
  quantity:
    type: number
    format: double
    minimum: 0
    description: Quantity in one billing period
    example: 3
  unitPrice:
    type: number
    format: double
    minimum: 0
    description: Price of one unit without tax
    example: 99
  discountPercent:
    type: number
    format: double
    minimum: 0
    maximum: 100
    description: Discount on the price
    example: 0
  lineAmount:
    type: number
    format: double
    minimum: 0
    description: Quantity times price, less the discount, without tax
    example: 297
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# ContractLine Entity Documentation

**Domain:** #api/v1/contract-line  
**Version:** v1.0.0

## Overview

Product or service in a contract

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"ctl_1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Monitoring subscription"` | Name of the product |
| `entityType` | `string` | Yes | Any | `"contract_line"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `contractId` | `string` | Yes | Any | `"ctr_1"` | Contract that has the line |
| `productId` | `string` | Yes | Any | `"prd_4"` | Product or service |
| `assetId` | `string` | No | Any | `"ast_1"` | Installed product that is covered |
| `quantity` | `number` (double) | Yes | 0 or more | `3` | Quantity in one billing period |
| `unitPrice` | `number` (double) | Yes | 0 or more | `99` | Price of one unit without tax |
| `discountPercent` | `number` (double) | No | 0 to 100 | `0` | Discount on the price |
| `lineAmount` | `number` (double) | No | 0 or more | `297` | Quantity times price, less the discount, without tax |

### Model entity fields

The class `BusinessModelContractLineEntity` extends `BusinessModelItemEntityMetadata<ContractLineAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `CONTRACT_LINE` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
