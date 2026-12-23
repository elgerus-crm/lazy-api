---
type: object
description: Addresses of people and, in the industry applications, of accounts
x-table: S_ADDR_PER
x-area: Parties
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - street
  - city
  - country
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-ADR0
  name:
    type: string
    pattern: \S
    description: Name that people see
    x-column: ADDR_NAME
    x-unconfirmed: true
    example: Main warehouse
  entityType:
    type: string
    description: Kind of entity
    example: siebel_addr_per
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
    description: Party that has the address
    x-column: PER_ID
    x-unconfirmed: true
    x-references: siebel_party
    example: 1-ORG0
  street:
    type: string
    pattern: \S
    description: Street and number
    x-column: ADDR
    x-unconfirmed: true
    example: Calle del Puerto 8
  city:
    type: string
    pattern: \S
    description: City
    x-column: CITY
    x-unconfirmed: true
    example: Bilbao
  postalCode:
    type: string
    description: Postal code
    x-column: ZIPCODE
    x-unconfirmed: true
    example: '48003'
  state:
    type: string
    description: State or province
    x-column: STATE
    x-unconfirmed: true
    example: Bizkaia
  country:
    type: string
    pattern: \S
    description: Country
    x-column: COUNTRY
    x-unconfirmed: true
    example: Spain
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelAddrPer Entity Documentation

**Domain:** #api/v1/siebel-addr-per  
**Version:** v1.0.0

## Overview

Addresses of people and, in the industry applications, of accounts

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-ADR0"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Main warehouse"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"siebel_addr_per"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `partyId` | `string` | No | Any | `"1-ORG0"` | Party that has the address |
| `street` | `string` | Yes | matches `\S` | `"Calle del Puerto 8"` | Street and number |
| `city` | `string` | Yes | matches `\S` | `"Bilbao"` | City |
| `postalCode` | `string` | No | Any | `"48003"` | Postal code |
| `state` | `string` | No | Any | `"Bizkaia"` | State or province |
| `country` | `string` | Yes | matches `\S` | `"Spain"` | Country |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelAddrPerEntity` extends `BusinessModelItemEntityMetadata<SiebelAddrPerAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_ADDR_PER` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
