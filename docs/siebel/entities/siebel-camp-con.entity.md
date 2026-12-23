---
type: object
description: Person whom a campaign addresses
x-table: S_CAMP_CON
x-area: Marketing and sales
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - sourceId
  - contactId
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-CC1
  name:
    type: string
    pattern: \S
    description: Name that people see; the table in Siebel has no such column
    example: Robin Mendes at the fair
  entityType:
    type: string
    description: Kind of entity
    example: siebel_camp_con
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
  sourceId:
    type: string
    description: Campaign
    x-column: SRC_ID
    x-unconfirmed: true
    x-references: siebel_src
    example: 1-SRC2
  contactId:
    type: string
    description: Person
    x-column: CON_PER_ID
    x-unconfirmed: true
    x-references: siebel_contact
    example: 1-CON1
  outcome:
    type: string
    description: Result of the contact
    x-column: OUTCOME_CD
    x-unconfirmed: true
    enum:
      - Interested
      - Not interested
      - No answer
    example: Interested
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelCampCon Entity Documentation

**Domain:** #api/v1/siebel-camp-con  
**Version:** v1.0.0

## Overview

Person whom a campaign addresses

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-CC1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Robin Mendes at the fair"` | Name that people see; the table in Siebel has no such column |
| `entityType` | `string` | Yes | Any | `"siebel_camp_con"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `sourceId` | `string` | Yes | Any | `"1-SRC2"` | Campaign |
| `contactId` | `string` | Yes | Any | `"1-CON1"` | Person |
| `outcome` | `string` | No | `Interested`, `Not interested`, `No answer` | `"Interested"` | Result of the contact |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelCampConEntity` extends `BusinessModelItemEntityMetadata<SiebelCampConAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_CAMP_CON` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
