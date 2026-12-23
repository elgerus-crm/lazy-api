---
type: object
description: An entity linked to the main item of a business object
required:
  - id
  - name
  - entityType
  - attributes
  - item
  - link
properties:
  id:
    type: string
    example: account-addresses
  name:
    type: string
    example: Addresses
  entityType:
    type: string
    description: Kind of entity
    example: business_model_object_item
  attributes:
    type: object
    description: Additional values without a field of their own
    additionalProperties: true
  item:
    type: string
    description: Entity type of the linked item
    example: address
  link:
    $ref: '#/components/schemas/BusinessModelObjectLink'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# BusinessModelObjectItem Entity Documentation

**Domain:** #api/v1/business-model-object-item  
**Version:** v1.0.0

## Overview

An entity linked to the main item of a business object

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"account-addresses"` | - |
| `name` | `string` | Yes | Any | `"Addresses"` | - |
| `entityType` | `string` | Yes | Any | `"business_model_object_item"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `item` | `string` | Yes | Any | `"address"` | Entity type of the linked item |
| `link` | [BusinessModelObjectLink](business-model-object-link.entity.md) | Yes | See [BusinessModelObjectLink](business-model-object-link.entity.md) | - | Joins two entities by field name. A many-to-many link sets all three intermediate fields |

### Model entity fields

The class `BusinessModelObjectItemEntity` extends `BusinessModelItemEntityMetadata<BusinessModelObjectItemAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `BUSINESS_MODEL_OBJECT_ITEM` | Yes |

## Public methods

None.

## Business Rules

None defined in `openapi.yaml`.
