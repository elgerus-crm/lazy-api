---
type: object
description: Step of a sales method
x-table: S_STG
x-area: Marketing and sales
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - sequence
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-STG1
  name:
    type: string
    pattern: \S
    description: Name that people see
    x-column: NAME
    x-unconfirmed: true
    example: Qualification
  entityType:
    type: string
    description: Kind of entity
    example: siebel_stg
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
  sequence:
    type: integer
    minimum: 0
    description: Position in the sales method
    x-column: STG_ORDER
    x-unconfirmed: true
    example: 1
  winProbability:
    type: number
    format: double
    minimum: 0
    maximum: 100
    description: Usual chance of winning in percent
    x-column: WIN_PROB
    x-unconfirmed: true
    example: 20
  description:
    type: string
    description: What must be done
    x-column: DESC_TEXT
    x-unconfirmed: true
    example: Find out needs and budget
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelStg Entity Documentation

**Domain:** #api/v1/siebel-stg  
**Version:** v1.0.0

## Overview

Step of a sales method

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-STG1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Qualification"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"siebel_stg"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `sequence` | `integer` | Yes | 0 or more | `1` | Position in the sales method |
| `winProbability` | `number` (double) | No | 0 to 100 | `20` | Usual chance of winning in percent |
| `description` | `string` | No | Any | `"Find out needs and budget"` | What must be done |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelStgEntity` extends `BusinessModelItemEntityMetadata<SiebelStgAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_STG` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
