---
type: object
description: Campaigns, events and other origins of leads and opportunities
x-table: S_SRC
x-area: Marketing and sales
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - sourceType
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-SRC1
  name:
    type: string
    pattern: \S
    description: Name that people see
    x-column: NAME
    example: Cooling 2026
  entityType:
    type: string
    description: Kind of entity
    example: siebel_src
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
  sourceNumber:
    type: string
    description: Number of the source
    x-column: SRC_NUM
    x-unconfirmed: true
    example: C-2026-1
  sourceType:
    type: string
    description: Kind of source
    x-column: SRC_CD
    x-unconfirmed: true
    enum:
      - Campaign
      - Event
      - Website
      - Referral
    default: Campaign
    example: Campaign
  status:
    type: string
    description: State of the source
    x-column: STATUS_CD
    x-unconfirmed: true
    enum:
      - Planned
      - Active
      - Completed
    default: Planned
    example: Completed
  parentSourceId:
    type: string
    description: Larger campaign to which it belongs
    x-column: PAR_SRC_ID
    x-unconfirmed: true
    x-references: siebel_src
    example: 1-SRC1
  startDate:
    type: string
    format: date
    description: First day
    x-column: PROG_START_DT
    x-unconfirmed: true
    example: '2026-01-12'
  endDate:
    type: string
    format: date
    description: Last day
    x-column: PROG_END_DT
    x-unconfirmed: true
    example: '2026-03-27'
  budgetAmount:
    type: number
    format: double
    minimum: 0
    description: Planned cost
    x-column: BUDGET_AMT
    x-unconfirmed: true
    example: 6000
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelSrc Entity Documentation

**Domain:** #api/v1/siebel-src  
**Version:** v1.0.0

## Overview

Campaigns, events and other origins of leads and opportunities

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-SRC1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Cooling 2026"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"siebel_src"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `sourceNumber` | `string` | No | Any | `"C-2026-1"` | Number of the source |
| `sourceType` | `string` | Yes | `Campaign`, `Event`, `Website`, `Referral`; default `"Campaign"` | `"Campaign"` | Kind of source |
| `status` | `string` | No | `Planned`, `Active`, `Completed`; default `"Planned"` | `"Completed"` | State of the source |
| `parentSourceId` | `string` | No | Any | `"1-SRC1"` | Larger campaign to which it belongs |
| `startDate` | `string` (date) | No | Valid date | `"2026-01-12"` | First day |
| `endDate` | `string` (date) | No | Valid date | `"2026-03-27"` | Last day |
| `budgetAmount` | `number` (double) | No | 0 or more | `6000` | Planned cost |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelSrcEntity` extends `BusinessModelItemEntityMetadata<SiebelSrcAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_SRC` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
