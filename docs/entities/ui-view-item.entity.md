---
type: object
description: A keyed UI view item and its controls
required:
  - id
  - name
  - entityType
  - attributes
  - controls
  - viewItemMode
properties:
  id:
    type: string
    example: customer-details
  name:
    type: string
    example: Customer Details
  entityType:
    type: string
    description: Kind of entity
    example: ui_view_item
  attributes:
    type: object
    description: Additional values without a field of their own
    additionalProperties: true
  controls:
    type: object
    additionalProperties:
      $ref: '#/components/schemas/UiViewItemControl'
  isLoading:
    type: boolean
    example: false
  isVisible:
    type: boolean
    example: true
  isValid:
    type: boolean
    example: true
  viewItemMode:
    type: string
    enum:
      - ENABLED
      - DISABLED
    example: ENABLED
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# UiViewItem Entity Documentation

**Domain:** #api/v1/ui-view-item  
**Version:** v1.0.0

## Overview

A keyed UI view item and its controls

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"customer-details"` | - |
| `name` | `string` | Yes | Any | `"Customer Details"` | - |
| `entityType` | `string` | Yes | Any | `"ui_view_item"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `controls` | `object` | Yes | Any | - | - |
| `isLoading` | `boolean` | No | `true`, `false` | `false` | - |
| `isVisible` | `boolean` | No | `true`, `false` | `true` | - |
| `isValid` | `boolean` | No | `true`, `false` | `true` | - |
| `viewItemMode` | `string` | Yes | `ENABLED`, `DISABLED` | `"ENABLED"` | - |

### Model entity fields

The class `BusinessModelUiViewItemEntity` extends `UiEntity<UiViewItemAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `UI_VIEW_ITEM` | Yes |

## Public methods

None.

## Business Rules

None defined in `openapi.yaml`.
