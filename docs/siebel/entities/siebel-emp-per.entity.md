---
type: object
description: Values of a person that only employees have
x-table: S_EMP_PER
x-area: Parties
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - parRowId
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-EMP1
  name:
    type: string
    pattern: \S
    description: Name that people see; the table in Siebel has no such column
    example: Sasha Iturbe
  entityType:
    type: string
    description: Kind of entity
    example: siebel_emp_per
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
  parRowId:
    type: string
    description: Party that this row extends
    x-column: PAR_ROW_ID
    x-unconfirmed: true
    x-references: siebel_party
    example: 1-EMP1
  employmentStatus:
    type: string
    description: State of the employment
    x-column: EMPLMNT_STAT_CD
    x-unconfirmed: true
    enum:
      - Active
      - On leave
      - Terminated
    default: Active
    example: Active
  hireDate:
    type: string
    format: date
    description: First day at the company
    x-column: HIRE_DT
    x-unconfirmed: true
    example: '2019-03-01'
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelEmpPer Entity Documentation

**Domain:** #api/v1/siebel-emp-per  
**Version:** v1.0.0

## Overview

Values of a person that only employees have

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-EMP1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Sasha Iturbe"` | Name that people see; the table in Siebel has no such column |
| `entityType` | `string` | Yes | Any | `"siebel_emp_per"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `parRowId` | `string` | Yes | Any | `"1-EMP1"` | Party that this row extends |
| `employmentStatus` | `string` | No | `Active`, `On leave`, `Terminated`; default `"Active"` | `"Active"` | State of the employment |
| `hireDate` | `string` (date) | No | Valid date | `"2019-03-01"` | First day at the company |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelEmpPerEntity` extends `BusinessModelItemEntityMetadata<SiebelEmpPerAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_EMP_PER` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
