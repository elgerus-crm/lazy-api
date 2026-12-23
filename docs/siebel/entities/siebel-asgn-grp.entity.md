---
type: object
description: Rules that decide who is responsible for new records
x-table: S_ASGN_GRP
x-area: Marketing and sales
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
    example: 1-TER1
  name:
    type: string
    pattern: \S
    description: Name that people see
    x-column: NAME
    x-unconfirmed: true
    example: Portugal
  entityType:
    type: string
    description: Kind of entity
    example: siebel_asgn_grp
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
    example: '2027-12-31'
  description:
    type: string
    description: Which records belong to it
    x-column: DESC_TEXT
    x-unconfirmed: true
    example: All accounts with an address in Portugal
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelAsgnGrp Entity Documentation

**Domain:** #api/v1/siebel-asgn-grp  
**Version:** v1.0.0

## Overview

Rules that decide who is responsible for new records

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-TER1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Portugal"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"siebel_asgn_grp"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `startDate` | `string` (date) | No | Valid date | `"2026-01-01"` | First day |
| `endDate` | `string` (date) | No | Valid date | `"2027-12-31"` | Last day |
| `description` | `string` | No | Any | `"All accounts with an address in Portugal"` | Which records belong to it |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelAsgnGrpEntity` extends `BusinessModelItemEntityMetadata<SiebelAsgnGrpAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_ASGN_GRP` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
