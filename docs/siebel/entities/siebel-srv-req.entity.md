---
type: object
description: Question or problem of a customer, handled through activities
x-table: S_SRV_REQ
x-area: Service
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - requestNumber
  - accountId
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-SR1
  name:
    type: string
    pattern: \S
    description: Name that people see
    x-column: SR_TITLE
    x-unconfirmed: true
    example: Valve reports a leak
  entityType:
    type: string
    description: Kind of entity
    example: siebel_srv_req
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
  requestNumber:
    type: string
    pattern: \S
    description: Number of the request
    x-column: SR_NUM
    x-unconfirmed: true
    example: SR-8001
  accountId:
    type: string
    description: Customer
    x-column: CST_OU_ID
    x-unconfirmed: true
    x-references: siebel_org_ext
    example: 1-ORG1
  contactId:
    type: string
    description: Person who reported it
    x-column: CST_CON_ID
    x-unconfirmed: true
    x-references: siebel_contact
    example: 1-CON1
  assetId:
    type: string
    description: Installed product in question
    x-column: ASSET_ID
    x-unconfirmed: true
    x-references: siebel_asset
    example: 1-AST2
  productId:
    type: string
    description: Product in question
    x-column: PROD_ID
    x-unconfirmed: true
    x-references: siebel_prod_int
    example: 1-PRD1
  agreementId:
    type: string
    description: Agreement that covers it
    x-column: AGREEMENT_ID
    x-unconfirmed: true
    x-references: siebel_doc_agree
    example: 1-AGR1
  entitlementId:
    type: string
    description: Right to support that was used
    x-column: ENTL_ID
    x-unconfirmed: true
    x-references: siebel_entlmnt
    example: 1-ENT1
  ownerId:
    type: string
    description: Employee who is responsible
    x-column: OWNER_EMP_ID
    x-unconfirmed: true
    x-references: siebel_contact
    example: 1-EMP3
  area:
    type: string
    description: Topic
    x-column: SR_AREA
    x-unconfirmed: true
    enum:
      - Installation
      - Repair
      - Usage
      - Billing
    example: Repair
  severity:
    type: string
    description: Effect on the customer
    x-column: SR_SEV_CD
    x-unconfirmed: true
    enum:
      - 1-Critical
      - 2-High
      - 3-Medium
      - 4-Low
    default: 3-Medium
    example: 2-High
  priority:
    type: string
    description: How urgent it is
    x-column: SR_PRIO_CD
    x-unconfirmed: true
    enum:
      - 1-ASAP
      - 2-High
      - 3-Medium
      - 4-Low
    default: 3-Medium
    example: 1-ASAP
  status:
    type: string
    description: State of the request
    x-column: SR_STAT_ID
    x-unconfirmed: true
    enum:
      - Open
      - Pending
      - Closed
      - Cancelled
    default: Open
    example: Open
  subStatus:
    type: string
    description: Detail of the state
    x-column: SR_SUB_STAT_ID
    x-unconfirmed: true
    enum:
      - Unassigned
      - Assigned
      - Waiting on customer
      - Resolved
    default: Unassigned
    example: Assigned
  closedDate:
    type: string
    format: date
    description: Day on which it was closed
    x-column: ACT_CLOSE_DT
    x-unconfirmed: true
    example: '2026-06-10'
  description:
    type: string
    description: What happened
    x-column: DESC_TEXT
    x-unconfirmed: true
    example: The valve reports a leak, but the pipe is dry
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelSrvReq Entity Documentation

**Domain:** #api/v1/siebel-srv-req  
**Version:** v1.0.0

## Overview

Question or problem of a customer, handled through activities

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-SR1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Valve reports a leak"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"siebel_srv_req"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `requestNumber` | `string` | Yes | matches `\S` | `"SR-8001"` | Number of the request |
| `accountId` | `string` | Yes | Any | `"1-ORG1"` | Customer |
| `contactId` | `string` | No | Any | `"1-CON1"` | Person who reported it |
| `assetId` | `string` | No | Any | `"1-AST2"` | Installed product in question |
| `productId` | `string` | No | Any | `"1-PRD1"` | Product in question |
| `agreementId` | `string` | No | Any | `"1-AGR1"` | Agreement that covers it |
| `entitlementId` | `string` | No | Any | `"1-ENT1"` | Right to support that was used |
| `ownerId` | `string` | No | Any | `"1-EMP3"` | Employee who is responsible |
| `area` | `string` | No | `Installation`, `Repair`, `Usage`, `Billing` | `"Repair"` | Topic |
| `severity` | `string` | No | `1-Critical`, `2-High`, `3-Medium`, `4-Low`; default `"3-Medium"` | `"2-High"` | Effect on the customer |
| `priority` | `string` | No | `1-ASAP`, `2-High`, `3-Medium`, `4-Low`; default `"3-Medium"` | `"1-ASAP"` | How urgent it is |
| `status` | `string` | No | `Open`, `Pending`, `Closed`, `Cancelled`; default `"Open"` | `"Open"` | State of the request |
| `subStatus` | `string` | No | `Unassigned`, `Assigned`, `Waiting on customer`, `Resolved`; default `"Unassigned"` | `"Assigned"` | Detail of the state |
| `closedDate` | `string` (date) | No | Valid date | `"2026-06-10"` | Day on which it was closed |
| `description` | `string` | No | Any | `"The valve reports a leak, but the pipe is dry"` | What happened |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelSrvReqEntity` extends `BusinessModelItemEntityMetadata<SiebelSrvReqAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_SRV_REQ` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
