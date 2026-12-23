---
type: object
description: Set of prices for some customers or a period
x-table: S_PRI_LST
x-area: Products and prices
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
    x-column: ROW_ID
    example: 1-PL1
  name:
    type: string
    pattern: \S
    description: Name that people see
    x-column: NAME
    x-unconfirmed: true
    example: Standard 2026
  entityType:
    type: string
    description: Kind of entity
    example: siebel_pri_lst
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
  currency:
    type: string
    description: Currency of all prices
    x-column: CURCY_CD
    x-unconfirmed: true
    enum:
      - EUR
      - USD
      - GBP
      - CHF
    default: EUR
    example: EUR
  startDate:
    type: string
    format: date
    description: First day
    x-column: EFF_START_DT
    x-unconfirmed: true
    example: '2026-01-01'
  endDate:
    type: string
    format: date
    description: Last day
    x-column: EFF_END_DT
    x-unconfirmed: true
    example: '2026-12-31'
  description:
    type: string
    description: For whom the prices are
    x-column: DESC_TEXT
    x-unconfirmed: true
    example: Prices for all customers
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelPriLst Entity Documentation

**Domain:** #api/v1/siebel-pri-lst  
**Version:** v1.0.0

## Overview

Set of prices for some customers or a period

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-PL1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Standard 2026"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"siebel_pri_lst"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `currency` | `string` | No | `EUR`, `USD`, `GBP`, `CHF`; default `"EUR"` | `"EUR"` | Currency of all prices |
| `startDate` | `string` (date) | No | Valid date | `"2026-01-01"` | First day |
| `endDate` | `string` (date) | No | Valid date | `"2026-12-31"` | Last day |
| `description` | `string` | No | Any | `"Prices for all customers"` | For whom the prices are |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelPriLstEntity` extends `BusinessModelItemEntityMetadata<SiebelPriLstAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_PRI_LST` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
