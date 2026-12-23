---
type: object
description: Any other relationship between two parties
x-table: S_PARTY_REL
x-area: Parties
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - partyId
  - relatedPartyId
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-PR1
  name:
    type: string
    pattern: \S
    description: Name that people see; the table in Siebel has no such column
    example: Valve Factory supplies Own Company
  entityType:
    type: string
    description: Kind of entity
    example: siebel_party_rel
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
    description: First party
    x-column: PARTY_ID
    x-unconfirmed: true
    x-references: siebel_party
    example: 1-ORG0
  relatedPartyId:
    type: string
    description: Second party
    x-column: REL_PARTY_ID
    x-unconfirmed: true
    x-references: siebel_party
    example: 1-ORG3
  relationType:
    type: string
    description: What the second party is to the first
    x-column: REL_TYPE_CD
    x-unconfirmed: true
    enum:
      - Supplier
      - Partner
      - Subsidiary
      - Household member
    example: Supplier
  startDate:
    type: string
    format: date
    description: First day
    x-column: START_DT
    x-unconfirmed: true
    example: '2025-01-01'
  endDate:
    type: string
    format: date
    description: Last day
    x-column: END_DT
    x-unconfirmed: true
    example: '2027-12-31'
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelPartyRel Entity Documentation

**Domain:** #api/v1/siebel-party-rel  
**Version:** v1.0.0

## Overview

Any other relationship between two parties

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-PR1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Valve Factory supplies Own Company"` | Name that people see; the table in Siebel has no such column |
| `entityType` | `string` | Yes | Any | `"siebel_party_rel"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `partyId` | `string` | Yes | Any | `"1-ORG0"` | First party |
| `relatedPartyId` | `string` | Yes | Any | `"1-ORG3"` | Second party |
| `relationType` | `string` | No | `Supplier`, `Partner`, `Subsidiary`, `Household member` | `"Supplier"` | What the second party is to the first |
| `startDate` | `string` (date) | No | Valid date | `"2025-01-01"` | First day |
| `endDate` | `string` (date) | No | Valid date | `"2027-12-31"` | Last day |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelPartyRelEntity` extends `BusinessModelItemEntityMetadata<SiebelPartyRelAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_PARTY_REL` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
