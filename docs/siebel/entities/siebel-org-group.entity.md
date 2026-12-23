---
type: object
description: People who live together or buy together
x-table: S_ORG_GROUP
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
    example: 1-HH1
  name:
    type: string
    pattern: \S
    description: Name that people see
    x-column: NAME
    x-unconfirmed: true
    example: Mendes household
  entityType:
    type: string
    description: Kind of entity
    example: siebel_org_group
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
    example: 1-HH1
  householdType:
    type: string
    description: Kind of household
    x-column: ORG_GROUP_TYPE_CD
    x-unconfirmed: true
    enum:
      - Family
      - Single
      - Other
    example: Family
  primaryContactId:
    type: string
    description: Main person
    x-column: PR_CON_ID
    x-unconfirmed: true
    x-references: siebel_contact
    example: 1-CON1
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelOrgGroup Entity Documentation

**Domain:** #api/v1/siebel-org-group  
**Version:** v1.0.0

## Overview

People who live together or buy together

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-HH1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Mendes household"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"siebel_org_group"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `parRowId` | `string` | Yes | Any | `"1-HH1"` | Party that this row extends |
| `householdType` | `string` | No | `Family`, `Single`, `Other` | `"Family"` | Kind of household |
| `primaryContactId` | `string` | No | Any | `"1-CON1"` | Main person |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelOrgGroupEntity` extends `BusinessModelItemEntityMetadata<SiebelOrgGroupAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_ORG_GROUP` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
