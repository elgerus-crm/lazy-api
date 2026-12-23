---
type: object
description: Joins two entities by field name. A many-to-many link sets all three intermediate fields
required:
  - id
  - name
  - entityType
  - attributes
  - source
  - sourceField
  - target
  - targetField
properties:
  id:
    type: string
    example: account-address-link
  name:
    type: string
    example: Account addresses
  entityType:
    type: string
    description: Kind of entity
    example: business_model_object_link
  attributes:
    type: object
    description: Additional values without a field of their own
    additionalProperties: true
  source:
    type: string
    description: Entity type of the first entity
    example: account
  sourceField:
    type: string
    description: Field of the first entity
    example: id
  target:
    type: string
    description: Entity type of the second entity
    example: address
  targetField:
    type: string
    description: Field of the second entity
    example: id
  intermediateEntity:
    type: string
    description: Entity type that joins both in a many-to-many link
    example: account_address
  intermediateSourceField:
    type: string
    description: Field that points to the first entity
    example: accountId
  intermediateTargetField:
    type: string
    description: Field that points to the second entity
    example: addressId
  filter:
    type: string
    description: RSQL filter for the linked items
    example: country==ES
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# BusinessModelObjectLink Entity Documentation

**Domain:** #api/v1/business-model-object-link  
**Version:** v1.0.0

## Overview

Joins two entities by field name. A many-to-many link sets all three intermediate fields

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"account-address-link"` | - |
| `name` | `string` | Yes | Any | `"Account addresses"` | - |
| `entityType` | `string` | Yes | Any | `"business_model_object_link"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `source` | `string` | Yes | Any | `"account"` | Entity type of the first entity |
| `sourceField` | `string` | Yes | Any | `"id"` | Field of the first entity |
| `target` | `string` | Yes | Any | `"address"` | Entity type of the second entity |
| `targetField` | `string` | Yes | Any | `"id"` | Field of the second entity |
| `intermediateEntity` | `string` | No | Any | `"account_address"` | Entity type that joins both in a many-to-many link |
| `intermediateSourceField` | `string` | No | Any | `"accountId"` | Field that points to the first entity |
| `intermediateTargetField` | `string` | No | Any | `"addressId"` | Field that points to the second entity |
| `filter` | `string` | No | Any | `"country==ES"` | RSQL filter for the linked items |

### Model entity fields

The class `BusinessModelObjectLinkEntity` extends `BusinessModelItemEntityMetadata<BusinessModelObjectLinkAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `BUSINESS_MODEL_OBJECT_LINK` | Yes |

## Public methods

None.

## Business Rules

None defined in `openapi.yaml`.
