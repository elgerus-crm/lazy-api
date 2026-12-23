---
type: object
description: Collection of product categories for customers or employees
x-table: S_CTLG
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
    example: 1-CTL1
  name:
    type: string
    pattern: \S
    description: Name that people see
    x-column: NAME
    example: Cooling catalog
  entityType:
    type: string
    description: Kind of entity
    example: siebel_ctlg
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
  catalogType:
    type: string
    description: For whom it is
    x-column: CTLG_TYPE_CD
    enum:
      - Customer
      - Partner
      - Internal
    default: Customer
    example: Customer
  version:
    type: integer
    minimum: 0
    default: 1
    description: Version of the catalog
    x-column: VERSION_NUM
    example: 1
  startDate:
    type: string
    format: date
    description: First day
    x-column: EFF_START_DT
    x-unconfirmed: true
    example: '2026-01-01'
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelCtlg Entity Documentation

**Domain:** #api/v1/siebel-ctlg  
**Version:** v1.0.0

## Overview

Collection of product categories for customers or employees

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-CTL1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Cooling catalog"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"siebel_ctlg"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `catalogType` | `string` | No | `Customer`, `Partner`, `Internal`; default `"Customer"` | `"Customer"` | For whom it is |
| `version` | `integer` | No | 0 or more; default `1` | `1` | Version of the catalog |
| `startDate` | `string` (date) | No | Valid date | `"2026-01-01"` | First day |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelCtlgEntity` extends `BusinessModelItemEntityMetadata<SiebelCtlgAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_CTLG` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
