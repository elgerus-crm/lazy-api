---
type: object
description: Work with a goal, a period and a budget, often for a customer
x-area: Projects
x-based-on:
  - HubSpot Project
  - Odoo project.project
  - ERPNext Project
  - Siebel Project (S_PROJ)
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - status
  - currency
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    example: prj_1
  name:
    type: string
    pattern: \S
    description: Name that people see
    example: Acme sensor installation
  entityType:
    type: string
    description: Kind of entity
    example: project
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
    description: Customer; empty for internal projects
    x-references: account
    example: acc_67890
  salesOrderId:
    type: string
    description: Order that pays for it
    x-references: sales_order
    example: sor_1
  contractId:
    type: string
    description: Contract to which it belongs
    x-references: contract
    example: ctr_1
  managerId:
    type: string
    description: Employee who leads the project
    x-references: employee
    example: emp_3
  status:
    type: string
    description: State of the project
    enum:
      - planned
      - active
      - on hold
      - completed
      - cancelled
    default: planned
    example: active
  startDate:
    type: string
    format: date
    description: First day
    example: '2026-05-04'
  endDate:
    type: string
    format: date
    description: Last day
    example: '2027-01-29'
  progressPercent:
    type: number
    format: double
    minimum: 0
    maximum: 100
    description: How much is done
    example: 75
  budgetAmount:
    type: number
    format: double
    minimum: 0
    description: Planned cost
    example: 1500
  actualCostAmount:
    type: number
    format: double
    minimum: 0
    description: Cost until now
    example: 640
  currency:
    $ref: '#/components/schemas/CurrencyCode'
  description:
    type: string
    description: Goal and scope
    example: Install all sensors and gateways, and train the staff
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# Project Entity Documentation

**Domain:** #api/v1/project  
**Version:** v1.0.0

## Overview

Work with a goal, a period and a budget, often for a customer

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"prj_1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Acme sensor installation"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"project"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `accountId` | `string` | No | Any | `"acc_67890"` | Customer; empty for internal projects |
| `salesOrderId` | `string` | No | Any | `"sor_1"` | Order that pays for it |
| `contractId` | `string` | No | Any | `"ctr_1"` | Contract to which it belongs |
| `managerId` | `string` | No | Any | `"emp_3"` | Employee who leads the project |
| `status` | `string` | Yes | `planned`, `active`, `on hold`, `completed`, `cancelled`; default `"planned"` | `"active"` | State of the project |
| `startDate` | `string` (date) | No | Valid date | `"2026-05-04"` | First day |
| `endDate` | `string` (date) | No | Valid date | `"2027-01-29"` | Last day |
| `progressPercent` | `number` (double) | No | 0 to 100 | `75` | How much is done |
| `budgetAmount` | `number` (double) | No | 0 or more | `1500` | Planned cost |
| `actualCostAmount` | `number` (double) | No | 0 or more | `640` | Cost until now |
| `currency` | `CurrencyCode` | Yes | `EUR`, `USD`, `GBP`, `CHF`, `SEK`; default `"EUR"` | `"EUR"` | Three-letter ISO 4217 code of a currency |
| `description` | `string` | No | Any | `"Install all sensors and gateways, and train the staff"` | Goal and scope |

### Model entity fields

The class `BusinessModelProjectEntity` extends `BusinessModelItemEntityMetadata<ProjectAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `PROJECT` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
