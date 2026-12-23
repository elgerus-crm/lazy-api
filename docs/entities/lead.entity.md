---
type: object
description: Possible customer who is not checked yet. A good lead becomes an account, a contact and an opportunity
x-area: Sales
x-based-on:
  - Salesforce Lead
  - Dynamics 365 Lead
  - HubSpot Lead
  - Odoo crm.lead (type lead)
  - ERPNext Lead
  - Siebel Lead (S_LEAD)
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - companyName
  - status
  - createdAt
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    example: led_1
  name:
    type: string
    pattern: \S
    description: Name that people see
    example: Temperature monitoring for a warehouse
  entityType:
    type: string
    description: Kind of entity
    example: lead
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
  companyName:
    type: string
    pattern: \S
    description: Company of the person
    example: Acme Corporation
  contactName:
    type: string
    description: Name of the person
    example: Alex Morgan
  jobTitle:
    type: string
    description: Job of the person
    example: Operations manager
  email:
    type: string
    format: email
    description: Email address
    example: alex@example.com
  phone:
    type: string
    description: Phone number
    example: +34 600 111 222
  leadSource:
    type: string
    description: How the lead found us
    enum:
      - website
      - campaign
      - referral
      - event
      - phone
      - partner
    example: campaign
  status:
    type: string
    description: State of the lead
    enum:
      - new
      - contacted
      - qualified
      - unqualified
      - converted
    default: new
    example: converted
  rating:
    type: string
    description: How promising the lead is
    enum:
      - hot
      - warm
      - cold
    example: hot
  estimatedAmount:
    type: number
    format: double
    minimum: 0
    description: Possible value
    example: 8000
  currency:
    $ref: '#/components/schemas/CurrencyCode'
  campaignId:
    type: string
    description: Campaign that brought the lead
    x-references: campaign
    example: cmp_1
  ownerId:
    type: string
    description: Employee who is responsible
    x-references: employee
    example: emp_2
  convertedAccountId:
    type: string
    description: Account that was created from the lead
    x-references: account
    example: acc_67890
  convertedOpportunityId:
    type: string
    description: Opportunity that was created from the lead
    x-references: opportunity
    example: opp_1
  description:
    type: string
    description: What the person needs
    example: Wants to know at once when a room becomes too warm
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    example: '2026-02-17T10:15:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# Lead Entity Documentation

**Domain:** #api/v1/lead  
**Version:** v1.0.0

## Overview

Possible customer who is not checked yet. A good lead becomes an account, a contact and an opportunity

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"led_1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Temperature monitoring for a warehouse"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"lead"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `companyName` | `string` | Yes | matches `\S` | `"Acme Corporation"` | Company of the person |
| `contactName` | `string` | No | Any | `"Alex Morgan"` | Name of the person |
| `jobTitle` | `string` | No | Any | `"Operations manager"` | Job of the person |
| `email` | `string` (email) | No | Valid email | `"alex@example.com"` | Email address |
| `phone` | `string` | No | Any | `"+34 600 111 222"` | Phone number |
| `leadSource` | `string` | No | `website`, `campaign`, `referral`, `event`, `phone`, `partner` | `"campaign"` | How the lead found us |
| `status` | `string` | Yes | `new`, `contacted`, `qualified`, `unqualified`, `converted`; default `"new"` | `"converted"` | State of the lead |
| `rating` | `string` | No | `hot`, `warm`, `cold` | `"hot"` | How promising the lead is |
| `estimatedAmount` | `number` (double) | No | 0 or more | `8000` | Possible value |
| `currency` | `CurrencyCode` | No | `EUR`, `USD`, `GBP`, `CHF`, `SEK`; default `"EUR"` | `"EUR"` | Three-letter ISO 4217 code of a currency |
| `campaignId` | `string` | No | Any | `"cmp_1"` | Campaign that brought the lead |
| `ownerId` | `string` | No | Any | `"emp_2"` | Employee who is responsible |
| `convertedAccountId` | `string` | No | Any | `"acc_67890"` | Account that was created from the lead |
| `convertedOpportunityId` | `string` | No | Any | `"opp_1"` | Opportunity that was created from the lead |
| `description` | `string` | No | Any | `"Wants to know at once when a room becomes too warm"` | What the person needs |
| `createdAt` | `string` (date-time) | Yes | Valid date-time | `"2026-02-17T10:15:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelLeadEntity` extends `BusinessModelItemEntityMetadata<LeadAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `LEAD` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
