---
type: object
description: Group of products; groups can contain others
x-area: Products
x-based-on:
  - Dynamics 365 Product (family)
  - Odoo product.category
  - ERPNext Item Group
  - Siebel Catalog Category (S_CTLG_CAT)
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    example: cat_1
  name:
    type: string
    pattern: \S
    description: Name that people see
    example: Devices
  entityType:
    type: string
    description: Kind of entity
    example: product_category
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
  parentCategoryId:
    type: string
    description: Group that contains this one
    x-references: product_category
    example: cat_1
  description:
    type: string
    description: What belongs to the group
    example: Everything that is installed at the customer
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# ProductCategory Entity Documentation

**Domain:** #api/v1/product-category  
**Version:** v1.0.0

## Overview

Group of products; groups can contain others

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"cat_1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Devices"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"product_category"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `parentCategoryId` | `string` | No | Any | `"cat_1"` | Group that contains this one |
| `description` | `string` | No | Any | `"Everything that is installed at the customer"` | What belongs to the group |

### Model entity fields

The class `BusinessModelProductCategoryEntity` extends `BusinessModelItemEntityMetadata<ProductCategoryAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `PRODUCT_CATEGORY` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
