---
type: object
description: Joins parties and their people where access rights matter, such as an account and its contacts
x-table: S_PARTY_PER
x-area: Parties
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - partyId
  - personId
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-PP1
  name:
    type: string
    pattern: \S
    description: Name that people see; the table in Siebel has no such column
    example: 'Pacific Cooling: Robin Mendes'
  entityType:
    type: string
    description: Kind of entity
    example: siebel_party_per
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
  partyId:
    type: string
    description: Party that has the member
    x-column: PARTY_ID
    x-unconfirmed: true
    x-references: siebel_party
    example: 1-ORG1
  personId:
    type: string
    description: Party of the person
    x-column: PERSON_ID
    x-unconfirmed: true
    x-references: siebel_party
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

# SiebelPartyPer Entity Documentation

**Domain:** #api/v1/siebel-party-per  
**Version:** v1.0.0

## Overview

Joins parties and their people where access rights matter, such as an account and its contacts

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-PP1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Pacific Cooling: Robin Mendes"` | Name that people see; the table in Siebel has no such column |
| `entityType` | `string` | Yes | Any | `"siebel_party_per"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `partyId` | `string` | Yes | Any | `"1-ORG1"` | Party that has the member |
| `personId` | `string` | Yes | Any | `"1-CON1"` | Party of the person |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelPartyPerEntity` extends `BusinessModelItemEntityMetadata<SiebelPartyPerAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_PARTY_PER` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
