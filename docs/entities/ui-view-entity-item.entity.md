---
type: object
description: UI view entity data
required:
  - id
  - name
  - entityType
  - attributes
  - isEditable
  - isInactive
  - uiAttributes
properties:
  id:
    type: string
    example: customer-view
  name:
    type: string
    example: Customer View
  entityType:
    type: string
    description: Kind of entity
    example: business_component
  attributes:
    type: object
    description: Additional values without a field of their own
    additionalProperties: true
  uiAttributes:
    type: array
    items:
      $ref: '#/components/schemas/UiViewEntityAttributes'
  isEditable:
    type: boolean
  isInactive:
    type: boolean
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# UiViewEntityItem Entity Documentation

**Domain:** #api/v1/ui-view-entity-item  
**Version:** v1.0.0

## Overview

UI view entity data

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"customer-view"` | - |
| `name` | `string` | Yes | Any | `"Customer View"` | - |
| `entityType` | `string` | Yes | Any | `"business_component"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `uiAttributes` | array of [UiViewEntityAttributes](ui-view-entity-attributes.entity.md) | Yes | Any | - | - |
| `isEditable` | `boolean` | Yes | `true`, `false` | - | - |
| `isInactive` | `boolean` | Yes | `true`, `false` | - | - |

### Model entity fields

The class `UiViewEntityItemEntity` extends `BusinessModelItemEntityMetadata<UiViewEntityItemAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

None.

## Public methods

None.

## Business Rules

None defined in `openapi.yaml`.
