---
type: object
description: Possible sale to an account
x-table: S_OPTY
x-area: Marketing and sales
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - accountId
  - closeDate
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-OPT1
  name:
    type: string
    pattern: \S
    description: Name that people see
    x-column: NAME
    x-unconfirmed: true
    example: Smart valves Lisbon
  entityType:
    type: string
    description: Kind of entity
    example: siebel_opty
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
  accountId:
    type: string
    description: Account that may buy
    x-column: PR_DEPT_OU_ID
    x-unconfirmed: true
    x-references: siebel_org_ext
    example: 1-ORG1
  contactId:
    type: string
    description: Main contact
    x-column: PR_CON_ID
    x-references: siebel_contact
    example: 1-CON1
  positionId:
    type: string
    description: Main position of the sales team
    x-column: PR_POSTN_ID
    x-unconfirmed: true
    x-references: siebel_postn
    example: 1-POS2
  stageId:
    type: string
    description: Current step of the sales method
    x-column: CURR_STG_ID
    x-unconfirmed: true
    x-references: siebel_stg
    example: 1-STG3
  sourceId:
    type: string
    description: Main origin
    x-column: PR_SRC_ID
    x-unconfirmed: true
    x-references: siebel_src
    example: 1-SRC2
  parentOpportunityId:
    type: string
    description: Larger opportunity to which it belongs
    x-column: PAR_OPTY_ID
    x-unconfirmed: true
    x-references: siebel_opty
    example: 1-OPT1
  businessUnitId:
    type: string
    description: Business unit that owns it
    x-column: BU_ID
    x-unconfirmed: true
    x-references: siebel_bu
    example: 1-ORG0
  status:
    type: string
    description: Result
    x-column: STATUS_CD
    x-unconfirmed: true
    enum:
      - Pending
      - Won
      - Lost
    default: Pending
    example: Won
  winProbability:
    type: number
    format: double
    minimum: 0
    maximum: 100
    description: Chance of winning in percent
    x-column: SUM_WIN_PROB
    x-unconfirmed: true
    example: 100
  revenueAmount:
    type: number
    format: double
    minimum: 0
    description: Expected revenue
    x-column: SUM_REVN_AMT
    x-unconfirmed: true
    example: 4900
  closeDate:
    type: string
    format: date
    description: Day on which the decision is expected
    x-column: SUM_EFFECTIVE_DT
    x-unconfirmed: true
    example: '2026-04-15'
  description:
    type: string
    description: Needs and next steps
    x-column: DESC_TEXT
    x-unconfirmed: true
    example: Twenty valves with installation
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelOpty Entity Documentation

**Domain:** #api/v1/siebel-opty  
**Version:** v1.0.0

## Overview

Possible sale to an account

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-OPT1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Smart valves Lisbon"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"siebel_opty"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `accountId` | `string` | Yes | Any | `"1-ORG1"` | Account that may buy |
| `contactId` | `string` | No | Any | `"1-CON1"` | Main contact |
| `positionId` | `string` | No | Any | `"1-POS2"` | Main position of the sales team |
| `stageId` | `string` | No | Any | `"1-STG3"` | Current step of the sales method |
| `sourceId` | `string` | No | Any | `"1-SRC2"` | Main origin |
| `parentOpportunityId` | `string` | No | Any | `"1-OPT1"` | Larger opportunity to which it belongs |
| `businessUnitId` | `string` | No | Any | `"1-ORG0"` | Business unit that owns it |
| `status` | `string` | No | `Pending`, `Won`, `Lost`; default `"Pending"` | `"Won"` | Result |
| `winProbability` | `number` (double) | No | 0 to 100 | `100` | Chance of winning in percent |
| `revenueAmount` | `number` (double) | No | 0 or more | `4900` | Expected revenue |
| `closeDate` | `string` (date) | Yes | Valid date | `"2026-04-15"` | Day on which the decision is expected |
| `description` | `string` | No | Any | `"Twenty valves with installation"` | Needs and next steps |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelOptyEntity` extends `BusinessModelItemEntityMetadata<SiebelOptyAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_OPTY` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
