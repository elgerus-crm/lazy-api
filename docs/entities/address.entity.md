---
type: object
description: Postal address
required:
  - street
  - city
  - country
properties:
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
| `street` | `string` | Yes | Any | `"Gran Via 1"` | - |
| `city` | `string` | Yes | Any | `"Bilbao"` | - |
| `postalCode` | `string` | No | Any | `"48001"` | - |
| `country` | `string` | Yes | exactly 2 characters | `"ES"` | Two-letter ISO 3166-1 country code |

### Model entity fields

The class `AddressEntity` extends `BusinessModelItemEntityMetadata<AddressAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

None.

## Public methods

None.

## Business Rules

None defined in `openapi.yaml`.
