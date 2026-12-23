---
type: object
description: UI view with its loading state and keyed view items
required:
  - id
  - name
  - entityType
  - attributes
  - viewItems
  - loading
  - entityObject
  - viewType
  - canCreate
  - canDelete
  - slots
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
    example: ui_view
  attributes:
    type: object
    description: Additional values without a field of their own
    additionalProperties: true
  entityObject:
    type: object
    additionalProperties:
      $ref: '#/components/schemas/UiViewEntity'
  viewType:
    type: string
    description: Whether the view starts with a list of records or shows one record
    enum:
      - list
      - main
    example: main
  canCreate:
    type: boolean
    description: Whether the forms of the view have every field that a new record needs
    example: true
  canDelete:
    type: boolean
    description: Whether the shown record can be deleted; false if the view shows no record or a list
    example: true
  isMetadata:
    type: boolean
    description: Whether the view edits a table that describes the screens, which is saved in a way of its own; false if left out
    example: false
  slots:
    type: array
    description: Layout of the page, ordered by row and column
    items:
      $ref: '#/components/schemas/UiViewSlot'
  viewItems:
    type: object
    additionalProperties:
      $ref: '#/components/schemas/UiViewItem'
  loading:
    type: boolean
    example: false
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# UiView Entity Documentation

**Domain:** #api/v1/ui-view  
**Version:** v1.0.0

## Overview

UI view with its loading state and keyed view items

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"customer-view"` | - |
| `name` | `string` | Yes | Any | `"Customer View"` | - |
| `entityType` | `string` | Yes | Any | `"ui_view"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `entityObject` | `object` | Yes | Any | - | - |
| `viewType` | `string` | Yes | `list`, `main` | `"main"` | Whether the view starts with a list of records or shows one record |
| `canCreate` | `boolean` | Yes | `true`, `false` | `true` | Whether the forms of the view have every field that a new record needs |
| `canDelete` | `boolean` | Yes | `true`, `false` | `true` | Whether the shown record can be deleted; false if the view shows no record or a list |
| `isMetadata` | `boolean` | No | `true`, `false` | `false` | Whether the view edits a table that describes the screens, which is saved in a way of its own; false if left out |
| `slots` | array of [UiViewSlot](ui-view-slot.entity.md) | Yes | Any | - | Layout of the page, ordered by row and column |
| `viewItems` | `object` | Yes | Any | - | - |
| `loading` | `boolean` | Yes | `true`, `false` | `false` | - |

### Model entity fields

The class `BusinessModelUiViewEntity` extends `UiEntity<UiViewAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `UI_VIEW` | Yes |

## Public methods

None.

## Business Rules

None defined in `openapi.yaml`.
