---
type: object
description: Base of all people and groups; other party tables extend it
x-table: S_PARTY
x-area: Parties
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - partyType
  - partyUid
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-ORG0
  name:
    type: string
    pattern: \S
    description: Name that people see
    x-column: NAME
    x-unconfirmed: true
    example: Own Company
  entityType:
    type: string
    description: Kind of entity
    example: siebel_party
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
  partyType:
    type: string
    description: Kind of party
    x-column: PARTY_TYPE_CD
    enum:
      - Person
      - Organization
      - Position
      - Household
      - AccessGroup
      - UserList
    default: Organization
    example: Organization
  partyUid:
    type: string
    pattern: \S
    description: Unique number of the party
    x-column: PARTY_UID
    example: P-101
  parentPartyId:
    type: string
    description: Party to which this one belongs
    x-column: PAR_PARTY_ID
    x-unconfirmed: true
    x-references: siebel_party
    example: 1-ORG1
  isRootParty:
    type: boolean
    default: false
    description: Whether it is the top of a hierarchy
    x-column: ROOT_PARTY_FLG
    x-unconfirmed: true
    example: true
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelParty Entity Documentation

**Domain:** #api/v1/siebel-party  
**Version:** v1.0.0

## Overview

Base of all people and groups; other party tables extend it

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-ORG0"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Own Company"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"siebel_party"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `partyType` | `string` | Yes | `Person`, `Organization`, `Position`, `Household`, `AccessGroup`, `UserList`; default `"Organization"` | `"Organization"` | Kind of party |
| `partyUid` | `string` | Yes | matches `\S` | `"P-101"` | Unique number of the party |
| `parentPartyId` | `string` | No | Any | `"1-ORG1"` | Party to which this one belongs |
| `isRootParty` | `boolean` | No | `true`, `false`; default `false` | `true` | Whether it is the top of a hierarchy |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelPartyEntity` extends `BusinessModelItemEntityMetadata<SiebelPartyAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_PARTY` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
