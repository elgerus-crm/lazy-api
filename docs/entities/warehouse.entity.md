---
type: object
description: Place where products are stored
x-area: Inventory
x-based-on:
  - Odoo stock.warehouse
  - ERPNext Warehouse
  - Siebel Inventory Location (S_INVLOC)
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - code
  - warehouseType
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    example: whs_1
  name:
    type: string
    pattern: \S
    description: Name that people see
    example: Central warehouse
  entityType:
    type: string
    description: Kind of entity
    example: warehouse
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
  code:
    type: string
    pattern: \S
    description: Short name
    example: BIO
  warehouseType:
    type: string
    description: What it is used for
    enum:
      - main
      - store
      - transit
      - returns
    default: main
    example: main
  addressId:
    type: string
    description: Where it is
    x-references: address
    example: adr_12347
  managerId:
    type: string
    description: Employee who is responsible
    x-references: employee
    example: emp_4
  isActive:
    type: boolean
    default: true
    description: Whether it is in use
    example: true
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# Warehouse Entity Documentation

**Domain:** #api/v1/warehouse  
**Version:** v1.0.0

## Overview

Place where products are stored

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"whs_1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Central warehouse"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"warehouse"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `code` | `string` | Yes | matches `\S` | `"BIO"` | Short name |
| `warehouseType` | `string` | Yes | `main`, `store`, `transit`, `returns`; default `"main"` | `"main"` | What it is used for |
| `addressId` | `string` | No | Any | `"adr_12347"` | Where it is |
| `managerId` | `string` | No | Any | `"emp_4"` | Employee who is responsible |
| `isActive` | `boolean` | No | `true`, `false`; default `true` | `true` | Whether it is in use |

### Model entity fields

The class `BusinessModelWarehouseEntity` extends `BusinessModelItemEntityMetadata<WarehouseAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `WAREHOUSE` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
