---
type: object
description: Kind of order, such as a purchase order
x-table: S_ORDER_TYPE
x-area: Quotes, orders and agreements
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - category
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-OT1
  name:
    type: string
    pattern: \S
    description: Name that people see
    x-column: NAME
    x-unconfirmed: true
    example: Sales Order
  entityType:
    type: string
    description: Kind of entity
    example: siebel_order_type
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
  category:
    type: string
    description: Group to which the type belongs
    x-column: ORDER_CAT_CD
    x-unconfirmed: true
    enum:
      - Sales Order
      - Service Order
      - Purchase Order
      - Return Order
    example: Sales Order
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelOrderType Entity Documentation

**Domain:** #api/v1/siebel-order-type  
**Version:** v1.0.0

## Overview

Kind of order, such as a purchase order

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-OT1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Sales Order"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"siebel_order_type"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `category` | `string` | Yes | `Sales Order`, `Service Order`, `Purchase Order`, `Return Order` | `"Sales Order"` | Group to which the type belongs |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelOrderTypeEntity` extends `BusinessModelItemEntityMetadata<SiebelOrderTypeAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_ORDER_TYPE` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
