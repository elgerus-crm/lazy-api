---
type: object
description: Group of products in a catalog
x-table: S_CTLG_CAT
x-area: Products and prices
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - catalogId
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-CAT1
  name:
    type: string
    pattern: \S
    description: Name that people see
    x-column: NAME
    example: Cooling technology
  entityType:
    type: string
    description: Kind of entity
    example: siebel_ctlg_cat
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
  catalogId:
    type: string
    description: Catalog that has the category
    x-column: CTLG_ID
    x-references: siebel_ctlg
    example: 1-CTL1
  parentCategoryId:
    type: string
    description: Larger category
    x-column: PAR_CAT_ID
    x-unconfirmed: true
    x-references: siebel_ctlg_cat
    example: 1-CAT1
  endDate:
    type: string
    format: date
    description: Last day
    x-column: EFF_END_DT
    example: '2027-12-31'
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelCtlgCat Entity Documentation

**Domain:** #api/v1/siebel-ctlg-cat  
**Version:** v1.0.0

## Overview

Group of products in a catalog

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-CAT1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Cooling technology"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"siebel_ctlg_cat"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `catalogId` | `string` | Yes | Any | `"1-CTL1"` | Catalog that has the category |
| `parentCategoryId` | `string` | No | Any | `"1-CAT1"` | Larger category |
| `endDate` | `string` (date) | No | Valid date | `"2027-12-31"` | Last day |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelCtlgCatEntity` extends `BusinessModelItemEntityMetadata<SiebelCtlgCatAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_CTLG_CAT` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
