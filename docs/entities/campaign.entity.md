---
type: object
description: Marketing action that creates leads
x-area: Marketing
x-based-on:
  - Salesforce Campaign
  - Dynamics 365 Campaign
  - HubSpot Marketing event
  - Odoo utm.campaign
  - ERPNext Campaign
  - Siebel Campaign and source (S_SRC)
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - campaignType
  - status
  - currency
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    example: cmp_1
  name:
    type: string
    pattern: \S
    description: Name that people see
    example: Smart warehouse 2026
  entityType:
    type: string
    description: Kind of entity
    example: campaign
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
  campaignType:
    type: string
    description: Kind of campaign
    enum:
      - email
      - event
      - webinar
      - advertising
      - referral
    default: email
    example: webinar
  status:
    type: string
    description: State of the campaign
    enum:
      - planned
      - active
      - completed
      - cancelled
    default: planned
    example: completed
  startDate:
    type: string
    format: date
    description: First day
    example: '2026-02-02'
  endDate:
    type: string
    format: date
    description: Last day
    example: '2026-03-31'
  budgetAmount:
    type: number
    format: double
    minimum: 0
    description: Planned cost
    example: 4000
  actualCostAmount:
    type: number
    format: double
    minimum: 0
    description: Cost until now
    example: 3650
  expectedRevenueAmount:
    type: number
    format: double
    minimum: 0
    description: Revenue that the campaign should bring
    example: 30000
  currency:
    $ref: '#/components/schemas/CurrencyCode'
  ownerId:
    type: string
    description: Employee who is responsible
    x-references: employee
    example: emp_2
  description:
    type: string
    description: Goal and contents
    example: Webinars about measuring temperatures in warehouses
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# Campaign Entity Documentation

**Domain:** #api/v1/campaign  
**Version:** v1.0.0

## Overview

Marketing action that creates leads

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"cmp_1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Smart warehouse 2026"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"campaign"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `campaignType` | `string` | Yes | `email`, `event`, `webinar`, `advertising`, `referral`; default `"email"` | `"webinar"` | Kind of campaign |
| `status` | `string` | Yes | `planned`, `active`, `completed`, `cancelled`; default `"planned"` | `"completed"` | State of the campaign |
| `startDate` | `string` (date) | No | Valid date | `"2026-02-02"` | First day |
| `endDate` | `string` (date) | No | Valid date | `"2026-03-31"` | Last day |
| `budgetAmount` | `number` (double) | No | 0 or more | `4000` | Planned cost |
| `actualCostAmount` | `number` (double) | No | 0 or more | `3650` | Cost until now |
| `expectedRevenueAmount` | `number` (double) | No | 0 or more | `30000` | Revenue that the campaign should bring |
| `currency` | `CurrencyCode` | Yes | `EUR`, `USD`, `GBP`, `CHF`, `SEK`; default `"EUR"` | `"EUR"` | Three-letter ISO 4217 code of a currency |
| `ownerId` | `string` | No | Any | `"emp_2"` | Employee who is responsible |
| `description` | `string` | No | Any | `"Webinars about measuring temperatures in warehouses"` | Goal and contents |

### Model entity fields

The class `BusinessModelCampaignEntity` extends `BusinessModelItemEntityMetadata<CampaignAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `CAMPAIGN` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
