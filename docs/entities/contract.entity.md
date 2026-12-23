---
type: object
description: Agreement with an account over a period, such as a subscription
x-area: Sales
x-based-on:
  - Salesforce Contract
  - Dynamics 365 Contract
  - HubSpot Subscription
  - ERPNext Contract
  - Siebel Agreement (S_DOC_AGREE)
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - accountId
  - contractType
  - status
  - startDate
  - currency
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    example: ctr_1
  name:
    type: string
    pattern: \S
    description: Number of the document
    example: CT-2026-0001
  entityType:
    type: string
    description: Kind of entity
    example: contract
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
    description: Other party
    x-references: account
    example: acc_67890
  contactId:
    type: string
    description: Person who signed
    x-references: contact
    example: con_67890
  salesOrderId:
    type: string
    description: Order that started the contract
    x-references: sales_order
    example: sor_2
  ownerId:
    type: string
    description: Employee who is responsible
    x-references: employee
    example: emp_2
  contractType:
    type: string
    description: Kind of contract
    enum:
      - service
      - subscription
      - maintenance
      - framework
    default: service
    example: subscription
  status:
    type: string
    description: State of the contract
    enum:
      - draft
      - active
      - expired
      - terminated
    default: draft
    example: active
  startDate:
    type: string
    format: date
    description: First day
    example: '2026-07-01'
  endDate:
    type: string
    format: date
    description: Last day; empty if open-ended
    example: '2027-06-30'
  billingFrequency:
    type: string
    description: How often an invoice is sent
    enum:
      - once
      - monthly
      - quarterly
      - yearly
    example: quarterly
  amount:
    type: number
    format: double
    minimum: 0
    description: Value of one billing period without tax
    example: 297
  currency:
    $ref: '#/components/schemas/CurrencyCode'
  isAutoRenewed:
    type: boolean
    default: false
    description: Whether it continues after the last day
    example: true
  description:
    type: string
    description: What was agreed
    example: Monitoring of one site, with answers within one working day
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# Contract Entity Documentation

**Domain:** #api/v1/contract  
**Version:** v1.0.0

## Overview

Agreement with an account over a period, such as a subscription

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"ctr_1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"CT-2026-0001"` | Number of the document |
| `entityType` | `string` | Yes | Any | `"contract"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `accountId` | `string` | Yes | Any | `"acc_67890"` | Other party |
| `contactId` | `string` | No | Any | `"con_67890"` | Person who signed |
| `salesOrderId` | `string` | No | Any | `"sor_2"` | Order that started the contract |
| `ownerId` | `string` | No | Any | `"emp_2"` | Employee who is responsible |
| `contractType` | `string` | Yes | `service`, `subscription`, `maintenance`, `framework`; default `"service"` | `"subscription"` | Kind of contract |
| `status` | `string` | Yes | `draft`, `active`, `expired`, `terminated`; default `"draft"` | `"active"` | State of the contract |
| `startDate` | `string` (date) | Yes | Valid date | `"2026-07-01"` | First day |
| `endDate` | `string` (date) | No | Valid date | `"2027-06-30"` | Last day; empty if open-ended |
| `billingFrequency` | `string` | No | `once`, `monthly`, `quarterly`, `yearly` | `"quarterly"` | How often an invoice is sent |
| `amount` | `number` (double) | No | 0 or more | `297` | Value of one billing period without tax |
| `currency` | `CurrencyCode` | Yes | `EUR`, `USD`, `GBP`, `CHF`, `SEK`; default `"EUR"` | `"EUR"` | Three-letter ISO 4217 code of a currency |
| `isAutoRenewed` | `boolean` | No | `true`, `false`; default `false` | `true` | Whether it continues after the last day |
| `description` | `string` | No | Any | `"Monitoring of one site, with answers within one working day"` | What was agreed |

### Model entity fields

The class `BusinessModelContractEntity` extends `BusinessModelItemEntityMetadata<ContractAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `CONTRACT` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
