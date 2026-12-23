---
type: object
description: Job in a division. Records belong to positions, so they stay when an employee leaves
x-table: S_POSTN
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
    example: 1-POS1
  name:
    type: string
    pattern: \S
    description: Name that people see
    x-column: NAME
    x-unconfirmed: true
    example: Sales manager Iberia
  entityType:
    type: string
    description: Kind of entity
    example: siebel_postn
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
    example: 1-POS1
  positionType:
    type: string
    description: Kind of position
    x-column: POSTN_TYPE_CD
    x-unconfirmed: true
    enum:
      - Sales Manager
      - Sales Representative
      - Service Engineer
      - Buyer
    example: Sales Manager
  parentPositionId:
    type: string
    description: Position to which this one reports
    x-column: PAR_POSTN_ID
    x-unconfirmed: true
    x-references: siebel_postn
    example: 1-POS1
  divisionId:
    type: string
    description: Division that has the position
    x-column: OU_ID
    x-references: siebel_org_ext
    example: 1-ORG0
  primaryEmployeeId:
    type: string
    description: Employee who mainly holds it
    x-column: PR_EMP_ID
    x-references: siebel_contact
    example: 1-EMP1
  businessUnitId:
    type: string
    description: Business unit of the position
    x-column: BU_ID
    x-references: siebel_bu
    example: 1-ORG0
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelPostn Entity Documentation

**Domain:** #api/v1/siebel-postn  
**Version:** v1.0.0

## Overview

Job in a division. Records belong to positions, so they stay when an employee leaves

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-POS1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Sales manager Iberia"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"siebel_postn"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `parRowId` | `string` | Yes | Any | `"1-POS1"` | Party that this row extends |
| `positionType` | `string` | No | `Sales Manager`, `Sales Representative`, `Service Engineer`, `Buyer` | `"Sales Manager"` | Kind of position |
| `parentPositionId` | `string` | No | Any | `"1-POS1"` | Position to which this one reports |
| `divisionId` | `string` | No | Any | `"1-ORG0"` | Division that has the position |
| `primaryEmployeeId` | `string` | No | Any | `"1-EMP1"` | Employee who mainly holds it |
| `businessUnitId` | `string` | No | Any | `"1-ORG0"` | Business unit of the position |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelPostnEntity` extends `BusinessModelItemEntityMetadata<SiebelPostnAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_POSTN` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
