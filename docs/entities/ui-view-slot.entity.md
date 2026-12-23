---
type: object
description: Place in the layout of a page
required:
  - id
  - name
  - entityType
  - attributes
  - slotNumber
  - row
  - column
  - columnSpan
properties:
  id:
    type: string
    example: account-view-template-1
  name:
    type: string
    example: Main data
  entityType:
    type: string
    description: Kind of entity
    example: ui_view_slot
  attributes:
    type: object
    description: Additional values without a field of their own
    additionalProperties: true
  slotNumber:
    type: integer
    example: 1
  row:
    type: integer
    example: 1
  column:
    type: integer
    example: 1
  columnSpan:
    type: integer
    description: Width of the slot; a row has 12 columns
    example: 12
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# UiViewSlot Entity Documentation

**Domain:** #api/v1/ui-view-slot  
**Version:** v1.0.0

## Overview

Place in the layout of a page

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"account-view-template-1"` | - |
| `name` | `string` | Yes | Any | `"Main data"` | - |
| `entityType` | `string` | Yes | Any | `"ui_view_slot"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `slotNumber` | `integer` | Yes | Any | `1` | - |
| `row` | `integer` | Yes | Any | `1` | - |
| `column` | `integer` | Yes | Any | `1` | - |
| `columnSpan` | `integer` | Yes | Any | `12` | Width of the slot; a row has 12 columns |

### Model entity fields

The class `BusinessModelUiViewSlotEntity` extends `UiEntity<UiViewSlotAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `UI_VIEW_SLOT` | Yes |

## Public methods

None.

## Business Rules

None defined in `openapi.yaml`.
