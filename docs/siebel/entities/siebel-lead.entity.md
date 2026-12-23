---
type: object
description: Interest of a new or existing customer, which can become an opportunity
x-table: S_LEAD
x-area: Marketing and sales
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-LED1
  name:
    type: string
    pattern: \S
    description: Name that people see
    x-column: NAME
    x-unconfirmed: true
    example: New valves for the cold store
  entityType:
    type: string
    description: Kind of entity
    example: siebel_lead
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
  leadNumber:
    type: string
    description: Number of the lead
    x-column: LEAD_NUM
    x-unconfirmed: true
    example: L-3001
  status:
    type: string
    description: State of the lead
    x-column: STATUS_CD
    x-unconfirmed: true
    enum:
      - New
      - Qualified
      - Converted
      - Rejected
      - Retired
    default: New
    example: Converted
  quality:
    type: string
    description: How promising it is
    x-column: QUALITY_CD
    x-unconfirmed: true
    enum:
      - Excellent
      - High
      - Fair
      - Poor
    example: High
  accountId:
    type: string
    description: Account
    x-column: ACCNT_ID
    x-unconfirmed: true
    x-references: siebel_org_ext
    example: 1-ORG1
  contactId:
    type: string
    description: Person who is interested
    x-column: CON_ID
    x-unconfirmed: true
    x-references: siebel_contact
    example: 1-CON1
  sourceId:
    type: string
    description: Origin of the lead
    x-column: SRC_ID
    x-unconfirmed: true
    x-references: siebel_src
    example: 1-SRC2
  opportunityId:
    type: string
    description: Opportunity that it became
    x-column: OPTY_ID
    x-unconfirmed: true
    x-references: siebel_opty
    example: 1-OPT1
  description:
    type: string
    description: What the person needs
    x-column: DESC_TEXT
    x-unconfirmed: true
    example: Wants valves that report leaks
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelLead Entity Documentation

**Domain:** #api/v1/siebel-lead  
**Version:** v1.0.0

## Overview

Interest of a new or existing customer, which can become an opportunity

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-LED1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"New valves for the cold store"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"siebel_lead"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `leadNumber` | `string` | No | Any | `"L-3001"` | Number of the lead |
| `status` | `string` | No | `New`, `Qualified`, `Converted`, `Rejected`, `Retired`; default `"New"` | `"Converted"` | State of the lead |
| `quality` | `string` | No | `Excellent`, `High`, `Fair`, `Poor` | `"High"` | How promising it is |
| `accountId` | `string` | No | Any | `"1-ORG1"` | Account |
| `contactId` | `string` | No | Any | `"1-CON1"` | Person who is interested |
| `sourceId` | `string` | No | Any | `"1-SRC2"` | Origin of the lead |
| `opportunityId` | `string` | No | Any | `"1-OPT1"` | Opportunity that it became |
| `description` | `string` | No | Any | `"Wants valves that report leaks"` | What the person needs |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelLeadEntity` extends `BusinessModelItemEntityMetadata<SiebelLeadAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_LEAD` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
