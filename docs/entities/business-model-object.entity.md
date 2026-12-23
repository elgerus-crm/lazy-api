---
type: object
x-system: true
description: A main entity together with its linked entities
required:
  - id
  - name
  - entityType
  - attributes
  - main
  - items
properties:
  id:
    type: string
    example: account-object
  name:
    type: string
    example: Account
  entityType:
    type: string
    description: Kind of entity
    example: business_model_object
  attributes:
    type: object
    description: Additional values without a field of their own
    additionalProperties: true
  main:
    type: string
    description: Entity type of the main item
    example: account
  items:
    type: array
    description: Linked entities
    items:
      $ref: '#/components/schemas/BusinessModelObjectItem'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# BusinessModelObject Entity Documentation

**Domain:** #api/v1/business-model-object  
**Version:** v1.0.0

## Overview

A main entity together with its linked entities

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"account-object"` | - |
| `name` | `string` | Yes | Any | `"Account"` | - |
| `entityType` | `string` | Yes | Any | `"business_model_object"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `main` | `string` | Yes | Any | `"account"` | Entity type of the main item |
| `items` | array of [BusinessModelObjectItem](business-model-object-item.entity.md) | Yes | Any | - | Linked entities |

### Model entity fields

The class `BusinessModelObjectEntity` extends `BusinessModelItemEntityMetadata<BusinessModelObjectAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `BUSINESS_MODEL_OBJECT` | Yes |

## Public methods

None.

## Business Rules

None defined in `openapi.yaml`.
