---
type: object
description: Work for a customer or for the own company
x-table: S_PROJ
x-area: Finance and projects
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
    example: 1-PRJ1
  name:
    type: string
    pattern: \S
    description: Name that people see
    x-column: NAME
    x-unconfirmed: true
    example: Installation in Lisbon
  entityType:
    type: string
    description: Kind of entity
    example: siebel_proj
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
  projectNumber:
    type: string
    description: Number of the project
    x-column: PROJ_NUM
    x-unconfirmed: true
    example: PR-9001
  accountId:
    type: string
    description: Customer
    x-column: CLIENT_OU_ID
    x-unconfirmed: true
    x-references: siebel_org_ext
    example: 1-ORG1
  opportunityId:
    type: string
    description: Opportunity from which it came
    x-column: OPTY_ID
    x-unconfirmed: true
    x-references: siebel_opty
    example: 1-OPT1
  status:
    type: string
    description: State of the project
    x-column: STATUS_CD
    x-unconfirmed: true
    enum:
      - Proposed
      - Active
      - Completed
      - Cancelled
    default: Proposed
    example: Completed
  startDate:
    type: string
    format: date
    description: Planned first day
    x-column: PLAN_START_DT
    x-unconfirmed: true
    example: '2026-05-11'
  endDate:
    type: string
    format: date
    description: Planned last day
    x-column: PLAN_END_DT
    x-unconfirmed: true
    example: '2026-05-15'
  description:
    type: string
    description: Goal and scope
    x-column: DESC_TEXT
    x-unconfirmed: true
    example: Install and test twenty valves
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelProj Entity Documentation

**Domain:** #api/v1/siebel-proj  
**Version:** v1.0.0

## Overview

Work for a customer or for the own company

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-PRJ1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Installation in Lisbon"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"siebel_proj"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `projectNumber` | `string` | No | Any | `"PR-9001"` | Number of the project |
| `accountId` | `string` | No | Any | `"1-ORG1"` | Customer |
| `opportunityId` | `string` | No | Any | `"1-OPT1"` | Opportunity from which it came |
| `status` | `string` | No | `Proposed`, `Active`, `Completed`, `Cancelled`; default `"Proposed"` | `"Completed"` | State of the project |
| `startDate` | `string` (date) | No | Valid date | `"2026-05-11"` | Planned first day |
| `endDate` | `string` (date) | No | Valid date | `"2026-05-15"` | Planned last day |
| `description` | `string` | No | Any | `"Install and test twenty valves"` | Goal and scope |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelProjEntity` extends `BusinessModelItemEntityMetadata<SiebelProjAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_PROJ` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
