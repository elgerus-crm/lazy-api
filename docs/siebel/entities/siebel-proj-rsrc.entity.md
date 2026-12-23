---
type: object
description: Role in a project, and the person who has it
x-table: S_PROJ_RSRC
x-area: Finance and projects
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - projectId
  - role
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-RS1
  name:
    type: string
    pattern: \S
    description: Name that people see; the table in Siebel has no such column
    example: Kim Olsen as engineer
  entityType:
    type: string
    description: Kind of entity
    example: siebel_proj_rsrc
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
  projectId:
    type: string
    description: Project
    x-column: PROJ_ID
    x-unconfirmed: true
    x-references: siebel_proj
    example: 1-PRJ1
  employeeId:
    type: string
    description: Person who has the role
    x-column: EMP_ID
    x-unconfirmed: true
    x-references: siebel_contact
    example: 1-EMP3
  role:
    type: string
    description: Role
    x-column: ROLE_CD
    x-unconfirmed: true
    enum:
      - Project manager
      - Engineer
      - Consultant
    example: Engineer
  plannedHours:
    type: number
    format: double
    minimum: 0
    description: Expected work in hours
    x-column: PLAN_HOURS
    x-unconfirmed: true
    example: 10
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelProjRsrc Entity Documentation

**Domain:** #api/v1/siebel-proj-rsrc  
**Version:** v1.0.0

## Overview

Role in a project, and the person who has it

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-RS1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Kim Olsen as engineer"` | Name that people see; the table in Siebel has no such column |
| `entityType` | `string` | Yes | Any | `"siebel_proj_rsrc"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `projectId` | `string` | Yes | Any | `"1-PRJ1"` | Project |
| `employeeId` | `string` | No | Any | `"1-EMP3"` | Person who has the role |
| `role` | `string` | Yes | `Project manager`, `Engineer`, `Consultant` | `"Engineer"` | Role |
| `plannedHours` | `number` (double) | No | 0 or more | `10` | Expected work in hours |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelProjRsrcEntity` extends `BusinessModelItemEntityMetadata<SiebelProjRsrcAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_PROJ_RSRC` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
