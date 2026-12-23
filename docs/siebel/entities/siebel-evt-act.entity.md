---
type: object
description: Tasks, calls, meetings and visits, for every other record
x-table: S_EVT_ACT
x-area: Service
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - activityType
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-ACT1
  name:
    type: string
    pattern: \S
    description: Name that people see
    x-column: NAME
    x-unconfirmed: true
    example: Call about the quote
  entityType:
    type: string
    description: Kind of entity
    example: siebel_evt_act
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
  activityType:
    type: string
    description: Kind of activity
    x-column: TODO_CD
    x-unconfirmed: true
    enum:
      - Call - Outbound
      - Call - Inbound
      - Meeting
      - Field Visit
      - To Do
    default: To Do
    example: Call - Outbound
  status:
    type: string
    description: State of the activity
    x-column: EVT_STAT_CD
    x-unconfirmed: true
    enum:
      - Not Started
      - In Progress
      - Done
      - Cancelled
    default: Not Started
    example: Done
  priority:
    type: string
    description: How urgent it is
    x-column: EVT_PRIORITY_CD
    x-unconfirmed: true
    enum:
      - 1-ASAP
      - 2-High
      - 3-Medium
      - 4-Low
    default: 3-Medium
    example: 3-Medium
  plannedDate:
    type: string
    format: date
    description: Planned day
    x-column: TODO_PLAN_START_DT
    x-unconfirmed: true
    example: '2026-04-08'
  completedDate:
    type: string
    format: date
    description: Day on which it was done
    x-column: TODO_ACTL_END_DT
    x-unconfirmed: true
    example: '2026-04-08'
  ownerId:
    type: string
    description: Employee who is responsible
    x-column: OWNER_PER_ID
    x-unconfirmed: true
    x-references: siebel_contact
    example: 1-EMP2
  accountId:
    type: string
    description: Account
    x-column: TARGET_OU_ID
    x-unconfirmed: true
    x-references: siebel_org_ext
    example: 1-ORG1
  contactId:
    type: string
    description: Person who takes part
    x-column: TARGET_PER_ID
    x-unconfirmed: true
    x-references: siebel_contact
    example: 1-CON1
  opportunityId:
    type: string
    description: Opportunity
    x-column: OPTY_ID
    x-unconfirmed: true
    x-references: siebel_opty
    example: 1-OPT1
  leadId:
    type: string
    description: Lead
    x-column: LEAD_ID
    x-unconfirmed: true
    x-references: siebel_lead
    example: 1-LED2
  serviceRequestId:
    type: string
    description: Service request
    x-column: SRA_SR_ID
    x-unconfirmed: true
    x-references: siebel_srv_req
    example: 1-SR1
  assetId:
    type: string
    description: Asset
    x-column: ASSET_ID
    x-unconfirmed: true
    x-references: siebel_asset
    example: 1-AST1
  projectId:
    type: string
    description: Project
    x-column: PROJ_ID
    x-unconfirmed: true
    x-references: siebel_proj
    example: 1-PRJ1
  description:
    type: string
    description: Contents or result
    x-column: COMMENTS_LONG
    x-unconfirmed: true
    example: Installation in May is fine
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelEvtAct Entity Documentation

**Domain:** #api/v1/siebel-evt-act  
**Version:** v1.0.0

## Overview

Tasks, calls, meetings and visits, for every other record

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-ACT1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Call about the quote"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"siebel_evt_act"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `activityType` | `string` | Yes | `Call - Outbound`, `Call - Inbound`, `Meeting`, `Field Visit`, `To Do`; default `"To Do"` | `"Call - Outbound"` | Kind of activity |
| `status` | `string` | No | `Not Started`, `In Progress`, `Done`, `Cancelled`; default `"Not Started"` | `"Done"` | State of the activity |
| `priority` | `string` | No | `1-ASAP`, `2-High`, `3-Medium`, `4-Low`; default `"3-Medium"` | `"3-Medium"` | How urgent it is |
| `plannedDate` | `string` (date) | No | Valid date | `"2026-04-08"` | Planned day |
| `completedDate` | `string` (date) | No | Valid date | `"2026-04-08"` | Day on which it was done |
| `ownerId` | `string` | No | Any | `"1-EMP2"` | Employee who is responsible |
| `accountId` | `string` | No | Any | `"1-ORG1"` | Account |
| `contactId` | `string` | No | Any | `"1-CON1"` | Person who takes part |
| `opportunityId` | `string` | No | Any | `"1-OPT1"` | Opportunity |
| `leadId` | `string` | No | Any | `"1-LED2"` | Lead |
| `serviceRequestId` | `string` | No | Any | `"1-SR1"` | Service request |
| `assetId` | `string` | No | Any | `"1-AST1"` | Asset |
| `projectId` | `string` | No | Any | `"1-PRJ1"` | Project |
| `description` | `string` | No | Any | `"Installation in May is fine"` | Contents or result |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelEvtActEntity` extends `BusinessModelItemEntityMetadata<SiebelEvtActAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_EVT_ACT` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
