---
type: object
description: UI view entity data
required:
  - id
  - name
  - entityType
  - attributes
  - uiEntityItems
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
    example: ui_view_entity
  attributes:
    type: object
    description: Additional values without a field of their own
    additionalProperties: true
  uiEntityItems:
    type: array
    items:
      $ref: '#/components/schemas/UiViewEntityItem'
  total:
    type: integer
    minimum: 0
    description: Number of all matching records; only in lists
  loading:
    type: boolean
    example: false
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# UiViewEntity Entity Documentation

**Domain:** #api/v1/ui-view-entity  
**Version:** v1.0.0

## Overview

UI view entity data

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"customer-view"` | - |
| `name` | `string` | Yes | Any | `"Customer View"` | - |
| `entityType` | `string` | Yes | Any | `"ui_view_entity"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `uiEntityItems` | array of [UiViewEntityItem](ui-view-entity-item.entity.md) | Yes | Any | - | - |
| `total` | `integer` | No | 0 or more | - | Number of all matching records; only in lists |
| `loading` | `boolean` | No | `true`, `false` | `false` | - |

### Model entity fields

The class `BusinessModelUiViewEntityEntity` extends `UiEntity<UiViewEntityAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `UI_VIEW_ENTITY` | Yes |

## Public methods

None.

## Business Rules

None defined in `openapi.yaml`.
