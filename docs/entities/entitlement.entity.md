---
type: object
description: Right of a customer to support, with the time in which the own company must answer
x-area: Service
x-based-on:
  - Salesforce Entitlement
  - Dynamics 365 Entitlement
  - Siebel Agreement Entitlement (S_ENTLMNT)
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - accountId
  - status
  - startDate
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    example: ent_1
  name:
    type: string
    pattern: \S
    description: Name that people see
    example: Answer within one working day
  entityType:
    type: string
    description: Kind of entity
    example: entitlement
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
    description: Customer who has the right
    x-references: account
    example: acc_67890
  contractId:
    type: string
    description: Contract that gives the right
    x-references: contract
    example: ctr_1
  productId:
    type: string
    description: Product that is covered; all products if empty
    x-references: product
    example: prd_1
  status:
    type: string
    description: State of the entitlement
    enum:
      - draft
      - active
      - expired
      - cancelled
    default: draft
    example: active
  supportType:
    type: string
    description: What the customer receives
    enum:
      - phone and email
      - on site
      - replacement
    example: phone and email
  startDate:
    type: string
    format: date
    description: First day
    example: '2026-07-01'
  endDate:
    type: string
    format: date
    description: Last day
    example: '2027-06-30'
  responseHours:
    type: number
    format: double
    minimum: 0
    description: Hours until the first answer
    example: 8
  resolutionHours:
    type: number
    format: double
    minimum: 0
    description: Hours until the solution
    example: 40
  includedCases:
    type: integer
    minimum: 0
    description: Number of cases that are free of charge; no limit if empty
    example: 5
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# Entitlement Entity Documentation

**Domain:** #api/v1/entitlement  
**Version:** v1.0.0

## Overview

Right of a customer to support, with the time in which the own company must answer

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"ent_1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Answer within one working day"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"entitlement"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `accountId` | `string` | Yes | Any | `"acc_67890"` | Customer who has the right |
| `contractId` | `string` | No | Any | `"ctr_1"` | Contract that gives the right |
| `productId` | `string` | No | Any | `"prd_1"` | Product that is covered; all products if empty |
| `status` | `string` | Yes | `draft`, `active`, `expired`, `cancelled`; default `"draft"` | `"active"` | State of the entitlement |
| `supportType` | `string` | No | `phone and email`, `on site`, `replacement` | `"phone and email"` | What the customer receives |
| `startDate` | `string` (date) | Yes | Valid date | `"2026-07-01"` | First day |
| `endDate` | `string` (date) | No | Valid date | `"2027-06-30"` | Last day |
| `responseHours` | `number` (double) | No | 0 or more | `8` | Hours until the first answer |
| `resolutionHours` | `number` (double) | No | 0 or more | `40` | Hours until the solution |
| `includedCases` | `integer` | No | 0 or more | `5` | Number of cases that are free of charge; no limit if empty |

### Model entity fields

The class `BusinessModelEntitlementEntity` extends `BusinessModelItemEntityMetadata<EntitlementAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `ENTITLEMENT` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
