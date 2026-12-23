---
type: object
description: UI control metadata for a view item
required:
  - id
  - name
  - entityType
  - attributes
  - label
  - attributeName
  - controlType
properties:
  id:
    type: string
    example: customer-name
  name:
    type: string
    example: Customer Name
  entityType:
    type: string
    description: Kind of entity
    example: ui_view_item_control
  attributes:
    type: object
    description: Additional values without a field of their own
    additionalProperties: true
  label:
    type: string
    example: Customer name
  attributeName:
    type: string
    description: Id of the entity attribute that this control edits
    example: email
  controlType:
    $ref: '#/components/schemas/ControlType'
  valueType:
    type: string
    description: How the values are compared in a filter
    enum:
      - string
      - number
      - boolean
      - date
    example: string
  isSortable:
    type: boolean
    description: Whether a list can be sorted by this field
    example: true
  isVisible:
    type: boolean
    example: true
  isDisabled:
    type: boolean
    example: false
  isDirty:
    type: boolean
    example: false
  requiredLevel:
    $ref: '#/components/schemas/UiViewItemControlRequired'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# UiViewItemControl Entity Documentation

**Domain:** #api/v1/ui-view-item-control  
**Version:** v1.0.0

## Overview

UI control metadata for a view item

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"customer-name"` | - |
| `name` | `string` | Yes | Any | `"Customer Name"` | - |
| `entityType` | `string` | Yes | Any | `"ui_view_item_control"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `label` | `string` | Yes | Any | `"Customer name"` | - |
| `attributeName` | `string` | Yes | Any | `"email"` | Id of the entity attribute that this control edits |
| `controlType` | `ControlType` | Yes | `text`, `textarea`, `select`, `dropdown`, `checkbox`, `toggle`, `date`, `button` | `"text"` | Kind of control that edits an attribute |
| `valueType` | `string` | No | `string`, `number`, `boolean`, `date` | `"string"` | How the values are compared in a filter |
| `isSortable` | `boolean` | No | `true`, `false` | `true` | Whether a list can be sorted by this field |
| `isVisible` | `boolean` | No | `true`, `false` | `true` | - |
| `isDisabled` | `boolean` | No | `true`, `false` | `false` | - |
| `isDirty` | `boolean` | No | `true`, `false` | `false` | - |
| `requiredLevel` | `UiViewItemControlRequired` | No | `REQUIRED`, `RECOMMENDED` | `"REQUIRED"` | Requirement level for a UI view item control |

### Model entity fields

The class `BusinessModelUiViewItemControlEntity` extends `UiEntity<UiViewItemControlAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `UI_VIEW_ITEM_CONTROL` | Yes |

## Public methods

None.

## Business Rules

None defined in `openapi.yaml`.
