---
type: object
description: Postal address
x-area: Customers
x-based-on:
  - Dynamics 365 CustomerAddress
  - Odoo res.partner (address)
  - ERPNext Address
  - Siebel Address (S_ADDR_ORG and S_ADDR_PER)
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - street
  - city
  - country
properties:
  id:
    type: string
    example: adr_12345
  name:
    type: string
    example: Head office
  entityType:
    type: string
    description: Kind of entity
    example: address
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
  street:
    type: string
    example: Gran Via 1
  city:
    type: string
    example: Bilbao
  postalCode:
    type: string
    example: '48001'
  country:
    type: string
    description: Two-letter ISO 3166-1 country code
    minLength: 2
    maxLength: 2
    example: ES
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# Address Entity Documentation

**Domain:** #api/v1/address  
**Version:** v1.0.0

## Overview

Postal address

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"adr_12345"` | - |
| `name` | `string` | Yes | Any | `"Head office"` | - |
| `entityType` | `string` | Yes | Any | `"address"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `street` | `string` | Yes | Any | `"Gran Via 1"` | - |
| `city` | `string` | Yes | Any | `"Bilbao"` | - |
| `postalCode` | `string` | No | Any | `"48001"` | - |
| `country` | `string` | Yes | exactly 2 characters | `"ES"` | Two-letter ISO 3166-1 country code |

### Model entity fields

The class `BusinessModelAddressEntity` extends `BusinessModelItemEntityMetadata<AddressAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `ADDRESS` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
