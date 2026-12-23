---
type: object
description: Question, problem or request of a customer
x-area: Service
x-based-on:
  - Salesforce Case
  - Dynamics 365 Case
  - HubSpot Ticket
  - Odoo helpdesk.ticket
  - ERPNext Issue
  - Siebel Service Request (S_SRV_REQ)
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - accountId
  - caseType
  - priority
  - status
  - createdAt
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    example: cas_1
  name:
    type: string
    pattern: \S
    description: Name that people see
    example: Sensor sends no values
  entityType:
    type: string
    description: Kind of entity
    example: support_case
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
    description: Customer
    x-references: account
    example: acc_67890
  contactId:
    type: string
    description: Person who asked
    x-references: contact
    example: con_67890
  productId:
    type: string
    description: Product in question
    x-references: product
    example: prd_1
  contractId:
    type: string
    description: Contract that covers the case
    x-references: contract
    example: ctr_1
  assetId:
    type: string
    description: Installed product in question
    x-references: asset
    example: ast_3
  entitlementId:
    type: string
    description: Right to support that covers the case
    x-references: entitlement
    example: ent_1
  ownerId:
    type: string
    description: Employee who is responsible
    x-references: employee
    example: emp_3
  caseType:
    type: string
    description: Kind of case
    enum:
      - question
      - problem
      - request
    default: question
    example: problem
  origin:
    type: string
    description: How the customer contacted us
    enum:
      - phone
      - email
      - web
      - chat
    example: phone
  priority:
    $ref: '#/components/schemas/Priority'
  status:
    type: string
    description: State of the case
    enum:
      - new
      - in progress
      - waiting
      - resolved
      - closed
    default: new
    example: in progress
  dueDate:
    type: string
    format: date
    description: Day until which it must be solved
    example: '2026-12-28'
  resolvedDate:
    type: string
    format: date
    description: Day on which it was solved
    example: '2026-09-09'
  description:
    type: string
    description: What happened
    example: The sensor in cold room 4 stopped on Monday
  resolution:
    type: string
    description: How it was solved
    example: Sent the instructions by email
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    example: '2026-12-21T07:50:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SupportCase Entity Documentation

**Domain:** #api/v1/support-case  
**Version:** v1.0.0

## Overview

Question, problem or request of a customer

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"cas_1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Sensor sends no values"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"support_case"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `accountId` | `string` | Yes | Any | `"acc_67890"` | Customer |
| `contactId` | `string` | No | Any | `"con_67890"` | Person who asked |
| `productId` | `string` | No | Any | `"prd_1"` | Product in question |
| `contractId` | `string` | No | Any | `"ctr_1"` | Contract that covers the case |
| `assetId` | `string` | No | Any | `"ast_3"` | Installed product in question |
| `entitlementId` | `string` | No | Any | `"ent_1"` | Right to support that covers the case |
| `ownerId` | `string` | No | Any | `"emp_3"` | Employee who is responsible |
| `caseType` | `string` | Yes | `question`, `problem`, `request`; default `"question"` | `"problem"` | Kind of case |
| `origin` | `string` | No | `phone`, `email`, `web`, `chat` | `"phone"` | How the customer contacted us |
| `priority` | `Priority` | Yes | `low`, `normal`, `high`, `urgent`; default `"normal"` | `"normal"` | How urgent something is |
| `status` | `string` | Yes | `new`, `in progress`, `waiting`, `resolved`, `closed`; default `"new"` | `"in progress"` | State of the case |
| `dueDate` | `string` (date) | No | Valid date | `"2026-12-28"` | Day until which it must be solved |
| `resolvedDate` | `string` (date) | No | Valid date | `"2026-09-09"` | Day on which it was solved |
| `description` | `string` | No | Any | `"The sensor in cold room 4 stopped on Monday"` | What happened |
| `resolution` | `string` | No | Any | `"Sent the instructions by email"` | How it was solved |
| `createdAt` | `string` (date-time) | Yes | Valid date-time | `"2026-12-21T07:50:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSupportCaseEntity` extends `BusinessModelItemEntityMetadata<SupportCaseAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SUPPORT_CASE` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
