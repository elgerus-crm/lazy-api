---
type: object
description: Possible sale to an account, followed through the stages of the sales process
x-area: Sales
x-based-on:
  - Salesforce Opportunity
  - Dynamics 365 Opportunity
  - HubSpot Deal
  - Odoo crm.lead (type opportunity)
  - ERPNext Opportunity
  - Siebel Opportunity (S_OPTY)
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - accountId
  - stage
  - status
  - currency
  - expectedCloseDate
  - createdAt
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    example: opp_1
  name:
    type: string
    pattern: \S
    description: Name that people see
    example: Acme warehouse monitoring
  entityType:
    type: string
    description: Kind of entity
    example: opportunity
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
    x-references: account
    example: acc_67890
  contactId:
    type: string
    description: Main contact
    x-references: contact
    example: con_67890
  leadId:
    type: string
    description: Lead from which it was created
    x-references: lead
    example: led_1
  campaignId:
    type: string
    description: Campaign that led to it
    x-references: campaign
    example: cmp_1
  ownerId:
    type: string
    description: Employee who is responsible
    x-references: employee
    example: emp_2
  priceListId:
    type: string
    description: Prices to offer
    x-references: price_list
    example: prl_2
  stage:
    type: string
    description: Step of the sales process
    enum:
      - qualification
      - analysis
      - proposal
      - negotiation
      - closed
    default: qualification
    example: closed
  status:
    type: string
    description: Result
    enum:
      - open
      - won
      - lost
    default: open
    example: won
  probabilityPercent:
    type: number
    format: double
    minimum: 0
    maximum: 100
    description: Chance of winning
    example: 100
  amount:
    type: number
    format: double
    minimum: 0
    description: Expected value without tax
    example: 7772
  currency:
    $ref: '#/components/schemas/CurrencyCode'
  expectedCloseDate:
    type: string
    format: date
    description: Day on which the decision is expected
    example: '2026-04-30'
  actualCloseDate:
    type: string
    format: date
    description: Day of the decision
    example: '2026-04-21'
  lostReason:
    type: string
    description: Why it was lost
    enum:
      - price
      - competitor
      - no budget
      - timing
      - other
    example: no budget
  description:
    type: string
    description: Needs and next steps
    example: Sensors in all cold rooms, with installation
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    example: '2026-03-04T09:00:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# Opportunity Entity Documentation

**Domain:** #api/v1/opportunity  
**Version:** v1.0.0

## Overview

Possible sale to an account, followed through the stages of the sales process

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"opp_1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Acme warehouse monitoring"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"opportunity"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `accountId` | `string` | Yes | Any | `"acc_67890"` | Account that may buy |
| `contactId` | `string` | No | Any | `"con_67890"` | Main contact |
| `leadId` | `string` | No | Any | `"led_1"` | Lead from which it was created |
| `campaignId` | `string` | No | Any | `"cmp_1"` | Campaign that led to it |
| `ownerId` | `string` | No | Any | `"emp_2"` | Employee who is responsible |
| `priceListId` | `string` | No | Any | `"prl_2"` | Prices to offer |
| `stage` | `string` | Yes | `qualification`, `analysis`, `proposal`, `negotiation`, `closed`; default `"qualification"` | `"closed"` | Step of the sales process |
| `status` | `string` | Yes | `open`, `won`, `lost`; default `"open"` | `"won"` | Result |
| `probabilityPercent` | `number` (double) | No | 0 to 100 | `100` | Chance of winning |
| `amount` | `number` (double) | No | 0 or more | `7772` | Expected value without tax |
| `currency` | `CurrencyCode` | Yes | `EUR`, `USD`, `GBP`, `CHF`, `SEK`; default `"EUR"` | `"EUR"` | Three-letter ISO 4217 code of a currency |
| `expectedCloseDate` | `string` (date) | Yes | Valid date | `"2026-04-30"` | Day on which the decision is expected |
| `actualCloseDate` | `string` (date) | No | Valid date | `"2026-04-21"` | Day of the decision |
| `lostReason` | `string` | No | `price`, `competitor`, `no budget`, `timing`, `other` | `"no budget"` | Why it was lost |
| `description` | `string` | No | Any | `"Sensors in all cold rooms, with installation"` | Needs and next steps |
| `createdAt` | `string` (date-time) | Yes | Valid date-time | `"2026-03-04T09:00:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelOpportunityEntity` extends `BusinessModelItemEntityMetadata<OpportunityAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `OPPORTUNITY` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
