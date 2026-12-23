---
type: object
description: 'Company or person with whom the own company works: customer, prospect, supplier or partner'
x-area: Customers
x-based-on:
  - Salesforce Account
  - Dynamics 365 Account
  - HubSpot Company
  - Odoo res.partner (company)
  - ERPNext Customer and Supplier
  - Siebel Account (S_ORG_EXT)
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - email
  - status
  - isActive
  - createdAt
properties:
  id:
    type: string
    readOnly: true
    description: Unique identifier of the account, assigned by the server
    example: acc_67890
  name:
    type: string
    pattern: \S
    description: Display name of the account; not blank
    example: Acme Corporation
  entityType:
    type: string
    description: Kind of entity
    example: account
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
  email:
    type: string
    format: email
    description: Primary contact email address
    example: contact@example.com
  status:
    $ref: '#/components/schemas/AccountStatus'
  isActive:
    type: boolean
    default: false
    description: Whether the account can currently be used
    example: true
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    example: '2026-01-15T09:30:00Z'
  phone:
    type: string
    nullable: true
    description: Contact phone number, or null if removed
    example: +34 600 000 000
  employeeCount:
    type: integer
    minimum: 0
    description: Number of employees
    example: 250
  creditLimit:
    type: number
    format: double
    minimum: 0
    description: Maximum credit in euros
    example: 15000.5
  tags:
    type: array
    description: Labels used to classify the account
    items:
      type: string
    example:
      - enterprise
      - priority
  address:
    $ref: '#/components/schemas/Address'
  accountType:
    type: string
    description: What the account is to the own company
    enum:
      - customer
      - prospect
      - supplier
      - partner
    default: prospect
    example: customer
  industry:
    type: string
    description: Main business of the account
    enum:
      - manufacturing
      - retail
      - logistics
      - services
      - agriculture
      - public sector
      - other
    example: manufacturing
  website:
    type: string
    description: Address of the website
    example: https://example.com
  taxNumber:
    type: string
    description: Tax or VAT number
    example: ESB00000000
  parentAccountId:
    type: string
    description: Account to which this one belongs
    x-references: account
    example: acc_67890
  ownerId:
    type: string
    description: Employee who is responsible
    x-references: employee
    example: emp_2
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# Account Entity Documentation

**Domain:** #api/v1/account  
**Version:** v1.0.0

## Overview

Company or person with whom the own company works: customer, prospect, supplier or partner

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"acc_67890"` | Unique identifier of the account, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Acme Corporation"` | Display name of the account; not blank |
| `entityType` | `string` | Yes | Any | `"account"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `email` | `string` (email) | Yes | Valid email | `"contact@example.com"` | Primary contact email address |
| `status` | `AccountStatus` | Yes | `pending`, `active`, `suspended`, `closed`; default `"pending"` | `"active"` | Lifecycle state of the account |
| `isActive` | `boolean` | Yes | `true`, `false`; default `false` | `true` | Whether the account can currently be used |
| `createdAt` | `string` (date-time) | Yes | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |
| `phone` | `string` | No | can be `null` | `"+34 600 000 000"` | Contact phone number, or null if removed |
| `employeeCount` | `integer` | No | 0 or more | `250` | Number of employees |
| `creditLimit` | `number` (double) | No | 0 or more | `15000.5` | Maximum credit in euros |
| `tags` | array of `string` | No | Any | `["enterprise","priority"]` | Labels used to classify the account |
| `address` | [Address](address.entity.md) | No | See [Address](address.entity.md) | - | Postal address |
| `accountType` | `string` | No | `customer`, `prospect`, `supplier`, `partner`; default `"prospect"` | `"customer"` | What the account is to the own company |
| `industry` | `string` | No | `manufacturing`, `retail`, `logistics`, `services`, `agriculture`, `public sector`, `other` | `"manufacturing"` | Main business of the account |
| `website` | `string` | No | Any | `"https://example.com"` | Address of the website |
| `taxNumber` | `string` | No | Any | `"ESB00000000"` | Tax or VAT number |
| `parentAccountId` | `string` | No | Any | `"acc_67890"` | Account to which this one belongs |
| `ownerId` | `string` | No | Any | `"emp_2"` | Employee who is responsible |

### Model entity fields

The class `BusinessModelAccountEntity` extends `BusinessModelItemEntityMetadata<AccountAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `ACCOUNT` | Yes |

## Public methods

None.

## Business Rules

- **`id`:** Read-only. Clients cannot set it.
- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.
