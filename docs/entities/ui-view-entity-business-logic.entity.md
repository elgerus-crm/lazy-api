---
type: object
description: UI attribute business logic
required:
  - id
  - name
  - entityType
  - attributes
  - events
properties:
  id:
    type: string
    example: key
  name:
    type: string
    example: val
  entityType:
    type: string
    description: Kind of entity
    example: business_component
  attributes:
    type: object
    description: Additional values without a field of their own
    additionalProperties: true
  events:
    type: array
    items:
      $ref: '#/components/schemas/ValidationEvents'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# UiViewEntityBusinessLogic Entity Documentation

**Domain:** #api/v1/ui-view-entity-business-logic  
**Version:** v1.0.0

## Overview

UI attribute business logic

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"key"` | - |
| `name` | `string` | Yes | Any | `"val"` | - |
| `entityType` | `string` | Yes | Any | `"business_component"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `events` | array of `ValidationEvents` | Yes | Any | - | - |

### Model entity fields

The class `UiViewEntityBusinessLogicEntity` extends `BusinessModelItemEntityMetadata<UiViewEntityBusinessLogicAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

None.

## Public methods

None.

## Business Rules

None defined in `openapi.yaml`.
