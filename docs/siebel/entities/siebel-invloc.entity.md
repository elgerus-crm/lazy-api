---
type: object
description: Place with products, such as a warehouse or the van of an engineer
x-table: S_INVLOC
x-area: Inventory
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - locationType
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-LOC1
  name:
    type: string
    pattern: \S
    description: Name that people see
    x-column: NAME
    x-unconfirmed: true
    example: Main warehouse
  entityType:
    type: string
    description: Kind of entity
    example: siebel_invloc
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
  locationType:
    type: string
    description: Kind of place
    x-column: INVLOC_TYPE_CD
    x-unconfirmed: true
    enum:
      - Warehouse
      - Trunk
      - Supplier
      - Customer
    default: Warehouse
    example: Warehouse
  parentLocationId:
    type: string
    description: Place from which it is filled
    x-column: PAR_INVLOC_ID
    x-unconfirmed: true
    x-references: siebel_invloc
    example: 1-LOC1
  organizationId:
    type: string
    description: Account or division that owns it
    x-column: OU_ID
    x-unconfirmed: true
    x-references: siebel_org_ext
    example: 1-ORG0
  addressId:
    type: string
    description: Address
    x-column: ADDR_ID
    x-unconfirmed: true
    x-references: siebel_addr_per
    example: 1-ADR0
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelInvloc Entity Documentation

**Domain:** #api/v1/siebel-invloc  
**Version:** v1.0.0

## Overview

Place with products, such as a warehouse or the van of an engineer

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-LOC1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Main warehouse"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"siebel_invloc"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `locationType` | `string` | Yes | `Warehouse`, `Trunk`, `Supplier`, `Customer`; default `"Warehouse"` | `"Warehouse"` | Kind of place |
| `parentLocationId` | `string` | No | Any | `"1-LOC1"` | Place from which it is filled |
| `organizationId` | `string` | No | Any | `"1-ORG0"` | Account or division that owns it |
| `addressId` | `string` | No | Any | `"1-ADR0"` | Address |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelInvlocEntity` extends `BusinessModelItemEntityMetadata<SiebelInvlocAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_INVLOC` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
