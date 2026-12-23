---
type: object
description: Person linked to an account
x-area: Customers
x-based-on:
  - Salesforce Contact
  - Dynamics 365 Contact
  - HubSpot Contact
  - Odoo res.partner (person)
  - ERPNext Contact
  - Siebel Contact (S_CONTACT)
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - accountId
  - email
properties:
  id:
    type: string
    example: con_67890
  name:
    type: string
    example: Alex Morgan
  entityType:
    type: string
    description: Kind of entity
    example: contact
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
    description: Id of the account that owns the contact
    x-references: account
    example: acc_67890
  email:
    type: string
    format: email
    example: alex@example.com
  phone:
    type: string
    nullable: true
    example: +34 600 111 222
  role:
    type: string
    example: Primary contact
  isPrimary:
    type: boolean
    example: true
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# Contact Entity Documentation

**Domain:** #api/v1/contact  
**Version:** v1.0.0

## Overview

Person linked to an account

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"con_67890"` | - |
| `name` | `string` | Yes | Any | `"Alex Morgan"` | - |
| `entityType` | `string` | Yes | Any | `"contact"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `accountId` | `string` | Yes | Any | `"acc_67890"` | Id of the account that owns the contact |
| `email` | `string` (email) | Yes | Valid email | `"alex@example.com"` | - |
| `phone` | `string` | No | can be `null` | `"+34 600 111 222"` | - |
| `role` | `string` | No | Any | `"Primary contact"` | - |
| `isPrimary` | `boolean` | No | `true`, `false` | `true` | - |

### Model entity fields

The class `BusinessModelContactEntity` extends `BusinessModelItemEntityMetadata<ContactAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `CONTACT` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
