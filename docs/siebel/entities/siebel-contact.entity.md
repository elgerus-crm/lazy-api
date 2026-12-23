---
type: object
description: 'People: contacts at accounts, and also employees'
x-table: S_CONTACT
x-area: Parties
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - parRowId
  - firstName
  - lastName
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-CON1
  name:
    type: string
    pattern: \S
    description: Name that people see; the table in Siebel has no such column
    example: Robin Mendes
  entityType:
    type: string
    description: Kind of entity
    example: siebel_contact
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
    x-references: siebel_party
    example: 1-CON1
  firstName:
    type: string
    pattern: \S
    description: First name
    x-column: FST_NAME
    x-unconfirmed: true
    example: Robin
  lastName:
    type: string
    pattern: \S
    description: Last name
    x-column: LAST_NAME
    x-unconfirmed: true
    example: Mendes
  accountId:
    type: string
    description: Main account of the person
    x-column: PR_DEPT_OU_ID
    x-unconfirmed: true
    x-references: siebel_org_ext
    example: 1-ORG1
  primaryPositionId:
    type: string
    description: Main position that an employee holds
    x-column: PR_HELD_POSTN_ID
    x-references: siebel_postn
    example: 1-POS1
  jobTitle:
    type: string
    description: Title of the job
    x-column: JOB_TITLE
    x-unconfirmed: true
    example: Head of maintenance
  email:
    type: string
    description: Email address
    x-column: EMAIL_ADDR
    x-unconfirmed: true
    example: robin@example.com
  workPhone:
    type: string
    description: Business phone number
    x-column: WORK_PH_NUM
    x-unconfirmed: true
    example: +351 600 000 011
  mobilePhone:
    type: string
    description: Mobile phone number
    x-column: CELL_PH_NUM
    x-unconfirmed: true
    example: +351 600 000 012
  isEmployee:
    type: boolean
    default: false
    description: Whether the person works for the own company
    x-column: EMP_FLG
    x-unconfirmed: true
    example: false
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelContact Entity Documentation

**Domain:** #api/v1/siebel-contact  
**Version:** v1.0.0

## Overview

People: contacts at accounts, and also employees

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-CON1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Robin Mendes"` | Name that people see; the table in Siebel has no such column |
| `entityType` | `string` | Yes | Any | `"siebel_contact"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `parRowId` | `string` | Yes | Any | `"1-CON1"` | Party that this row extends |
| `firstName` | `string` | Yes | matches `\S` | `"Robin"` | First name |
| `lastName` | `string` | Yes | matches `\S` | `"Mendes"` | Last name |
| `accountId` | `string` | No | Any | `"1-ORG1"` | Main account of the person |
| `primaryPositionId` | `string` | No | Any | `"1-POS1"` | Main position that an employee holds |
| `jobTitle` | `string` | No | Any | `"Head of maintenance"` | Title of the job |
| `email` | `string` | No | Any | `"robin@example.com"` | Email address |
| `workPhone` | `string` | No | Any | `"+351 600 000 011"` | Business phone number |
| `mobilePhone` | `string` | No | Any | `"+351 600 000 012"` | Mobile phone number |
| `isEmployee` | `boolean` | No | `true`, `false`; default `false` | `false` | Whether the person works for the own company |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelContactEntity` extends `BusinessModelItemEntityMetadata<SiebelContactAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_CONTACT` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
