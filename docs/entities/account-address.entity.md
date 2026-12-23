---
type: object
description: Joins an account and an address
x-area: Customers
x-based-on:
  - ERPNext Dynamic Link
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - accountId
  - addressId
properties:
  id:
    type: string
    example: account-address-1
  name:
    type: string
    example: Acme head office
  entityType:
    type: string
    description: Kind of entity
    example: account_address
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
    description: Id of the account
    x-references: account
    example: acc_67890
  addressId:
    type: string
    description: Id of the address
    x-references: address
    example: adr_12345
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# AccountAddress Entity Documentation

**Domain:** #api/v1/account-address  
**Version:** v1.0.0

## Overview

Joins an account and an address

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"account-address-1"` | - |
| `name` | `string` | Yes | Any | `"Acme head office"` | - |
| `entityType` | `string` | Yes | Any | `"account_address"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `accountId` | `string` | Yes | Any | `"acc_67890"` | Id of the account |
| `addressId` | `string` | Yes | Any | `"adr_12345"` | Id of the address |

### Model entity fields

The class `BusinessModelAccountAddressEntity` extends `BusinessModelItemEntityMetadata<AccountAddressAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `ACCOUNT_ADDRESS` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
