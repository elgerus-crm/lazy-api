---
type: object
description: Right to support that an agreement gives
x-table: S_ENTLMNT
x-area: Service
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - agreementId
  - startDate
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-ENT1
  name:
    type: string
    pattern: \S
    description: Name that people see
    x-column: NAME
    x-unconfirmed: true
    example: Replacement on site
  entityType:
    type: string
    description: Kind of entity
    example: siebel_entlmnt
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
  agreementId:
    type: string
    description: Agreement that gives the right
    x-column: AGREE_ID
    x-unconfirmed: true
    x-references: siebel_doc_agree
    example: 1-AGR1
  accountId:
    type: string
    description: Customer who has the right
    x-column: ACCNT_ID
    x-unconfirmed: true
    x-references: siebel_org_ext
    example: 1-ORG1
  serviceType:
    type: string
    description: Kind of support
    x-column: ENTL_TYPE_CD
    x-unconfirmed: true
    enum:
      - Phone
      - Email
      - On site
      - Replacement
    example: On site
  startDate:
    type: string
    format: date
    description: First day
    x-column: EFF_START_DT
    x-unconfirmed: true
    example: '2026-06-01'
  endDate:
    type: string
    format: date
    description: Last day
    x-column: EFF_END_DT
    x-unconfirmed: true
    example: '2027-05-31'
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelEntlmnt Entity Documentation

**Domain:** #api/v1/siebel-entlmnt  
**Version:** v1.0.0

## Overview

Right to support that an agreement gives

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-ENT1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Replacement on site"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"siebel_entlmnt"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `agreementId` | `string` | Yes | Any | `"1-AGR1"` | Agreement that gives the right |
| `accountId` | `string` | No | Any | `"1-ORG1"` | Customer who has the right |
| `serviceType` | `string` | No | `Phone`, `Email`, `On site`, `Replacement` | `"On site"` | Kind of support |
| `startDate` | `string` (date) | Yes | Valid date | `"2026-06-01"` | First day |
| `endDate` | `string` (date) | No | Valid date | `"2027-05-31"` | Last day |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelEntlmntEntity` extends `BusinessModelItemEntityMetadata<SiebelEntlmntAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_ENTLMNT` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
