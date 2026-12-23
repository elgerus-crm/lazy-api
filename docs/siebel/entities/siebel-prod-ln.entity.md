---
type: object
description: Products that belong together
x-table: S_PROD_LN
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
    example: 1-PLN1
  name:
    type: string
    pattern: \S
    description: Name that people see
    x-column: NAME
    x-unconfirmed: true
    example: Cooling
  entityType:
    type: string
    description: Kind of entity
    example: siebel_prod_ln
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
  parentLineId:
    type: string
    description: Larger product line
    x-column: PAR_PROD_LN_ID
    x-unconfirmed: true
    x-references: siebel_prod_ln
    example: 1-PLN1
  description:
    type: string
    description: What belongs to it
    x-column: DESC_TEXT
    x-unconfirmed: true
    example: Everything for cold stores
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelProdLn Entity Documentation

**Domain:** #api/v1/siebel-prod-ln  
**Version:** v1.0.0

## Overview

Products that belong together

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-PLN1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Cooling"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"siebel_prod_ln"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `parentLineId` | `string` | No | Any | `"1-PLN1"` | Larger product line |
| `description` | `string` | No | Any | `"Everything for cold stores"` | What belongs to it |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelProdLnEntity` extends `BusinessModelItemEntityMetadata<SiebelProdLnAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_PROD_LN` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
