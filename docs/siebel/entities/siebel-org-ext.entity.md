---
type: object
description: 'Accounts, divisions and organizations: every group that can be sold to, or that belongs to the own company'
x-table: S_ORG_EXT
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
    example: 1-ORG0
  name:
    type: string
    pattern: \S
    description: Name that people see
    x-column: NAME
    example: Own Company
  entityType:
    type: string
    description: Kind of entity
    example: siebel_org_ext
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
    example: 1-ORG0
  location:
    type: string
    description: Site, which tells accounts with the same name apart
    x-column: LOC
    example: Bilbao
  accountNumber:
    type: string
    description: Number of the account
    x-column: OU_NUM
    x-unconfirmed: true
    example: A-1001
  accountType:
    type: string
    description: Kind of account
    x-column: OU_TYPE_CD
    x-unconfirmed: true
    enum:
      - Customer
      - Prospect
      - Supplier
      - Partner
      - Division
    example: Division
  status:
    type: string
    description: State of the account
    x-column: CUST_STAT_CD
    x-unconfirmed: true
    enum:
      - Active
      - Candidate
      - Inactive
    default: Active
    example: Active
  parentAccountId:
    type: string
    description: Account to which this one belongs
    x-column: PAR_OU_ID
    x-unconfirmed: true
    x-references: siebel_org_ext
    example: 1-ORG1
  primaryContactId:
    type: string
    description: Main contact
    x-column: PR_CON_ID
    x-references: siebel_contact
    example: 1-CON1
  primaryPositionId:
    type: string
    description: Main position of the account team
    x-column: PR_POSTN_ID
    x-references: siebel_postn
    example: 1-POS2
  primaryAddressId:
    type: string
    description: Main address
    x-column: PR_ADDR_ID
    x-unconfirmed: true
    x-references: siebel_addr_per
    example: 1-ADR0
  businessUnitId:
    type: string
    description: Business unit that owns the account
    x-column: BU_ID
    x-references: siebel_bu
    example: 1-ORG0
  mainPhone:
    type: string
    description: Main phone number
    x-column: MAIN_PH_NUM
    x-unconfirmed: true
    example: +351 600 000 001
  website:
    type: string
    description: Address of the website
    x-column: URL
    x-unconfirmed: true
    example: https://example.org
  currency:
    type: string
    description: Usual currency
    x-column: BASE_CURCY_CD
    x-unconfirmed: true
    enum:
      - EUR
      - USD
      - GBP
      - CHF
    default: EUR
    example: EUR
  isInternal:
    type: boolean
    default: false
    description: Whether it belongs to the own company
    x-column: INT_ORG_FLG
    x-unconfirmed: true
    example: true
  isPartner:
    type: boolean
    default: false
    description: Whether it is a partner
    x-column: PRTNR_FLG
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

# SiebelOrgExt Entity Documentation

**Domain:** #api/v1/siebel-org-ext  
**Version:** v1.0.0

## Overview

Accounts, divisions and organizations: every group that can be sold to, or that belongs to the own company

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-ORG0"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Own Company"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"siebel_org_ext"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `parRowId` | `string` | Yes | Any | `"1-ORG0"` | Party that this row extends |
| `location` | `string` | No | Any | `"Bilbao"` | Site, which tells accounts with the same name apart |
| `accountNumber` | `string` | No | Any | `"A-1001"` | Number of the account |
| `accountType` | `string` | No | `Customer`, `Prospect`, `Supplier`, `Partner`, `Division` | `"Division"` | Kind of account |
| `status` | `string` | No | `Active`, `Candidate`, `Inactive`; default `"Active"` | `"Active"` | State of the account |
| `parentAccountId` | `string` | No | Any | `"1-ORG1"` | Account to which this one belongs |
| `primaryContactId` | `string` | No | Any | `"1-CON1"` | Main contact |
| `primaryPositionId` | `string` | No | Any | `"1-POS2"` | Main position of the account team |
| `primaryAddressId` | `string` | No | Any | `"1-ADR0"` | Main address |
| `businessUnitId` | `string` | No | Any | `"1-ORG0"` | Business unit that owns the account |
| `mainPhone` | `string` | No | Any | `"+351 600 000 001"` | Main phone number |
| `website` | `string` | No | Any | `"https://example.org"` | Address of the website |
| `currency` | `string` | No | `EUR`, `USD`, `GBP`, `CHF`; default `"EUR"` | `"EUR"` | Usual currency |
| `isInternal` | `boolean` | No | `true`, `false`; default `false` | `true` | Whether it belongs to the own company |
| `isPartner` | `boolean` | No | `true`, `false`; default `false` | `false` | Whether it is a partner |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelOrgExtEntity` extends `BusinessModelItemEntityMetadata<SiebelOrgExtAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_ORG_EXT` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
