---
type: object
description: Task, call, meeting, email or note about another record
x-area: Service
x-based-on:
  - Salesforce Task and Event
  - Dynamics 365 Activity
  - HubSpot Call, Meeting, Task, Email and Note
  - Odoo mail.activity
  - ERPNext ToDo and Event
  - Siebel Activity (S_EVT_ACT)
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - activityType
  - status
  - priority
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    example: act_1
  name:
    type: string
    pattern: \S
    description: Name that people see
    example: Call about the quote
  entityType:
    type: string
    description: Kind of entity
    example: activity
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
    enum:
      - task
      - call
      - meeting
      - email
      - note
    default: task
    example: call
  status:
    type: string
    description: State of the activity
    enum:
      - planned
      - completed
      - cancelled
    default: planned
    example: completed
  priority:
    $ref: '#/components/schemas/Priority'
  dueDate:
    type: string
    format: date
    description: Day on which it is planned
    example: '2026-04-14'
  completedDate:
    type: string
    format: date
    description: Day on which it was done
    example: '2026-04-14'
  durationMinutes:
    type: integer
    minimum: 0
    description: Duration in minutes
    example: 25
  ownerId:
    type: string
    description: Employee who is responsible
    x-references: employee
    example: emp_2
  accountId:
    type: string
    description: Account that it is about
    x-references: account
    example: acc_67890
  contactId:
    type: string
    description: Person who takes part
    x-references: contact
    example: con_67890
  leadId:
    type: string
    description: Lead that it is about
    x-references: lead
    example: led_2
  opportunityId:
    type: string
    description: Opportunity that it is about
    x-references: opportunity
    example: opp_1
  supportCaseId:
    type: string
    description: Case that it is about
    x-references: support_case
    example: cas_1
  assetId:
    type: string
    description: Installed product that it is about
    x-references: asset
    example: ast_3
  description:
    type: string
    description: Contents or result
    example: Asked for installation in May
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# Activity Entity Documentation

**Domain:** #api/v1/activity  
**Version:** v1.0.0

## Overview

Task, call, meeting, email or note about another record

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"act_1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Call about the quote"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"activity"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `activityType` | `string` | Yes | `task`, `call`, `meeting`, `email`, `note`; default `"task"` | `"call"` | Kind of activity |
| `status` | `string` | Yes | `planned`, `completed`, `cancelled`; default `"planned"` | `"completed"` | State of the activity |
| `priority` | `Priority` | Yes | `low`, `normal`, `high`, `urgent`; default `"normal"` | `"normal"` | How urgent something is |
| `dueDate` | `string` (date) | No | Valid date | `"2026-04-14"` | Day on which it is planned |
| `completedDate` | `string` (date) | No | Valid date | `"2026-04-14"` | Day on which it was done |
| `durationMinutes` | `integer` | No | 0 or more | `25` | Duration in minutes |
| `ownerId` | `string` | No | Any | `"emp_2"` | Employee who is responsible |
| `accountId` | `string` | No | Any | `"acc_67890"` | Account that it is about |
| `contactId` | `string` | No | Any | `"con_67890"` | Person who takes part |
| `leadId` | `string` | No | Any | `"led_2"` | Lead that it is about |
| `opportunityId` | `string` | No | Any | `"opp_1"` | Opportunity that it is about |
| `supportCaseId` | `string` | No | Any | `"cas_1"` | Case that it is about |
| `assetId` | `string` | No | Any | `"ast_3"` | Installed product that it is about |
| `description` | `string` | No | Any | `"Asked for installation in May"` | Contents or result |

### Model entity fields

The class `BusinessModelActivityEntity` extends `BusinessModelItemEntityMetadata<ActivityAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `ACTIVITY` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
